import { jsPDF } from 'jspdf';
import {
  CARD_EXPORT_PNG_HEIGHT,
  CARD_EXPORT_PNG_WIDTH,
  CARD_HEIGHT_MM,
  CARD_WIDTH_MM,
  type BloodGroupCode,
  type CardLanguage,
  type MembershipCardModel,
  buildMembershipCardModel
} from './membershipRules';
import { renderMembershipCardSideToCanvas, triggerBlobDownload } from './membershipCardCanvas';

export type PvcPdfLayoutMode = 'cr80_duplex' | 'a4_sheet_10up';
export type PvcPdfDpiPreset = '300dpi' | '600dpi';
export type PvcCardSideOption = 'both' | 'front_only' | 'back_only';

export interface BulkCardMemberInput {
  membershipCode: string;
  fullName: string;
  bloodGroup: string | null;
  locality: string;
  stationTown: string;
  residentialWardNumber: number | null;
  wardJurisdiction: string;
  cardLanguage: string;
  photoUrl: string;
  issuedAt: string;
  qrUrl: string;
  recordStatus: string;
  dateOfBirth?: string;
  address?: string;
  pinCode?: string;
  cardVersion?: number;
  piiAuthorized?: boolean;
}

export interface RenderedCardSides {
  membershipCode: string;
  frontDataUrl: string;
  backDataUrl: string;
  imageFormat: 'JPEG' | 'PNG';
}

export interface A4CardSlotPlacement {
  cardIndex: number;
  row: number;
  col: number;
  xMm: number;
  yMm: number;
  widthMm: number;
  heightMm: number;
}

export const A4_WIDTH_MM = 210;
export const A4_HEIGHT_MM = 297;
export const A4_COLS = 2;
export const A4_ROWS = 5;
export const A4_CARDS_PER_SHEET = A4_COLS * A4_ROWS; // 10 CR80 cards per A4 sheet

// 300 DPI exact ISO/IEC 7810 ID-1 (CR80: 85.60mm x 53.98mm)
export const CARD_300_DPI_WIDTH = 1011;
export const CARD_300_DPI_HEIGHT = 638;

// Default chunk limit per PDF file so hundreds/thousands of cards stay well within browser memory
export const DEFAULT_MAX_CARDS_PER_PDF_PART = 120;

export function getRenderDimensionsForDpi(dpi: PvcPdfDpiPreset): {
  width: number;
  height: number;
  imageFormat: 'JPEG' | 'PNG';
  jpegQuality: number;
} {
  if (dpi === '600dpi') {
    return {
      width: CARD_EXPORT_PNG_WIDTH,
      height: CARD_EXPORT_PNG_HEIGHT,
      imageFormat: 'PNG',
      jpegQuality: 1
    };
  }
  return {
    width: CARD_300_DPI_WIDTH,
    height: CARD_300_DPI_HEIGHT,
    imageFormat: 'JPEG',
    jpegQuality: 0.94
  };
}

export function calculateExpectedPdfPageCount(
  cardCount: number,
  layout: PvcPdfLayoutMode,
  sides: PvcCardSideOption = 'both'
): number {
  const safeCount = Math.max(0, Math.floor(cardCount));
  if (safeCount === 0) return 0;
  const sideMultiplier = sides === 'both' ? 2 : 1;
  if (layout === 'cr80_duplex') {
    return safeCount * sideMultiplier;
  }
  const sheetGroups = Math.ceil(safeCount / A4_CARDS_PER_SHEET);
  return sheetGroups * sideMultiplier;
}

/**
 * Computes exact centered 2x5 CR80 card placements on an A4 (210mm x 297mm) sheet.
 * When `mirroredForDuplexBack` is true, columns are swapped horizontally (col 0 <-> col 1)
 * so flipping the printed A4 sheet along its long edge registers every card's Back directly
 * behind its matching Front.
 */
export function computeA4SheetPlacements(
  cardsOnSheet: number,
  mirroredForDuplexBack: boolean
): A4CardSlotPlacement[] {
  const count = Math.min(A4_CARDS_PER_SHEET, Math.max(0, Math.floor(cardsOnSheet)));
  const gapX = 10; // 10mm horizontal gutter between 2 columns
  const gapY = 4; // 4mm vertical gutter between 5 rows
  const totalGridW = A4_COLS * CARD_WIDTH_MM + (A4_COLS - 1) * gapX; // 181.2mm
  const totalGridH = A4_ROWS * CARD_HEIGHT_MM + (A4_ROWS - 1) * gapY; // 285.9mm
  const marginX = Number(((A4_WIDTH_MM - totalGridW) / 2).toFixed(2)); // 14.4mm
  const marginY = Number(((A4_HEIGHT_MM - totalGridH) / 2).toFixed(2)); // 5.55mm

  const placements: A4CardSlotPlacement[] = [];
  for (let i = 0; i < count; i += 1) {
    const row = Math.floor(i / A4_COLS);
    const frontCol = i % A4_COLS;
    const col = mirroredForDuplexBack ? A4_COLS - 1 - frontCol : frontCol;
    const xMm = Number((marginX + col * (CARD_WIDTH_MM + gapX)).toFixed(2));
    const yMm = Number((marginY + row * (CARD_HEIGHT_MM + gapY)).toFixed(2));
    placements.push({
      cardIndex: i,
      row,
      col,
      xMm,
      yMm,
      widthMm: CARD_WIDTH_MM,
      heightMm: CARD_HEIGHT_MM
    });
  }
  return placements;
}

export function splitCardsIntoPdfParts<T>(
  items: readonly T[],
  maxCardsPerPart = DEFAULT_MAX_CARDS_PER_PDF_PART
): T[][] {
  const safeLimit = Math.max(1, Math.floor(maxCardsPerPart));
  if (items.length === 0) return [];
  const parts: T[][] = [];
  for (let i = 0; i < items.length; i += safeLimit) {
    parts.push(items.slice(i, i + safeLimit));
  }
  return parts;
}

export function buildBulkCardPdfFilename(params: {
  dateLabel?: string;
  wardLabel?: string;
  genderLabel?: string;
  layout: PvcPdfLayoutMode;
  cardCount: number;
  partIndex?: number;
  totalParts?: number;
}): string {
  const slugify = (raw: string) =>
    raw
      .trim()
      .replace(/[^A-Za-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 32);

  const segments = ['BJP-Member-Cards'];
  if (params.dateLabel) segments.push(slugify(params.dateLabel));
  if (params.wardLabel) segments.push(slugify(params.wardLabel));
  if (params.genderLabel) segments.push(slugify(params.genderLabel));
  segments.push(params.layout === 'cr80_duplex' ? 'PVC-CR80-Duplex' : 'A4-10up-PVC');
  segments.push(`${params.cardCount}cards`);
  if (params.totalParts && params.totalParts > 1 && params.partIndex) {
    segments.push(`part${params.partIndex}of${params.totalParts}`);
  }
  return `${segments.filter(Boolean).join('-')}.pdf`;
}

/**
 * Converts a backend card-batch member payload into the official MembershipCardModel.
 * Strictly preserves the privacy invariant: gender & motherTongue are NEVER placed on card art.
 */
export function buildCardModelFromBatchMember(
  member: BulkCardMemberInput,
  origin?: string
): MembershipCardModel {
  const safeLang: CardLanguage =
    member.cardLanguage === 'mr' || member.cardLanguage === 'hi' || member.cardLanguage === 'en'
      ? member.cardLanguage
      : 'en';
  const fallbackOrigin =
    origin || (typeof window !== 'undefined' ? window.location.origin : 'https://bjpvasaivirar.vercel.app');

  const baseRecord = {
    membershipCode: member.membershipCode,
    fullName: member.fullName,
    bloodGroup: (member.bloodGroup as BloodGroupCode | null) ?? null,
    locality: member.locality,
    stationTown: member.stationTown || member.locality,
    residentialWardNumber: member.residentialWardNumber,
    wardJurisdiction: member.wardJurisdiction || 'VVCMC',
    cardLanguage: safeLang,
    photoDataUrl: member.photoUrl,
    issuedAt: member.issuedAt,
    qrUrl: member.qrUrl || `${fallbackOrigin}/?card=${member.membershipCode}#bva-membership`,
    recordStatus: (member.recordStatus === 'revoked' || member.recordStatus === 'cancelled'
      ? member.recordStatus
      : 'active') as 'active' | 'cancelled' | 'revoked'
  };

  return buildMembershipCardModel({
    displayLanguage: safeLang,
    savedRecord: member.piiAuthorized
      ? {
          ...baseRecord,
          accessLevel: 'personal',
          dateOfBirth: member.dateOfBirth || '',
          address: member.address || '',
          pinCode: member.pinCode || ''
        }
      : {
          ...baseRecord,
          accessLevel: 'public'
        }
  });
}

function drawCropMarks(pdf: jsPDF, x: number, y: number, w: number, h: number): void {
  const markLen = 2.5;
  const offset = 0.8;
  pdf.setDrawColor(160, 168, 180);
  pdf.setLineWidth(0.18);

  // Top-left
  pdf.line(x - offset - markLen, y, x - offset, y);
  pdf.line(x, y - offset - markLen, x, y - offset);
  // Top-right
  pdf.line(x + w + offset, y, x + w + offset + markLen, y);
  pdf.line(x + w, y - offset - markLen, x + w, y - offset);
  // Bottom-left
  pdf.line(x - offset - markLen, y + h, x - offset, y + h);
  pdf.line(x, y + h + offset, x, y + h + offset + markLen);
  // Bottom-right
  pdf.line(x + w + offset, y + h, x + w + offset + markLen, y + h);
  pdf.line(x + w, y + h + offset, x + w, y + h + offset + markLen);
}

/**
 * Pure multi-card jsPDF assembler usable in both browser runtime and Node unit tests.
 */
export function assembleBulkMembershipCardsPdf(
  renderedCards: readonly RenderedCardSides[],
  options: {
    layout: PvcPdfLayoutMode;
    sides?: PvcCardSideOption;
    batchTitle?: string;
  }
): jsPDF {
  if (renderedCards.length === 0) {
    throw new Error('Cannot build a PVC card PDF from zero cards.');
  }

  const sides = options.sides || 'both';
  const title =
    options.batchTitle || `BJP Vasai-Virar Member Cards Batch (${renderedCards.length} cards)`;

  if (options.layout === 'cr80_duplex') {
    const pdf = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: [CARD_WIDTH_MM, CARD_HEIGHT_MM],
      compress: true
    });

    pdf.setProperties({
      title,
      subject: 'ISO/IEC 7810 ID-1 (CR80) 85.60mm x 53.98mm PVC Duplex Print Batch',
      creator: 'BJP Vasai-Virar Palghar Operations Centre'
    });

    let isFirstPage = true;
    for (const card of renderedCards) {
      if (sides === 'both' || sides === 'front_only') {
        if (!isFirstPage) {
          pdf.addPage([CARD_WIDTH_MM, CARD_HEIGHT_MM], 'landscape');
        }
        isFirstPage = false;
        pdf.addImage(
          card.frontDataUrl,
          card.imageFormat,
          0,
          0,
          CARD_WIDTH_MM,
          CARD_HEIGHT_MM,
          undefined,
          'FAST'
        );
      }

      if (sides === 'both' || sides === 'back_only') {
        if (!isFirstPage) {
          pdf.addPage([CARD_WIDTH_MM, CARD_HEIGHT_MM], 'landscape');
        }
        isFirstPage = false;
        pdf.addImage(
          card.backDataUrl,
          card.imageFormat,
          0,
          0,
          CARD_WIDTH_MM,
          CARD_HEIGHT_MM,
          undefined,
          'FAST'
        );
      }
    }

    return pdf;
  }

  // A4 10-up PVC Sheet Imposition (Fronts sheet followed by Horizontally Mirrored Backs sheet)
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: [A4_WIDTH_MM, A4_HEIGHT_MM],
    compress: true
  });

  pdf.setProperties({
    title,
    subject: 'A4 10-Up PVC Card Sheet (85.60mm x 53.98mm CR80 with Mirrored Duplex Backs & Crop Marks)',
    creator: 'BJP Vasai-Virar Palghar Operations Centre'
  });

  let isFirstPage = true;
  for (let start = 0; start < renderedCards.length; start += A4_CARDS_PER_SHEET) {
    const sheetCards = renderedCards.slice(start, start + A4_CARDS_PER_SHEET);

    if (sides === 'both' || sides === 'front_only') {
      if (!isFirstPage) {
        pdf.addPage([A4_WIDTH_MM, A4_HEIGHT_MM], 'portrait');
      }
      isFirstPage = false;
      const frontPlacements = computeA4SheetPlacements(sheetCards.length, false);
      for (const slot of frontPlacements) {
        const card = sheetCards[slot.cardIndex];
        pdf.addImage(
          card.frontDataUrl,
          card.imageFormat,
          slot.xMm,
          slot.yMm,
          slot.widthMm,
          slot.heightMm,
          undefined,
          'FAST'
        );
        drawCropMarks(pdf, slot.xMm, slot.yMm, slot.widthMm, slot.heightMm);
      }
    }

    if (sides === 'both' || sides === 'back_only') {
      if (!isFirstPage) {
        pdf.addPage([A4_WIDTH_MM, A4_HEIGHT_MM], 'portrait');
      }
      isFirstPage = false;
      // Mirror horizontally when pairing with Fronts so flipping the A4 sheet aligns Front + Back
      const backPlacements = computeA4SheetPlacements(sheetCards.length, sides === 'both');
      for (const slot of backPlacements) {
        const card = sheetCards[slot.cardIndex];
        pdf.addImage(
          card.backDataUrl,
          card.imageFormat,
          slot.xMm,
          slot.yMm,
          slot.widthMm,
          slot.heightMm,
          undefined,
          'FAST'
        );
        drawCropMarks(pdf, slot.xMm, slot.yMm, slot.widthMm, slot.heightMm);
      }
    }
  }

  return pdf;
}

export interface BulkCardPdfProgress {
  completedCards: number;
  totalCards: number;
  currentCode: string;
  currentPart: number;
  totalParts: number;
  phase: 'rendering' | 'packaging' | 'done';
}

/**
 * Renders every member's official Front & Back card artwork on HTML5 Canvas,
 * builds PVC-printer-ready PDF file(s), and triggers immediate browser download(s).
 */
export async function generateAndDownloadBulkMemberCardsPdf(params: {
  members: readonly BulkCardMemberInput[];
  layout: PvcPdfLayoutMode;
  dpi: PvcPdfDpiPreset;
  sides?: PvcCardSideOption;
  dateLabel?: string;
  wardLabel?: string;
  genderLabel?: string;
  maxCardsPerPart?: number;
  onProgress?: (progress: BulkCardPdfProgress) => void;
  signal?: AbortSignal;
}): Promise<{
  filesDownloaded: string[];
  totalCardsRendered: number;
  totalPagesGenerated: number;
}> {
  const sides = params.sides || 'both';
  const renderSpec = getRenderDimensionsForDpi(params.dpi);
  const parts = splitCardsIntoPdfParts(
    params.members,
    params.maxCardsPerPart ?? DEFAULT_MAX_CARDS_PER_PDF_PART
  );
  const filesDownloaded: string[] = [];
  let totalCardsRendered = 0;
  let totalPagesGenerated = 0;

  for (let pIdx = 0; pIdx < parts.length; pIdx += 1) {
    const partMembers = parts[pIdx];
    const rendered: RenderedCardSides[] = [];

    for (let i = 0; i < partMembers.length; i += 1) {
      if (params.signal?.aborted) {
        throw new DOMException('Bulk card PDF generation cancelled.', 'AbortError');
      }

      const member = partMembers[i];
      params.onProgress?.({
        completedCards: totalCardsRendered,
        totalCards: params.members.length,
        currentCode: member.membershipCode,
        currentPart: pIdx + 1,
        totalParts: parts.length,
        phase: 'rendering'
      });

      const model = buildCardModelFromBatchMember(member);
      const mime = renderSpec.imageFormat === 'JPEG' ? 'image/jpeg' : 'image/png';

      const [frontCanvas, backCanvas] = await Promise.all([
        sides === 'back_only'
          ? Promise.resolve(null)
          : renderMembershipCardSideToCanvas(model, 'front', {
              width: renderSpec.width,
              height: renderSpec.height
            }),
        sides === 'front_only'
          ? Promise.resolve(null)
          : renderMembershipCardSideToCanvas(model, 'back', {
              width: renderSpec.width,
              height: renderSpec.height
            })
      ]);

      const frontDataUrl = frontCanvas
        ? renderSpec.imageFormat === 'JPEG'
          ? frontCanvas.toDataURL(mime, renderSpec.jpegQuality)
          : frontCanvas.toDataURL(mime)
        : '';
      const backDataUrl = backCanvas
        ? renderSpec.imageFormat === 'JPEG'
          ? backCanvas.toDataURL(mime, renderSpec.jpegQuality)
          : backCanvas.toDataURL(mime)
        : '';

      // Explicitly release canvas backing store immediately to keep memory low during large batches
      if (frontCanvas) {
        frontCanvas.width = 0;
        frontCanvas.height = 0;
      }
      if (backCanvas) {
        backCanvas.width = 0;
        backCanvas.height = 0;
      }

      rendered.push({
        membershipCode: member.membershipCode,
        frontDataUrl,
        backDataUrl,
        imageFormat: renderSpec.imageFormat
      });

      totalCardsRendered += 1;
      // Yield to browser paint loop every 2 cards so progress bar and Cancel button stay responsive
      if (totalCardsRendered % 2 === 0) {
        await new Promise((resolve) => window.setTimeout(resolve, 0));
      }
    }

    if (params.signal?.aborted) {
      throw new DOMException('Bulk card PDF generation cancelled.', 'AbortError');
    }

    params.onProgress?.({
      completedCards: totalCardsRendered,
      totalCards: params.members.length,
      currentCode: '',
      currentPart: pIdx + 1,
      totalParts: parts.length,
      phase: 'packaging'
    });

    const filename = buildBulkCardPdfFilename({
      dateLabel: params.dateLabel,
      wardLabel: params.wardLabel,
      genderLabel: params.genderLabel,
      layout: params.layout,
      cardCount: rendered.length,
      partIndex: pIdx + 1,
      totalParts: parts.length
    });

    const pdf = assembleBulkMembershipCardsPdf(rendered, {
      layout: params.layout,
      sides,
      batchTitle: filename.replace(/\.pdf$/i, '')
    });
    const blob = pdf.output('blob');
    triggerBlobDownload(blob, filename);
    filesDownloaded.push(filename);
    totalPagesGenerated += pdf.getNumberOfPages();

    // Small pause between multi-part downloads so browsers don't suppress subsequent downloads
    if (pIdx < parts.length - 1) {
      await new Promise((resolve) => window.setTimeout(resolve, 350));
    }
  }

  params.onProgress?.({
    completedCards: totalCardsRendered,
    totalCards: params.members.length,
    currentCode: '',
    currentPart: parts.length,
    totalParts: parts.length,
    phase: 'done'
  });

  return {
    filesDownloaded,
    totalCardsRendered,
    totalPagesGenerated
  };
}
