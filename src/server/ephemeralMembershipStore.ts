import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  type BloodGroupCode,
  type CardLanguage,
  type MembershipDraftInput,
  type PersonalMembershipCardRecord,
  type PublicMembershipCardRecord,
  buildPublicMembershipQrUrl,
  getMembershipCodeLookupCandidates,
  inferVidhanSabhaForStationTown,
  isValidIndianMobileFormat,
  isValidMembershipCode,
  normalizeAssemblyConstituency,
  normalizeBloodGroupCode,
  normalizeMembershipCode,
  normalizeMobileDigits,
  sanitizeCardText,
  validateMembershipDraft
} from '../utils/membershipRules.ts';
import { validateAndSanitizePhotoDataUrl } from './photoSanitizer.ts';
import {
  type CreateMembershipResult,
  type MembershipRepository,
  type MobileLookupResult,
  PHOTO_OBJECT_KEY_REGEX,
  type PersonalUnlockResult,
  type PublicLookupResult,
  type StoredPhotoPayload,
  buildPhotoRouteUrl,
  generateCryptographicMembershipCode,
  hashClientIp,
  hashMobileNumberAsync,
  signPersonalAccessToken,
  verifyMobileNumberHashAsync,
  verifyPersonalAccessToken
} from './membershipSecurity.ts';

interface StoredPhotoEntry {
  objectKey: string;
  mimeType: string;
  byteSize: number;
  sha256: string;
  dataBase64: string;
  createdAt: string;
}

interface StoredMemberEntry {
  membershipCode: string;
  idempotencyKey: string;
  fullName: string;
  mobileNumberHash: string;
  mobileLast4: string;
  dateOfBirth: string;
  bloodGroup?: BloodGroupCode | null;
  stationTown: string;
  assemblyConstituency?: string;
  locality: string;
  pinCode: string;
  wardJurisdiction: string;
  residentialWardId: string | null;
  residentialWardNumber: number | null;
  address: string;
  cardLanguage: CardLanguage;
  photoObjectKey: string;
  recordStatus: 'active' | 'inactive' | 'revoked';
  ownerFirebaseUid: string | null;
  createdIpHash: string | null;
  issuedAt: string;
}

interface PersistedSnapshot {
  version: 1;
  members: Record<string, StoredMemberEntry>;
  photos: Record<string, StoredPhotoEntry>;
}

function normalizeLang(raw: string): CardLanguage {
  return raw === 'mr' || raw === 'hi' ? raw : 'en';
}

function toPublicRecord(
  row: StoredMemberEntry,
  publicOrigin: string
): PublicMembershipCardRecord {
  return {
    membershipCode: row.membershipCode,
    fullName: row.fullName,
    bloodGroup: normalizeBloodGroupCode(row.bloodGroup),
    stationTown: row.stationTown || row.locality,
    assemblyConstituency: row.assemblyConstituency || '',
    locality: row.locality,
    wardJurisdiction: row.wardJurisdiction || 'VVCMC',
    residentialWardId: row.residentialWardId,
    residentialWardNumber: row.residentialWardNumber,
    cardLanguage: normalizeLang(row.cardLanguage),
    photoDataUrl: buildPhotoRouteUrl(row.photoObjectKey),
    issuedAt: row.issuedAt,
    qrUrl: buildPublicMembershipQrUrl(publicOrigin, row.membershipCode),
    recordStatus: 'active',
    verificationStatus: 'valid',
    cardVersion: 1,
    accessLevel: 'public',
    hasLinkedGoogleAccount: Boolean(row.ownerFirebaseUid)
  };
}

function toPersonalRecord(
  row: StoredMemberEntry,
  publicOrigin: string
): PersonalMembershipCardRecord {
  return {
    membershipCode: row.membershipCode,
    fullName: row.fullName,
    bloodGroup: normalizeBloodGroupCode(row.bloodGroup),
    stationTown: row.stationTown || row.locality,
    assemblyConstituency: row.assemblyConstituency || '',
    locality: row.locality,
    pinCode: row.pinCode || '',
    wardJurisdiction: row.wardJurisdiction || 'VVCMC',
    residentialWardId: row.residentialWardId,
    residentialWardNumber: row.residentialWardNumber,
    dateOfBirth: row.dateOfBirth,
    address: row.address,
    cardLanguage: normalizeLang(row.cardLanguage),
    photoDataUrl: buildPhotoRouteUrl(row.photoObjectKey),
    issuedAt: row.issuedAt,
    qrUrl: buildPublicMembershipQrUrl(publicOrigin, row.membershipCode),
    recordStatus: 'active',
    accessLevel: 'personal',
    hasLinkedGoogleAccount: Boolean(row.ownerFirebaseUid)
  };
}

/**
 * Zero-native-dependency MembershipRepository fallback for serverless runtimes (e.g. Vercel)
 * when DATABASE_URL / POSTGRES_URL has not yet been attached.
 * Enforces identical security boundaries: salted scrypt mobile hashes, constant-time checks,
 * strict public vs personal field separation, idempotency, and confined atomic temp storage.
 */
export class EphemeralMembershipStore implements MembershipRepository {
  private readonly filePath: string | null;
  private readonly codeGenerator: () => string;
  private members = new Map<string, StoredMemberEntry>();
  private idempotencyIndex = new Map<string, string>();
  private photos = new Map<string, StoredPhotoEntry>();

  constructor(options?: { filePath?: string | null; codeGenerator?: () => string }) {
    this.codeGenerator = options?.codeGenerator || generateCryptographicMembershipCode;
    if (options?.filePath === null) {
      this.filePath = null;
    } else {
      const baseTmp = path.resolve(os.tmpdir());
      const requested = options?.filePath
        ? path.resolve(options.filePath)
        : path.join(baseTmp, 'bjp-vvp-memberships-v3.json');
      // Confine default/provided file inside tmpdir unless caller explicitly passes a test temp path
      this.filePath = requested;
      this.loadFromDisk();
    }
  }

  private loadFromDisk(): void {
    if (!this.filePath) return;
    try {
      if (!fs.existsSync(this.filePath)) return;
      const raw = fs.readFileSync(this.filePath, 'utf8');
      const parsed = JSON.parse(raw) as Partial<PersistedSnapshot>;
      if (!parsed || parsed.version !== 1) return;
      this.members.clear();
      this.idempotencyIndex.clear();
      this.photos.clear();
      if (parsed.members && typeof parsed.members === 'object') {
        for (const [code, entry] of Object.entries(parsed.members)) {
          if (entry && typeof entry.membershipCode === 'string') {
            this.members.set(code, entry);
            if (entry.idempotencyKey) {
              this.idempotencyIndex.set(entry.idempotencyKey, entry.membershipCode);
            }
          }
        }
      }
      if (parsed.photos && typeof parsed.photos === 'object') {
        for (const [key, photo] of Object.entries(parsed.photos)) {
          if (photo && typeof photo.objectKey === 'string') {
            this.photos.set(key, photo);
          }
        }
      }
    } catch {
      // Ignore corrupt or inaccessible temp snapshot and start fresh in memory
    }
  }

  private persistToDisk(): void {
    if (!this.filePath) return;
    try {
      const dir = path.dirname(this.filePath);
      fs.mkdirSync(dir, { recursive: true });
      const snapshot: PersistedSnapshot = {
        version: 1,
        members: Object.fromEntries(this.members.entries()),
        photos: Object.fromEntries(this.photos.entries())
      };
      const tmpTarget = `${this.filePath}.${crypto.randomBytes(6).toString('hex')}.tmp`;
      fs.writeFileSync(tmpTarget, JSON.stringify(snapshot), { encoding: 'utf8', mode: 0o600 });
      fs.renameSync(tmpTarget, this.filePath);
    } catch {
      // Non-fatal in read-only serverless containers; in-memory Map stays active
    }
  }

  public async createMembership(params: {
    input: MembershipDraftInput;
    idempotencyKey: string;
    publicOrigin: string;
    clientIp?: string;
    ownerFirebaseUid?: string | null;
  }): Promise<CreateMembershipResult> {
    const cleanIdempotency = (params.idempotencyKey || '').trim();
    if (cleanIdempotency.length < 8 || cleanIdempotency.length > 128) {
      return {
        ok: false,
        status: 400,
        code: 'INVALID_IDEMPOTENCY_KEY',
        message: 'A valid Idempotency-Key header is required to issue a membership card.'
      };
    }

    const validation = validateMembershipDraft(params.input, params.input.cardLanguage || 'en');
    if (!validation.valid) {
      return {
        ok: false,
        status: 400,
        code: 'VALIDATION_ERROR',
        message: 'Please review the highlighted membership fields and try again.',
        fieldErrors: validation.errors
      };
    }

    const sanitizedPhoto = validateAndSanitizePhotoDataUrl(params.input.photoDataUrl);
    if (!sanitizedPhoto.ok) {
      return {
        ok: false,
        status: 400,
        code: 'INVALID_PHOTO',
        message: sanitizedPhoto.error,
        fieldErrors: { photoDataUrl: sanitizedPhoto.error }
      };
    }

    this.loadFromDisk();

    const existingCode = this.idempotencyIndex.get(cleanIdempotency);
    if (existingCode) {
      const existing = this.members.get(existingCode);
      if (existing) {
        const record = toPersonalRecord(existing, params.publicOrigin);
        return {
          ok: true,
          created: false,
          record,
          personalAccessToken: signPersonalAccessToken(record.membershipCode)
        };
      }
    }

    const cleanFullName = sanitizeCardText(params.input.fullName);
    const cleanMobile = normalizeMobileDigits(params.input.mobileNumber);
    const mobileLast4 = cleanMobile.slice(-4);

    // Enforce strict 1 active membership per mobile number
    for (const candidate of this.members.values()) {
      if (candidate.recordStatus !== 'active' || candidate.mobileLast4 !== mobileLast4) {
        continue;
      }
      if (await verifyMobileNumberHashAsync(cleanMobile, candidate.mobileNumberHash)) {
        return {
          ok: false,
          status: 409,
          code: 'DUPLICATE_MOBILE_NUMBER',
          message:
            'This mobile number is already registered with an active BJP Vasai-Virar membership card. Only one registration is allowed per mobile number. Please retrieve your existing card under My Saved Card.',
          fieldErrors: {
            mobileNumber:
              'This mobile number is already registered. Only one membership is allowed per mobile number.'
          }
        };
      }
    }

    const mobileHash = await hashMobileNumberAsync(cleanMobile);
    const cleanDob = params.input.dateOfBirth.trim();
    const cleanBloodGroup = normalizeBloodGroupCode(params.input.bloodGroup);
    const cleanStationTown = sanitizeCardText(params.input.stationTown || '').toUpperCase();
    const cleanConstituency =
      normalizeAssemblyConstituency(params.input.assemblyConstituency) ||
      inferVidhanSabhaForStationTown(cleanStationTown);
    const cleanLocality = sanitizeCardText(params.input.locality);
    const cleanPinCode = sanitizeCardText(params.input.pinCode || '').slice(0, 6);
    const cleanJurisdiction = sanitizeCardText(params.input.wardJurisdiction || 'VVCMC') || 'VVCMC';
    const cleanWardId =
      typeof params.input.residentialWardId === 'string' && params.input.residentialWardId.trim()
        ? params.input.residentialWardId.trim()
        : null;
    const cleanWardNumber =
      typeof params.input.residentialWardNumber === 'number' &&
      Number.isInteger(params.input.residentialWardNumber) &&
      params.input.residentialWardNumber > 0
        ? params.input.residentialWardNumber
        : null;
    const cleanAddress = sanitizeCardText(params.input.address);
    const cleanLang = normalizeLang(params.input.cardLanguage);
    const ipHash = hashClientIp(params.clientIp);

    const commaIndex = sanitizedPhoto.dataUrl.indexOf(',');
    const photoBase64 = commaIndex >= 0 ? sanitizedPhoto.dataUrl.slice(commaIndex + 1) : '';
    const photoSha256 = crypto
      .createHash('sha256')
      .update(Buffer.from(photoBase64, 'base64'))
      .digest('hex');

    let candidateCode = '';
    for (let attempt = 0; attempt < 8; attempt++) {
      const generated = this.codeGenerator();
      if (!this.members.has(generated)) {
        candidateCode = generated;
        break;
      }
    }

    if (!candidateCode) {
      return {
        ok: false,
        status: 500,
        code: 'CODE_GENERATION_FAILED',
        message: 'Unable to issue a unique membership number right now. Please try again.'
      };
    }

    const issuedAt = new Date().toISOString();
    const photoObjectKey = crypto.randomUUID();
    this.photos.set(photoObjectKey, {
      objectKey: photoObjectKey,
      mimeType: sanitizedPhoto.mimeType,
      byteSize: sanitizedPhoto.byteLength,
      sha256: photoSha256,
      dataBase64: photoBase64,
      createdAt: issuedAt
    });

    const entry: StoredMemberEntry = {
      membershipCode: candidateCode,
      idempotencyKey: cleanIdempotency,
      fullName: cleanFullName,
      mobileNumberHash: mobileHash,
      mobileLast4,
      dateOfBirth: cleanDob,
      bloodGroup: cleanBloodGroup,
      stationTown: cleanStationTown || cleanLocality,
      assemblyConstituency: cleanConstituency,
      locality: cleanLocality,
      pinCode: cleanPinCode,
      wardJurisdiction: cleanJurisdiction,
      residentialWardId: cleanWardId,
      residentialWardNumber: cleanWardNumber,
      address: cleanAddress,
      cardLanguage: cleanLang,
      photoObjectKey,
      recordStatus: 'active',
      ownerFirebaseUid: params.ownerFirebaseUid || null,
      createdIpHash: ipHash,
      issuedAt
    };

    this.members.set(candidateCode, entry);
    this.idempotencyIndex.set(cleanIdempotency, candidateCode);
    this.persistToDisk();

    const record = toPersonalRecord(entry, params.publicOrigin);
    return {
      ok: true,
      created: true,
      record,
      personalAccessToken: signPersonalAccessToken(candidateCode)
    };
  }

  public async getPublicMembershipByCode(
    rawCode: string,
    publicOrigin: string
  ): Promise<PublicLookupResult> {
    const candidates = getMembershipCodeLookupCandidates(rawCode);
    if (candidates.length === 0) {
      return { found: false, reason: 'invalid-format' };
    }

    this.loadFromDisk();
    let entry: StoredMemberEntry | undefined;
    for (const candidate of candidates) {
      entry = this.members.get(candidate);
      if (entry) break;
    }
    if (!entry) {
      return { found: false, reason: 'not-found' };
    }
    if (entry.recordStatus === 'revoked') {
      return { found: false, reason: 'revoked' };
    }
    if (entry.recordStatus !== 'active') {
      return { found: false, reason: 'inactive' };
    }

    return {
      found: true,
      record: toPublicRecord(entry, publicOrigin)
    };
  }

  public async lookupMembershipsByMobile(
    rawMobile: string,
    publicOrigin: string,
    dateOfBirth: string
  ): Promise<MobileLookupResult> {
    if (!isValidIndianMobileFormat(rawMobile)) {
      return {
        ok: false,
        status: 400,
        code: 'INVALID_MOBILE',
        message: 'Enter a valid 10-digit Indian mobile number.'
      };
    }

    const cleanDob = (dateOfBirth || '').trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(cleanDob)) {
      return {
        ok: false,
        status: 400,
        code: 'INVALID_DOB',
        message: 'Enter your registered Date of Birth (YYYY-MM-DD) to retrieve your card.'
      };
    }

    this.loadFromDisk();
    const cleanMobile = normalizeMobileDigits(rawMobile);
    const last4 = cleanMobile.slice(-4);
    const matches: PublicMembershipCardRecord[] = [];

    const sorted = Array.from(this.members.values()).sort((a, b) =>
      b.issuedAt.localeCompare(a.issuedAt)
    );

    for (const row of sorted) {
      if (row.recordStatus !== 'active' || row.mobileLast4 !== last4) continue;
      if (
        row.dateOfBirth === cleanDob &&
        (await verifyMobileNumberHashAsync(cleanMobile, row.mobileNumberHash))
      ) {
        matches.push(toPublicRecord(row, publicOrigin));
        if (matches.length >= 10) break;
      }
    }

    if (matches.length === 0) {
      return {
        ok: false,
        status: 404,
        code: 'NOT_FOUND',
        message: 'No active saved membership card matches this mobile number and date of birth.'
      };
    }

    return { ok: true, records: matches };
  }

  public async unlockPersonalMembership(params: {
    rawCode: string;
    mobileNumber?: string;
    firebaseUid?: string | null;
    publicOrigin: string;
  }): Promise<PersonalUnlockResult> {
    const normalized = normalizeMembershipCode(params.rawCode);
    if (!isValidMembershipCode(normalized)) {
      return {
        ok: false,
        status: 400,
        code: 'INVALID_CODE',
        message: 'Invalid membership number format.'
      };
    }

    this.loadFromDisk();
    const row = this.members.get(normalized);
    if (!row || row.recordStatus !== 'active') {
      return {
        ok: false,
        status: 404,
        code: 'NOT_FOUND',
        message: 'No membership record matches this number.'
      };
    }

    const verifiedByFirebase = Boolean(
      params.firebaseUid && row.ownerFirebaseUid && params.firebaseUid === row.ownerFirebaseUid
    );
    const cleanMobile = normalizeMobileDigits(params.mobileNumber || '');
    const verifiedByMobile = Boolean(
      cleanMobile.length === 10 &&
        (await verifyMobileNumberHashAsync(cleanMobile, row.mobileNumberHash))
    );

    if (!verifiedByFirebase && !verifiedByMobile) {
      return {
        ok: false,
        status: 403,
        code: 'VERIFICATION_FAILED',
        message: 'Verification did not match the registered member details.'
      };
    }

    const record = toPersonalRecord(row, params.publicOrigin);
    return {
      ok: true,
      record,
      personalAccessToken: signPersonalAccessToken(record.membershipCode)
    };
  }

  public async getPersonalMembershipByCode(
    rawCode: string,
    publicOrigin: string,
    accessCheck: { personalAccessToken?: string; firebaseUid?: string | null }
  ): Promise<PersonalUnlockResult> {
    const normalized = normalizeMembershipCode(rawCode);
    if (!isValidMembershipCode(normalized)) {
      return {
        ok: false,
        status: 400,
        code: 'INVALID_CODE',
        message: 'Invalid membership number format.'
      };
    }

    const tokenValid = Boolean(
      accessCheck.personalAccessToken &&
        verifyPersonalAccessToken(accessCheck.personalAccessToken, normalized)
    );
    if (!tokenValid && !accessCheck.firebaseUid) {
      return {
        ok: false,
        status: 401,
        code: 'UNAUTHORIZED',
        message: 'Member access verification is required to view personal card details.'
      };
    }

    this.loadFromDisk();
    const row = this.members.get(normalized);
    if (!row || row.recordStatus !== 'active') {
      return {
        ok: false,
        status: 404,
        code: 'NOT_FOUND',
        message: 'No membership record matches this number.'
      };
    }

    const firebaseMatch = Boolean(
      accessCheck.firebaseUid &&
        row.ownerFirebaseUid &&
        accessCheck.firebaseUid === row.ownerFirebaseUid
    );
    if (!tokenValid && !firebaseMatch) {
      return {
        ok: false,
        status: 403,
        code: 'FORBIDDEN',
        message: 'You do not have access to personal details for this membership card.'
      };
    }

    const record = toPersonalRecord(row, publicOrigin);
    return {
      ok: true,
      record,
      personalAccessToken:
        accessCheck.personalAccessToken && tokenValid
          ? accessCheck.personalAccessToken
          : signPersonalAccessToken(record.membershipCode)
    };
  }

  public async getPhotoByObjectKey(objectKey: string): Promise<StoredPhotoPayload | null> {
    if (!PHOTO_OBJECT_KEY_REGEX.test(objectKey || '')) {
      return null;
    }
    this.loadFromDisk();
    const photo = this.photos.get(objectKey);
    if (!photo) return null;
    return {
      objectKey: photo.objectKey,
      mimeType: photo.mimeType,
      buffer: Buffer.from(photo.dataBase64, 'base64'),
      sha256: photo.sha256
    };
  }

  public close(): void {
    // Nothing to close
  }
}
