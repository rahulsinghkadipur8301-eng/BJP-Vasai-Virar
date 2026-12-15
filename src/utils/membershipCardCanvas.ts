import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';
import {
  CARD_EXPORT_PIXELS_PER_METER,
  CARD_EXPORT_PNG_HEIGHT,
  CARD_EXPORT_PNG_WIDTH,
  CARD_HEIGHT_MM,
  CARD_LOGICAL_HEIGHT,
  CARD_LOGICAL_WIDTH,
  CARD_WIDTH_MM,
  type CardSide,
  type MembershipCardModel
} from './membershipRules';
import { injectPngPhysicalDimensions } from './pngPhysicalMetadata';
import {
  BACK_CARD_LEADERS,
  FRONT_CARD_LEADERS,
  computeHeaderPortraitFrames
} from './cardPortraitCalibration';

const ASSET_URLS = {
  lotusMark: '/bjp_logo_transparent.png'
} as const;

const imageCache = new Map<string, Promise<HTMLImageElement>>();

function isReusableStaticCardAsset(src: string): boolean {
  if (!src || src.startsWith('data:') || src.startsWith('blob:')) return false;
  if (src.includes('/api/memberships/photos/') || src.includes('/api/memberships/photo/')) return false;
  return true;
}

function loadImageCached(src: string): Promise<HTMLImageElement> {
  if (!src) {
    return Promise.reject(new Error('Empty image source'));
  }
  const cacheable = isReusableStaticCardAsset(src);
  if (cacheable) {
    const existing = imageCache.get(src);
    if (existing) return existing;
  }

  const promise = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const timer = window.setTimeout(() => {
      if (cacheable) imageCache.delete(src);
      reject(new Error(`Timed out loading image asset: ${src.slice(0, 64)}`));
    }, 8000);
    img.onload = () => {
      window.clearTimeout(timer);
      resolve(img);
    };
    img.onerror = () => {
      window.clearTimeout(timer);
      if (cacheable) imageCache.delete(src);
      reject(new Error(`Failed to load image asset: ${src.slice(0, 64)}`));
    };
    img.src = src;
  });

  if (cacheable) {
    imageCache.set(src, promise);
  }
  return promise;
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawImageCoverFocal(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  boxX: number,
  boxY: number,
  boxW: number,
  boxH: number,
  focalX: number,
  focalY: number,
  zoom = 1
) {
  const natW = img.naturalWidth || 1;
  const natH = img.naturalHeight || 1;
  const scale = Math.max(boxW / natW, boxH / natH) * zoom;
  const dw = natW * scale;
  const dh = natH * scale;
  const dx = boxX - (dw - boxW) * focalX;
  const dy = boxY - (dh - boxH) * focalY;
  ctx.drawImage(img, dx, dy, dw, dh);
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const paragraphs = text.split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) continue;
    let current = '';

    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        if (current) {
          lines.push(current);
          current = '';
        }
        if (ctx.measureText(word).width > maxWidth) {
          const chars = Array.from(word);
          let chunk = '';
          for (const ch of chars) {
            if (ctx.measureText(chunk + ch).width <= maxWidth || !chunk) {
              chunk += ch;
            } else {
              lines.push(chunk);
              chunk = ch;
            }
          }
          current = chunk;
        } else {
          current = word;
        }
      }
    }
    if (current) lines.push(current);
  }

  return lines.slice(0, maxLines);
}

async function drawSharedCardChrome(
  ctx: CanvasRenderingContext2D,
  model: MembershipCardModel,
  side: CardSide
) {
  const W = CARD_LOGICAL_WIDTH;
  const H = CARD_LOGICAL_HEIGHT;
  const headerBottom = 174;
  const footerTop = 583;
  const devFont = '"Mukta", "Noto Sans Devanagari", sans-serif';
  const latinFont = '"Outfit", "Inter", "Mukta", sans-serif';

  ctx.save();
  drawRoundedRectPath(ctx, 0, 0, W, H, 28);
  ctx.clip();

  // Warm Ivory body surface
  ctx.fillStyle = '#FAF8F3';
  ctx.fillRect(0, 0, W, H);

  // Subtle curved decorative background graphics on warm ivory body
  ctx.fillStyle = 'rgba(242, 139, 50, 0.08)';
  ctx.beginPath();
  ctx.moveTo(0, headerBottom);
  ctx.quadraticCurveTo(340, 242, 740, 198);
  ctx.quadraticCurveTo(920, 180, W, 220);
  ctx.lineTo(W, headerBottom);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = 'rgba(23, 79, 59, 0.055)';
  ctx.beginPath();
  ctx.moveTo(0, footerTop);
  ctx.quadraticCurveTo(360, 515, 760, 552);
  ctx.quadraticCurveTo(940, 565, W, 526);
  ctx.lineTo(W, footerTop);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = 'rgba(244, 211, 145, 0.14)';
  ctx.beginPath();
  ctx.arc(965, 495, 185, 0, Math.PI * 2);
  ctx.fill();

  // Subtle lotus center watermark
  try {
    const lotusImg = await loadImageCached(ASSET_URLS.lotusMark);
    ctx.save();
    ctx.globalAlpha = 0.05;
    ctx.drawImage(lotusImg, W / 2 - 135, H * 0.55 - 135, 270, 270);
    ctx.restore();
  } catch {
    // ignore watermark fallback
  }

  // Refined Saffron Header Band (#9E3E04 -> #D46A18 -> #F28B32)
  const headerGrad = ctx.createLinearGradient(0, 0, W, headerBottom);
  headerGrad.addColorStop(0, '#9E3E04');
  headerGrad.addColorStop(0.48, '#D46A18');
  headerGrad.addColorStop(1, '#F28B32');
  ctx.fillStyle = headerGrad;
  ctx.fillRect(0, 0, W, headerBottom);

  // Decorative curved highlight inside header
  ctx.fillStyle = 'rgba(158, 62, 4, 0.28)';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(640, 0);
  ctx.quadraticCurveTo(570, 120, 400, headerBottom);
  ctx.lineTo(0, headerBottom);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = 'rgba(244, 211, 145, 0.14)';
  ctx.beginPath();
  ctx.ellipse(890, 18, 280, 96, 0, 0, Math.PI * 2);
  ctx.fill();

  // Gold bottom border on header
  ctx.fillStyle = '#F4D391';
  ctx.fillRect(0, headerBottom - 3, W, 3);

  // Official BJP Lotus Emblem Medallion (top-left)
  ctx.save();
  drawRoundedRectPath(ctx, 28, 42, 88, 88, 18);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#F4D391';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  try {
    const lotusImg = await loadImageCached(ASSET_URLS.lotusMark);
    ctx.drawImage(lotusImg, 36, 50, 72, 72);
  } catch {
    ctx.fillStyle = '#D46A18';
    ctx.font = `800 26px ${latinFont}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('BJP', 72, 86);
  }
  ctx.restore();

  // Party Name 3-Line Lockup
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#FFFFFF';
  ctx.font =
    model.cardLanguage === 'en'
      ? `800 28px ${latinFont}`
      : `800 30px ${devFont}`;
  ctx.fillText(model.labels.partyPrimary, 132, 34, 510);

  ctx.fillStyle = '#FFF8EB';
  ctx.font =
    model.cardLanguage === 'en'
      ? `600 16.5px ${latinFont}`
      : `600 16.5px ${devFont}`;
  ctx.fillText(model.labels.partySecondary, 132, 72, 510);

  // Heading Badge + Status Stamp inside header
  const badgeFont = model.cardLanguage === 'en' ? `700 13.5px ${latinFont}` : `700 13.5px ${devFont}`;
  ctx.font = badgeFont;
  const badgeTextW = Math.min(ctx.measureText(model.labels.cardHeading).width, 320);
  ctx.save();
  drawRoundedRectPath(ctx, 132, 104, badgeTextW + 20, 26, 6);
  ctx.fillStyle = 'rgba(16, 56, 46, 0.94)';
  ctx.fill();
  ctx.strokeStyle = '#F4D391';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = '#F4D391';
  ctx.textBaseline = 'middle';
  ctx.fillText(model.labels.cardHeading, 142, 117, 320);

  const stampText = model.isIssued ? 'ISSUED LOCAL CARD' : 'APPLICATION PREVIEW';
  ctx.font = `800 10.5px ${latinFont}`;
  const stampW = ctx.measureText(stampText).width + 18;
  const stampX = 132 + badgeTextW + 28;
  drawRoundedRectPath(ctx, stampX, 104, stampW, 26, 6);
  ctx.fillStyle = model.isIssued ? '#174F3B' : '#171D1A';
  ctx.fill();
  ctx.strokeStyle = model.isIssued ? '#9AE6B4' : '#F4D391';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = model.isIssued ? '#FAF8F3' : '#F4D391';
  ctx.fillText(stampText, stampX + 9, 117);
  ctx.restore();

  // Top-right Frameless Zero-Gap Leadership Portraits (4 Front / 3 Centred Back — portraits only, no boxes/names)
  const leaders = side === 'front' ? FRONT_CARD_LEADERS : BACK_CARD_LEADERS;
  const frames = computeHeaderPortraitFrames(side === 'front' ? 4 : 3);
  const loadedPortraits = await Promise.all(
    leaders.map((leader) =>
      leader.imageSrc ? loadImageCached(leader.imageSrc).catch(() => null) : Promise.resolve(null)
    )
  );

  leaders.forEach((leader, idx) => {
    const rect = frames[idx];
    const img = loadedPortraits[idx];
    if (!img) return;

    ctx.save();
    ctx.beginPath();
    ctx.rect(rect.x, rect.y, rect.width, rect.height);
    ctx.clip();

    const natW = img.naturalWidth || 1;
    const natH = img.naturalHeight || 1;
    const fitScale = Math.min(rect.width / natW, rect.height / natH) * leader.zoom;
    const dw = natW * fitScale;
    const dh = natH * fitScale;
    const dx = rect.x + (rect.width - dw) * leader.focalX;
    const dy = rect.y + (rect.height - dh);
    ctx.drawImage(img, dx, dy, dw, dh);
    ctx.restore();
  });

  // Deep Forest-Green Footer Band (#10382E -> #174F3B)
  const footerGrad = ctx.createLinearGradient(0, footerTop, W, H);
  footerGrad.addColorStop(0, '#10382E');
  footerGrad.addColorStop(0.5, '#174F3B');
  footerGrad.addColorStop(1, '#10382E');
  ctx.fillStyle = footerGrad;
  ctx.fillRect(0, footerTop, W, H - footerTop);

  // Gold accent strip above footer
  ctx.fillStyle = '#F4D391';
  ctx.fillRect(0, footerTop, W, 3.5);

  // Footer text
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (side === 'front') {
    ctx.fillStyle = '#FFFFFF';
    ctx.font = model.cardLanguage === 'en' ? `800 21px ${latinFont}` : `800 24px ${devFont}`;
    ctx.fillText(model.labels.tagline, W / 2, 617);
    ctx.fillStyle = '#F4D391';
    ctx.font = model.cardLanguage === 'en' ? `700 16.5px ${latinFont}` : `700 17px ${devFont}`;
    ctx.fillText(model.labels.regionLine, W / 2, 650);
  } else {
    ctx.fillStyle = '#F4D391';
    ctx.font = model.cardLanguage === 'en' ? `800 19px ${latinFont}` : `800 22px ${devFont}`;
    ctx.fillText(model.labels.appaLine, W / 2, 616);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.font = `600 15px ${latinFont}`;
    ctx.fillText('Vasai · Virar · Nalasopara · Naigaon · Palghar | National BJP: bjp.org', W / 2, 649);
  }

  // Outer refined thin golden border
  ctx.save();
  drawRoundedRectPath(ctx, 10, 10, W - 20, H - 20, 22);
  ctx.strokeStyle = '#F4D391';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

export async function renderMembershipCardSideToCanvas(
  model: MembershipCardModel,
  side: CardSide,
  dimensions: { width: number; height: number } = {
    width: CARD_EXPORT_PNG_WIDTH,
    height: CARD_EXPORT_PNG_HEIGHT
  }
): Promise<HTMLCanvasElement> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await Promise.race([
      document.fonts.ready,
      new Promise<void>((resolve) => window.setTimeout(resolve, 1200))
    ]);
  }

  const canvas = document.createElement('canvas');
  canvas.width = dimensions.width;
  canvas.height = dimensions.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize 2D canvas context for card export.');
  }

  const scaleX = dimensions.width / CARD_LOGICAL_WIDTH;
  const scaleY = dimensions.height / CARD_LOGICAL_HEIGHT;
  ctx.scale(scaleX, scaleY);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  await drawSharedCardChrome(ctx, model, side);

  const devFont = '"Mukta", "Noto Sans Devanagari", sans-serif';
  const latinFont = '"Outfit", "Inter", "Mukta", sans-serif';
  const monoFont = '"JetBrains Mono", ui-monospace, monospace';
  const labelFont = model.cardLanguage === 'en' ? `700 15px ${latinFont}` : `700 16px ${devFont}`;

  if (side === 'front') {
    const frameX = 42;
    const frameY = 202;
    const frameW = 204;
    const frameH = 300;

    // Gold halo + saffron portrait frame
    ctx.save();
    drawRoundedRectPath(ctx, frameX - 3, frameY - 3, frameW + 6, frameH + 6, 18);
    ctx.strokeStyle = '#F4D391';
    ctx.lineWidth = 3;
    ctx.stroke();

    drawRoundedRectPath(ctx, frameX, frameY, frameW, frameH, 16);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = '#FF6B00';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    const photoX = frameX + 9;
    const photoY = frameY + 9;
    const photoW = frameW - 18;
    const photoH = model.photoDataUrl ? frameH - 18 : 238;

    drawRoundedRectPath(ctx, photoX, photoY, photoW, photoH, 10);
    ctx.save();
    ctx.clip();
    ctx.fillStyle = '#F3EFE6';
    ctx.fillRect(photoX, photoY, photoW, photoH);

    if (model.photoDataUrl) {
      try {
        const photoImg = await loadImageCached(model.photoDataUrl);
        const imgAspect = photoImg.naturalWidth / photoImg.naturalHeight;
        const boxAspect = photoW / photoH;
        let dw = photoW;
        let dh = photoH;
        let dx = photoX;
        let dy = photoY;
        if (imgAspect > boxAspect) {
          dh = photoH;
          dw = photoH * imgAspect;
          dx = photoX - (dw - photoW) / 2;
        } else {
          dw = photoW;
          dh = photoW / imgAspect;
          dy = photoY - (dh - photoH) * 0.2;
        }
        ctx.drawImage(photoImg, dx, dy, dw, dh);
      } catch {
        // neutral fallback
      }
    }
    ctx.restore();

    if (!model.photoDataUrl) {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#7C2D12';
      ctx.font = model.cardLanguage === 'en' ? `700 14px ${latinFont}` : `700 15px ${devFont}`;
      ctx.fillText(model.labels.photoCaption, frameX + frameW / 2, frameY + frameH - 25);
    }
    ctx.restore();

    // Center Member Details with subtle golden horizontal dividers
    const colX = 276;
    const maxW = 460;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';

    const drawDivider = (yPos: number) => {
      ctx.fillStyle = 'rgba(244, 211, 145, 0.85)';
      ctx.fillRect(colX, yPos, maxW, 1.5);
    };

    // 1. Full Name
    let cursorY = 204;
    ctx.fillStyle = '#9A3412';
    ctx.font = labelFont;
    ctx.fillText(model.labels.fullName.toUpperCase(), colX, cursorY);
    cursorY += 20;

    ctx.fillStyle = '#111827';
    ctx.font = `800 27px ${devFont}`;
    const nameLines = wrapTextLines(ctx, model.fullName || '—', maxW, 2);
    for (const line of nameLines) {
      ctx.fillText(line, colX, cursorY);
      cursorY += 30;
    }
    drawDivider(Math.max(cursorY + 2, 290));

    // 2. Membership Number
    cursorY = Math.max(cursorY + 10, 300);
    ctx.fillStyle = '#9A3412';
    ctx.font = labelFont;
    ctx.fillText(model.labels.memberNumber.toUpperCase(), colX, cursorY);
    cursorY += 20;

    ctx.fillStyle = '#B44300';
    ctx.font = `800 25px ${monoFont}`;
    ctx.fillText(model.membershipCode || 'BJPVV-XXXXX', colX, cursorY);
    drawDivider(cursorY + 34);

    // 3. Vidhan Sabha / Constituency
    cursorY += 44;
    ctx.fillStyle = '#9A3412';
    ctx.font = labelFont;
    ctx.fillText(model.labels.assemblyConstituency.toUpperCase(), colX, cursorY);
    cursorY += 20;

    const frontConstituencyText = model.assemblyConstituency || model.stationTown || '—';
    ctx.fillStyle = '#111827';
    ctx.font = `700 ${frontConstituencyText.length > 26 ? 19 : 22}px ${devFont}`;
    const locLines = wrapTextLines(ctx, frontConstituencyText, maxW, 1);
    ctx.fillText(locLines[0] || '—', colX, cursorY);
    drawDivider(cursorY + 32);

    // 4. Blood Group (Issue Date remains stored in DB & Admin Panel)
    cursorY += 42;
    ctx.fillStyle = '#9A3412';
    ctx.font = labelFont;
    ctx.fillText(model.labels.bloodGroup.toUpperCase(), colX, cursorY);
    cursorY += 20;

    ctx.fillStyle = model.bloodGroup ? '#B91C1C' : '#6B7280';
    ctx.font = `800 22px ${latinFont}`;
    ctx.fillText(model.bloodGroup || '—', colX, cursorY);

    // Right Scannable QR Box
    const qrBoxX = 770;
    const qrBoxY = 206;
    const qrBoxW = 268;
    const qrBoxH = 296;
    ctx.save();
    drawRoundedRectPath(ctx, qrBoxX, qrBoxY, qrBoxW, qrBoxH, 16);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = '#F4D391';
    ctx.lineWidth = 2;
    ctx.stroke();

    if (model.qrUrl) {
      try {
        const qrUrl = await QRCode.toDataURL(model.qrUrl, {
          errorCorrectionLevel: 'M',
          margin: 1,
          width: 960,
          color: { dark: '#111827', light: '#FFFFFF' }
        });
        const qrImg = await loadImageCached(qrUrl);
        const prevSmoothing = ctx.imageSmoothingEnabled;
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(qrImg, qrBoxX + 22, qrBoxY + 18, 224, 224);
        ctx.imageSmoothingEnabled = prevSmoothing;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#075A39';
        ctx.font = `800 13.5px ${latinFont}`;
        ctx.fillText('SCAN TO VERIFY', qrBoxX + qrBoxW / 2, qrBoxY + qrBoxH - 26);
      } catch {
        // leave clean white box
      }
    } else {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#B44300';
      ctx.font = `800 16px ${latinFont}`;
      ctx.fillText('VERIFICATION QR', qrBoxX + qrBoxW / 2, qrBoxY + qrBoxH / 2 - 10);
      ctx.fillStyle = '#64748B';
      ctx.font = `600 13px ${latinFont}`;
      ctx.fillText('Generated on issuance', qrBoxX + qrBoxW / 2, qrBoxY + qrBoxH / 2 + 14);
    }
    ctx.restore();
  } else {
    const leftX = 50;
    const fullMaxW = 980;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';

    if (model.isIssued && !model.hasPersonalAccess) {
      ctx.save();
      drawRoundedRectPath(ctx, leftX, 206, fullMaxW, 344, 18);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.strokeStyle = '#F4D391';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#111827';
      ctx.font = `800 25px ${devFont}`;
      ctx.fillText(model.labels.protectedReverseTitle, CARD_LOGICAL_WIDTH / 2, 330);

      ctx.fillStyle = '#475569';
      ctx.font = `600 18px ${devFont}`;
      ctx.fillText(
        'Verify your registered 10-digit mobile number to unlock Date of Birth and Address.',
        CARD_LOGICAL_WIDTH / 2,
        380,
        860
      );

      if (model.wardNumberDisplay) {
        ctx.fillStyle = '#075A39';
        ctx.font = `800 20px ${devFont}`;
        ctx.fillText(
          `${model.labels.wardNumber}: ${model.wardNumberDisplay}`,
          CARD_LOGICAL_WIDTH / 2,
          440
        );
      }
      ctx.restore();
    } else {
      // Top row: DOB + Ward
      ctx.fillStyle = '#9A3412';
      ctx.font = labelFont;
      ctx.fillText(model.labels.dateOfBirth.toUpperCase(), leftX, 208);

      ctx.fillStyle = '#111827';
      ctx.font = `800 26px ${devFont}`;
      ctx.fillText(model.dateOfBirthFormatted || '—', leftX, 234);

      const wardX = 540;
      ctx.fillStyle = '#9A3412';
      ctx.font = labelFont;
      ctx.fillText(model.labels.wardNumber.toUpperCase(), wardX, 208);

      ctx.fillStyle = '#075A39';
      ctx.font = `800 26px ${devFont}`;
      ctx.fillText(model.wardNumberDisplay || '—', wardX, 234);

      // Horizontal golden divider
      ctx.fillStyle = 'rgba(244, 211, 145, 0.9)';
      ctx.fillRect(leftX, 286, fullMaxW, 1.5);

      // Address + PIN Code
      ctx.fillStyle = '#9A3412';
      ctx.font = labelFont;
      ctx.fillText(model.labels.address.toUpperCase(), leftX, 304);

      ctx.fillStyle = '#111827';
      ctx.font = `600 22px ${devFont}`;
      const formattedAddress = model.address
        ? model.pinCode && !model.address.includes(model.pinCode)
          ? `${model.address} — PIN: ${model.pinCode}`
          : model.address
        : model.pinCode
        ? `PIN: ${model.pinCode}`
        : '—';
      const addrLines = wrapTextLines(ctx, formattedAddress, fullMaxW, 4);
      let y = 332;
      for (const line of addrLines) {
        ctx.fillText(line, leftX, y);
        y += 32;
      }

      // Local Scope Note Box
      ctx.save();
      drawRoundedRectPath(ctx, leftX, 486, fullMaxW, 66, 12);
      ctx.fillStyle = '#FFF7ED';
      ctx.fill();
      ctx.strokeStyle = '#F4D391';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.fillStyle = '#9A3412';
      ctx.font = `700 15.5px ${devFont}`;
      const noteLines = wrapTextLines(ctx, model.labels.protectedReverseNote, fullMaxW - 32, 2);
      let ny = noteLines.length > 1 ? 498 : 510;
      for (const nLine of noteLines) {
        ctx.fillText(nLine, leftX + 16, ny);
        ny += 22;
      }
      ctx.restore();
    }
  }

  return canvas;
}

export async function exportMembershipCardPngBlob(
  model: MembershipCardModel,
  side: CardSide
): Promise<Blob> {
  const canvas = await renderMembershipCardSideToCanvas(model, side, {
    width: CARD_EXPORT_PNG_WIDTH,
    height: CARD_EXPORT_PNG_HEIGHT
  });
  const rawBlob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Could not encode card PNG image.'));
    }, 'image/png');
  });

  const rawBytes = new Uint8Array(await rawBlob.arrayBuffer());
  const calibratedBytes = injectPngPhysicalDimensions(
    rawBytes,
    CARD_EXPORT_PIXELS_PER_METER,
    CARD_EXPORT_PIXELS_PER_METER
  );
  return new Blob([calibratedBytes], { type: 'image/png' });
}

/**
 * Exports a single 600 DPI combined print sheet containing BOTH Front and Back sides stacked cleanly.
 */
export async function exportCombinedMembershipCardPngBlob(
  model: MembershipCardModel
): Promise<Blob> {
  const [frontCanvas, backCanvas] = await Promise.all([
    renderMembershipCardSideToCanvas(model, 'front', {
      width: CARD_EXPORT_PNG_WIDTH,
      height: CARD_EXPORT_PNG_HEIGHT
    }),
    renderMembershipCardSideToCanvas(model, 'back', {
      width: CARD_EXPORT_PNG_WIDTH,
      height: CARD_EXPORT_PNG_HEIGHT
    })
  ]);

  const pad = 90;
  const gap = 80;
  const combined = document.createElement('canvas');
  combined.width = CARD_EXPORT_PNG_WIDTH + pad * 2;
  combined.height = CARD_EXPORT_PNG_HEIGHT * 2 + pad * 2 + gap;
  const ctx = combined.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize combined 2D canvas context.');
  }

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, combined.width, combined.height);
  ctx.drawImage(frontCanvas, pad, pad);
  ctx.drawImage(backCanvas, pad, pad + CARD_EXPORT_PNG_HEIGHT + gap);

  const rawBlob = await new Promise<Blob>((resolve, reject) => {
    combined.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Could not encode combined card PNG image.'));
    }, 'image/png');
  });

  const rawBytes = new Uint8Array(await rawBlob.arrayBuffer());
  const calibratedBytes = injectPngPhysicalDimensions(
    rawBytes,
    CARD_EXPORT_PIXELS_PER_METER,
    CARD_EXPORT_PIXELS_PER_METER
  );
  return new Blob([calibratedBytes], { type: 'image/png' });
}

export function buildMembershipCardPdfDocument(
  frontPngDataUrl: string,
  backPngDataUrl: string,
  membershipCode?: string
): jsPDF {
  const pdf = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: [CARD_WIDTH_MM, CARD_HEIGHT_MM],
    compress: true
  });

  pdf.setProperties({
    title: membershipCode
      ? `BJP Vasai-Virar Local Membership Card ${membershipCode}`
      : 'BJP Vasai-Virar Local Membership Card',
    subject: 'ISO/IEC 7810 ID-1 (CR80) 85.60 mm × 53.98 mm Print-Ready Membership Card',
    creator: 'BJP Vasai-Virar District Organisation Portal'
  });

  pdf.addImage(
    frontPngDataUrl,
    'PNG',
    0,
    0,
    CARD_WIDTH_MM,
    CARD_HEIGHT_MM,
    undefined,
    'FAST'
  );
  pdf.addPage([CARD_WIDTH_MM, CARD_HEIGHT_MM], 'landscape');
  pdf.addImage(
    backPngDataUrl,
    'PNG',
    0,
    0,
    CARD_WIDTH_MM,
    CARD_HEIGHT_MM,
    undefined,
    'FAST'
  );

  return pdf;
}

export async function exportMembershipCardPdfBlob(
  model: MembershipCardModel
): Promise<Blob> {
  const [frontCanvas, backCanvas] = await Promise.all([
    renderMembershipCardSideToCanvas(model, 'front', {
      width: CARD_EXPORT_PNG_WIDTH,
      height: CARD_EXPORT_PNG_HEIGHT
    }),
    renderMembershipCardSideToCanvas(model, 'back', {
      width: CARD_EXPORT_PNG_WIDTH,
      height: CARD_EXPORT_PNG_HEIGHT
    })
  ]);

  const frontDataUrl = frontCanvas.toDataURL('image/png');
  const backDataUrl = backCanvas.toDataURL('image/png');

  const pdf = buildMembershipCardPdfDocument(
    frontDataUrl,
    backDataUrl,
    model.membershipCode
  );
  return pdf.output('blob');
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}
