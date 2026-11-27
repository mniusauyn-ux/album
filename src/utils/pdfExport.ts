import { jsPDF } from 'jspdf';
import type { AlbumPageItem, AlbumSettings } from '../types/album';
import { ALBUM_FONTS, ALBUM_THEMES } from './albumThemes';

export interface ExportProgress {
  current: number;
  total: number;
  label: string;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('사진을 PDF로 변환하는 중 불러오지 못했습니다.'));
    img.src = src;
  });
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const paragraphs = text.split(/\r?\n/);
  const lines: string[] = [];

  for (let p = 0; p < paragraphs.length; p++) {
    const paragraph = paragraphs[p];
    if (paragraph.trim() === '') {
      if (lines.length < maxLines) {
        lines.push('');
      }
      continue;
    }

    let currentLine = '';
    const chars = Array.from(paragraph);

    for (let i = 0; i < chars.length; i++) {
      const char = chars[i];
      const testLine = currentLine + char;
      const metrics = ctx.measureText(testLine);

      if (metrics.width > maxWidth && currentLine.length > 0) {
        // Prefer breaking at last space if English words are being wrapped cleanly
        const lastSpace = currentLine.lastIndexOf(' ');
        if (lastSpace > currentLine.length * 0.5 && char !== ' ') {
          const head = currentLine.slice(0, lastSpace);
          const tail = currentLine.slice(lastSpace + 1) + char;
          lines.push(head.trimEnd());
          currentLine = tail;
        } else {
          lines.push(currentLine.trimEnd());
          currentLine = char === ' ' ? '' : char;
        }

        if (lines.length >= maxLines) {
          break;
        }
      } else {
        currentLine = testLine;
      }
    }

    if (lines.length < maxLines && currentLine.length > 0) {
      lines.push(currentLine.trimEnd());
    }

    if (lines.length >= maxLines) {
      break;
    }
  }

  return lines.slice(0, maxLines);
}

function renderCoverCanvas(
  settings: AlbumSettings,
  totalPhotos: number
): HTMLCanvasElement {
  const isLandscape = settings.orientation === 'landscape';
  const width = isLandscape ? 2480 : 1754;
  const height = isLandscape ? 1754 : 2480;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('PDF 캔버스 생성 실패');

  const theme = ALBUM_THEMES[settings.theme ?? 'white'];
  const font = ALBUM_FONTS[settings.font ?? 'gothic'];

  ctx.fillStyle = theme.sheetBg;
  ctx.fillRect(0, 0, width, height);

  // Subtle archival frame border
  const inset = 110;
  ctx.strokeStyle = theme.innerBorder;
  ctx.lineWidth = 2;
  ctx.strokeRect(inset, inset, width - inset * 2, height - inset * 2);

  const centerX = width / 2;
  const centerY = height / 2;

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Album Title
  ctx.fillStyle = theme.titleText;
  const coverTitleSize = Math.round(96 * font.titleScale);
  ctx.font = `700 ${coverTitleSize}px ${font.canvasStack}`;
  const titleText = settings.albumTitle.trim() || '나의 사진 앨범';
  const titleLines = wrapTextLines(ctx, titleText, width - 420, 3);
  const titleLineHeight = Math.round(122 * font.titleScale);
  const startTitleY = centerY - ((titleLines.length - 1) * titleLineHeight) / 2 - 40;

  titleLines.forEach((line, idx) => {
    ctx.fillText(line, centerX, startTitleY + idx * titleLineHeight);
  });

  // Short hairline divider
  const dividerY = startTitleY + titleLines.length * titleLineHeight + 12;
  ctx.strokeStyle = theme.pdfAccentLine;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(centerX - 64, dividerY);
  ctx.lineTo(centerX + 64, dividerY);
  ctx.stroke();

  // Subtitle / Date & count
  ctx.fillStyle = theme.bodyText;
  const coverSubSize = Math.round(38 * font.bodyScale);
  ctx.font = `400 ${coverSubSize}px ${font.canvasStack}`;
  const subtitleParts = [
    settings.albumSubtitle.trim(),
    `사진 ${totalPhotos}장`,
  ].filter(Boolean);
  ctx.fillText(subtitleParts.join('  ·  '), centerX, dividerY + 80);

  return canvas;
}

function renderClosingCanvas(settings: AlbumSettings): HTMLCanvasElement {
  const isLandscape = settings.orientation === 'landscape';
  const width = isLandscape ? 2480 : 1754;
  const height = isLandscape ? 1754 : 2480;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('PDF 캔버스 생성 실패');

  const theme = ALBUM_THEMES[settings.theme ?? 'white'];
  const font = ALBUM_FONTS[settings.font ?? 'gothic'];

  ctx.fillStyle = theme.sheetBg;
  ctx.fillRect(0, 0, width, height);

  // Subtle archival frame border matching cover
  const inset = 110;
  ctx.strokeStyle = theme.innerBorder;
  ctx.lineWidth = 2;
  ctx.strokeRect(inset, inset, width - inset * 2, height - inset * 2);

  const centerX = width / 2;
  const maxTextWidth = width - 520;

  const titleText = settings.closingTitle.trim();
  const messageText = settings.closingMessage.trim();

  const closingTitleSize = Math.round(72 * font.titleScale);
  const closingBodySize = Math.round(40 * font.bodyScale);

  ctx.font = `700 ${closingTitleSize}px ${font.canvasStack}`;
  const titleLines = titleText ? wrapTextLines(ctx, titleText, maxTextWidth, 2) : [];

  ctx.font = `400 ${closingBodySize}px ${font.canvasStack}`;
  const messageLines = messageText
    ? wrapTextLines(ctx, messageText, maxTextWidth, isLandscape ? 10 : 14)
    : [];

  const titleLineHeight = Math.round(96 * font.titleScale);
  const messageLineHeight = Math.round(64 * font.bodyScale);
  const dividerHeight = titleLines.length > 0 && messageLines.length > 0 ? 110 : 0;

  const totalContentHeight =
    titleLines.length * titleLineHeight +
    dividerHeight +
    messageLines.length * messageLineHeight;

  let cursorY = Math.max(260, (height - totalContentHeight) / 2);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';

  if (titleLines.length > 0) {
    ctx.fillStyle = theme.titleText;
    ctx.font = `700 ${closingTitleSize}px ${font.canvasStack}`;
    titleLines.forEach((line) => {
      ctx.fillText(line, centerX, cursorY);
      cursorY += titleLineHeight;
    });
  }

  if (dividerHeight > 0) {
    const dividerY = cursorY + 34;
    ctx.strokeStyle = theme.pdfAccentLine;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(centerX - 56, dividerY);
    ctx.lineTo(centerX + 56, dividerY);
    ctx.stroke();
    cursorY += dividerHeight;
  }

  if (messageLines.length > 0) {
    ctx.fillStyle = theme.bodyText;
    ctx.font = `400 ${closingBodySize}px ${font.canvasStack}`;
    messageLines.forEach((line) => {
      ctx.fillText(line, centerX, cursorY);
      cursorY += messageLineHeight;
    });
  }

  // Quiet album title footer inside the archival border
  const footerText = settings.albumTitle.trim();
  if (footerText) {
    ctx.fillStyle = theme.mutedText;
    ctx.font = `400 ${Math.round(32 * font.bodyScale)}px ${font.canvasStack}`;
    ctx.textBaseline = 'bottom';
    ctx.fillText(footerText, centerX, height - inset - 72);
  }

  return canvas;
}

async function renderPageCanvas(
  page: AlbumPageItem,
  index: number,
  total: number,
  settings: AlbumSettings
): Promise<HTMLCanvasElement> {
  const isLandscape = settings.orientation === 'landscape';
  const width = isLandscape ? 2480 : 1754;
  const height = isLandscape ? 1754 : 2480;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('PDF 캔버스 생성 실패');

  const theme = ALBUM_THEMES[settings.theme ?? 'white'];
  const font = ALBUM_FONTS[settings.font ?? 'gothic'];

  ctx.fillStyle = theme.sheetBg;
  ctx.fillRect(0, 0, width, height);

  const img = await loadImage(page.imageDataUrl);
  const imgW = img.naturalWidth || img.width;
  const imgH = img.naturalHeight || img.height;

  const padX = isLandscape ? 150 : 140;
  const padTop = isLandscape ? 130 : 140;
  const padBottom = 110;

  const hasTitle = page.title.trim().length > 0;
  const hasDesc = page.description.trim().length > 0;
  const captionSpace = hasTitle || hasDesc ? (isLandscape ? 320 : 420) : 120;

  const photoBoxX = padX;
  const photoBoxY = padTop;
  const photoBoxW = width - padX * 2;
  const photoBoxH = height - padTop - padBottom - captionSpace;

  // Draw crisp neutral mat behind photo
  ctx.fillStyle = theme.matBg;
  ctx.fillRect(photoBoxX, photoBoxY, photoBoxW, photoBoxH);

  ctx.save();
  ctx.beginPath();
  ctx.rect(photoBoxX, photoBoxY, photoBoxW, photoBoxH);
  ctx.clip();

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const imgRatio = imgW / imgH;
  const boxRatio = photoBoxW / photoBoxH;

  let drawW = photoBoxW;
  let drawH = photoBoxH;
  let drawX = photoBoxX;
  let drawY = photoBoxY;

  if (settings.photoFit === 'cover') {
    if (imgRatio > boxRatio) {
      drawH = photoBoxH;
      drawW = photoBoxH * imgRatio;
      drawX = photoBoxX - (drawW - photoBoxW) / 2;
    } else {
      drawW = photoBoxW;
      drawH = photoBoxW / imgRatio;
      drawY = photoBoxY - (drawH - photoBoxH) / 2;
    }
  } else {
    if (imgRatio > boxRatio) {
      drawW = photoBoxW;
      drawH = photoBoxW / imgRatio;
      drawY = photoBoxY + (photoBoxH - drawH) / 2;
    } else {
      drawH = photoBoxH;
      drawW = photoBoxH * imgRatio;
      drawX = photoBoxX + (photoBoxW - drawW) / 2;
    }
  }

  ctx.drawImage(img, drawX, drawY, drawW, drawH);
  ctx.restore();

  // Caption area below photo
  const captionTop = photoBoxY + photoBoxH + 58;
  const textMaxWidth = isLandscape ? photoBoxW - 220 : photoBoxW;

  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';

  let cursorY = captionTop;

  if (hasTitle) {
    ctx.fillStyle = theme.titleText;
    const titleSize = Math.round(50 * font.titleScale);
    const titleStep = Math.round(66 * font.titleScale);
    ctx.font = `700 ${titleSize}px ${font.canvasStack}`;
    const titleLines = wrapTextLines(ctx, page.title.trim(), textMaxWidth, 2);
    titleLines.forEach((line) => {
      ctx.fillText(line, photoBoxX, cursorY);
      cursorY += titleStep;
    });
    cursorY += 16;
  }

  if (hasDesc) {
    ctx.fillStyle = theme.bodyText;
    const descSize = Math.round(34 * font.bodyScale);
    const descStep = Math.round(52 * font.bodyScale);
    ctx.font = `400 ${descSize}px ${font.canvasStack}`;
    const descLines = wrapTextLines(
      ctx,
      page.description.trim(),
      textMaxWidth,
      isLandscape ? 4 : 6
    );
    descLines.forEach((line) => {
      ctx.fillText(line, photoBoxX, cursorY);
      cursorY += descStep;
    });
  }

  // Page index bottom-right (tabular numerals, unboxed)
  ctx.fillStyle = theme.mutedText;
  ctx.font = '500 30px "Plus Jakarta Sans", "Noto Sans KR", sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'bottom';
  const pageNum = String(index + 1).padStart(2, '0');
  const totalNum = String(total).padStart(2, '0');
  ctx.fillText(`${pageNum} / ${totalNum}`, width - padX, height - 68);

  return canvas;
}

async function ensureAlbumFontsLoaded(settings: AlbumSettings): Promise<void> {
  if (typeof document === 'undefined' || !document.fonts) return;
  const font = ALBUM_FONTS[settings.font ?? 'gothic'];
  try {
    await Promise.all(
      font.preloadFontNames.flatMap((name) => [
        document.fonts.load(`400 40px "${name}"`),
        document.fonts.load(`700 50px "${name}"`),
      ])
    );
  } catch {
    // Ignore individual font load errors and fall back cleanly
  }
  await document.fonts.ready;
}

function getSafeFileBaseName(albumTitle: string): string {
  return (
    albumTitle
      .trim()
      .replace(/[\\/:*?"<>|]/g, '')
      .replace(/\s+/g, '_') || 'photo-album'
  );
}

export async function exportAlbumToPdf(
  pages: AlbumPageItem[],
  settings: AlbumSettings,
  onProgress?: (progress: ExportProgress) => void
): Promise<void> {
  if (pages.length === 0) {
    throw new Error('PDF로 저장할 사진이 없습니다.');
  }

  await ensureAlbumFontsLoaded(settings);

  const isLandscape = settings.orientation === 'landscape';
  const pdf = new jsPDF({
    orientation: isLandscape ? 'landscape' : 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pageWidthMm = pdf.internal.pageSize.getWidth();
  const pageHeightMm = pdf.internal.pageSize.getHeight();

  const totalSteps =
    pages.length +
    (settings.includeCover ? 1 : 0) +
    (settings.includeClosing ? 1 : 0);
  let stepIndex = 0;

  if (settings.includeCover) {
    stepIndex += 1;
    onProgress?.({
      current: stepIndex,
      total: totalSteps,
      label: '표지 페이지를 구성하고 있습니다...',
    });

    const coverCanvas = renderCoverCanvas(settings, pages.length);
    const coverData = coverCanvas.toDataURL('image/jpeg', 0.92);
    pdf.addImage(coverData, 'JPEG', 0, 0, pageWidthMm, pageHeightMm, undefined, 'FAST');
  }

  for (let i = 0; i < pages.length; i++) {
    stepIndex += 1;
    onProgress?.({
      current: stepIndex,
      total: totalSteps,
      label: `${i + 1} / ${pages.length}번째 사진 페이지를 생성 중입니다...`,
    });

    if (i > 0 || settings.includeCover) {
      pdf.addPage('a4', isLandscape ? 'landscape' : 'portrait');
    }

    const pageCanvas = await renderPageCanvas(pages[i], i, pages.length, settings);
    const pageData = pageCanvas.toDataURL('image/jpeg', 0.92);
    pdf.addImage(pageData, 'JPEG', 0, 0, pageWidthMm, pageHeightMm, undefined, 'FAST');
  }

  if (settings.includeClosing) {
    stepIndex += 1;
    onProgress?.({
      current: stepIndex,
      total: totalSteps,
      label: '마무리 페이지를 구성하고 있습니다...',
    });

    pdf.addPage('a4', isLandscape ? 'landscape' : 'portrait');
    const closingCanvas = renderClosingCanvas(settings);
    const closingData = closingCanvas.toDataURL('image/jpeg', 0.92);
    pdf.addImage(closingData, 'JPEG', 0, 0, pageWidthMm, pageHeightMm, undefined, 'FAST');
  }

  const safeTitle = getSafeFileBaseName(settings.albumTitle);

  pdf.save(`${safeTitle}.pdf`);
}

export async function exportCurrentPageToPng(
  pages: AlbumPageItem[],
  settings: AlbumSettings,
  currentIndex: number
): Promise<void> {
  if (pages.length === 0) {
    throw new Error('PNG로 저장할 페이지가 없습니다.');
  }

  await ensureAlbumFontsLoaded(settings);

  const minIndex = settings.includeCover ? -1 : 0;
  const maxIndex = settings.includeClosing ? pages.length : pages.length - 1;
  const safeIndex = Math.max(minIndex, Math.min(maxIndex, currentIndex));

  const safeTitle = getSafeFileBaseName(settings.albumTitle);
  let canvas: HTMLCanvasElement;
  let fileName: string;

  if (settings.includeCover && safeIndex === -1) {
    canvas = renderCoverCanvas(settings, pages.length);
    fileName = `${safeTitle}_표지.png`;
  } else if (settings.includeClosing && safeIndex === pages.length) {
    canvas = renderClosingCanvas(settings);
    fileName = `${safeTitle}_마무리.png`;
  } else {
    canvas = await renderPageCanvas(pages[safeIndex], safeIndex, pages.length, settings);
    fileName = `${safeTitle}_${String(safeIndex + 1).padStart(2, '0')}.png`;
  }

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/png')
  );

  const url = blob ? URL.createObjectURL(blob) : canvas.toDataURL('image/png');
  try {
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } finally {
    if (blob) {
      URL.revokeObjectURL(url);
    }
  }
}
