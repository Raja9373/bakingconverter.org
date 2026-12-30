import type { ParsedRecipeLine } from '../types/baking';
import { formatGrams, formatOunces } from './conversions';

interface RecipeCardOptions {
  title: string;
  scale: number;
  lines: ParsedRecipeLine[];
  totalGrams: number;
  matchedCount: number;
  modifiers: Record<string, string>;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.length > 0 ? lines : [''];
}

export function downloadRecipeCardPng({
  title,
  scale,
  lines,
  totalGrams,
  matchedCount,
  modifiers,
}: RecipeCardOptions): void {
  const width = 1080;
  const outerPad = 56;
  const cardX = outerPad;
  const cardW = width - outerPad * 2;
  const innerPad = 52;
  const contentW = cardW - innerPad * 2;

  const displayTitle = title.trim() || 'Converted Baking Recipe';
  const nonEmpty = lines.filter((l) => !l.isEmpty);

  // Measure pass using a scratch canvas
  const measureCanvas = document.createElement('canvas');
  const mctx = measureCanvas.getContext('2d');
  if (!mctx) return;

  mctx.font = '600 44px Georgia, "Fraunces", serif';
  const titleLines = wrapText(mctx, displayTitle, contentW - 140);

  interface RowLayout {
    type: 'header' | 'item';
    height: number;
    leftLines: string[];
    subText?: string;
    gramsText?: string;
    ozText?: string;
  }

  const rowLayouts: RowLayout[] = [];
  const leftMaxW = contentW - 250;

  for (const line of nonEmpty) {
    if (line.isHeader) {
      mctx.font = '700 22px Georgia, serif';
      const hLines = wrapText(mctx, line.ingredientText, contentW);
      rowLayouts.push({
        type: 'header',
        height: hLines.length * 30 + 28,
        leftLines: hLines,
      });
      continue;
    }

    const label = line.displayQuantity
      ? `${line.displayQuantity} ${line.ingredient?.name || line.ingredientText}`
      : line.ingredient?.name || line.ingredientText;
    const modText = line.modifier ? modifiers[line.modifier] || line.modifier : '';
    const subParts: string[] = [];
    if (modText) {
      subParts.push(
        line.modifierMultiplier !== 1
          ? `${modText} (×${line.modifierMultiplier.toFixed(2)})`
          : modText
      );
    } else if (line.notes) {
      subParts.push(line.notes);
    }

    mctx.font = '500 23px system-ui, -apple-system, "Plus Jakarta Sans", sans-serif';
    const leftLines = wrapText(mctx, label, leftMaxW);
    const hasSub = subParts.length > 0;
    const height = Math.max(58, leftLines.length * 30 + (hasSub ? 24 : 0) + 22);

    rowLayouts.push({
      type: 'item',
      height,
      leftLines,
      subText: hasSub ? subParts.join(' · ') : undefined,
      gramsText:
        line.grams !== null ? `${line.isApproximate ? '~' : ''}${formatGrams(line.grams)}` : '—',
      ozText:
        line.ounces !== null ? `${line.isApproximate ? '~' : ''}${formatOunces(line.ounces)}` : '',
    });
  }

  const headerHeight = 68 + titleLines.length * 52 + 54;
  const colHeadHeight = 46;
  const bodyHeight = rowLayouts.reduce((sum, r) => sum + r.height, 0);
  const footerHeight = 112;
  const cardH = headerHeight + colHeadHeight + Math.max(bodyHeight, 80) + footerHeight;
  const totalHeight = Math.max(960, outerPad * 2 + cardH);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = totalHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Background canvas (#FAF9F6)
  ctx.fillStyle = '#FAF9F6';
  ctx.fillRect(0, 0, width, totalHeight);

  // Subtle top amber accent stripe
  ctx.fillStyle = '#D97706';
  ctx.fillRect(0, 0, width, 10);

  // Main white card
  const cardY = Math.round((totalHeight - cardH) / 2);
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 24);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#E5E0D8';
  ctx.stroke();

  // Header brand + eyebrow
  let cursorY = cardY + 52;
  ctx.font = '700 18px system-ui, -apple-system, sans-serif';
  ctx.fillStyle = '#B45309';
  ctx.textAlign = 'left';
  ctx.fillText('BAKINGCONVERTER.ORG · WEIGHT CARD', cardX + innerPad, cursorY);

  // Batch Scale badge
  const scaleText = `${scale}× Batch`;
  ctx.font = '700 20px ui-monospace, "JetBrains Mono", monospace';
  const badgeW = Math.max(120, ctx.measureText(scaleText).width + 34);
  const badgeX = cardX + cardW - innerPad - badgeW;
  drawRoundedRect(ctx, badgeX, cursorY - 26, badgeW, 38, 10);
  ctx.fillStyle = '#FEF3C7';
  ctx.fill();
  ctx.strokeStyle = '#FCD34D';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#92400E';
  ctx.textAlign = 'center';
  ctx.fillText(scaleText, badgeX + badgeW / 2, cursorY - 1);

  // Title
  cursorY += 56;
  ctx.textAlign = 'left';
  ctx.font = '600 44px Georgia, "Fraunces", serif';
  ctx.fillStyle = '#0F172A';
  for (const tLine of titleLines) {
    ctx.fillText(tLine, cardX + innerPad, cursorY);
    cursorY += 52;
  }

  // Summary line
  ctx.font = '500 19px system-ui, -apple-system, sans-serif';
  ctx.fillStyle = '#64748B';
  ctx.fillText(
    `${matchedCount} converted ingredients · Total weight: ${formatGrams(totalGrams)}`,
    cardX + innerPad,
    cursorY + 6
  );

  cursorY += 36;

  // Table header row
  ctx.fillStyle = '#FAF9F6';
  ctx.fillRect(cardX + 2, cursorY, cardW - 4, colHeadHeight);
  ctx.strokeStyle = '#E5E0D8';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cardX, cursorY);
  ctx.lineTo(cardX + cardW, cursorY);
  ctx.moveTo(cardX, cursorY + colHeadHeight);
  ctx.lineTo(cardX + cardW, cursorY + colHeadHeight);
  ctx.stroke();

  ctx.font = '700 15px system-ui, -apple-system, sans-serif';
  ctx.fillStyle = '#64748B';
  ctx.textAlign = 'left';
  ctx.fillText('INGREDIENT', cardX + innerPad, cursorY + 29);
  ctx.textAlign = 'right';
  ctx.fillText('GRAMS', cardX + cardW - innerPad - 115, cursorY + 29);
  ctx.fillText('OZ', cardX + cardW - innerPad, cursorY + 29);

  cursorY += colHeadHeight;

  // Rows
  for (let i = 0; i < rowLayouts.length; i += 1) {
    const row = rowLayouts[i];
    if (row.type === 'header') {
      ctx.fillStyle = '#FAF9F6';
      ctx.fillRect(cardX + 2, cursorY, cardW - 4, row.height);
      ctx.textAlign = 'left';
      ctx.font = '700 22px Georgia, serif';
      ctx.fillStyle = '#0F172A';
      let ly = cursorY + 34;
      for (const hl of row.leftLines) {
        ctx.fillText(hl, cardX + innerPad, ly);
        ly += 30;
      }
    } else {
      ctx.textAlign = 'left';
      ctx.font = '500 23px system-ui, -apple-system, "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = '#0F172A';
      let ly = cursorY + 34;
      for (const ll of row.leftLines) {
        ctx.fillText(ll, cardX + innerPad, ly);
        ly += 30;
      }
      if (row.subText) {
        ctx.font = '400 17px system-ui, -apple-system, sans-serif';
        ctx.fillStyle = '#B45309';
        ctx.fillText(row.subText, cardX + innerPad, ly - 4);
      }

      ctx.textAlign = 'right';
      ctx.font = '700 23px ui-monospace, "JetBrains Mono", monospace';
      ctx.fillStyle = '#0F172A';
      ctx.fillText(row.gramsText || '—', cardX + cardW - innerPad - 115, cursorY + 34);

      ctx.font = '500 20px ui-monospace, "JetBrains Mono", monospace';
      ctx.fillStyle = '#64748B';
      ctx.fillText(row.ozText || '', cardX + cardW - innerPad, cursorY + 34);
    }

    cursorY += row.height;

    if (i < rowLayouts.length - 1) {
      ctx.strokeStyle = '#F0ECE4';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cardX + innerPad, cursorY);
      ctx.lineTo(cardX + cardW - innerPad, cursorY);
      ctx.stroke();
    }
  }

  // Footer with total + watermark
  const footerY = cardY + cardH - footerHeight;
  ctx.strokeStyle = '#E5E0D8';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cardX, footerY);
  ctx.lineTo(cardX + cardW, footerY);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.font = '600 19px system-ui, -apple-system, sans-serif';
  ctx.fillStyle = '#0F172A';
  ctx.fillText('bakingconverter.org', cardX + innerPad, footerY + 48);
  ctx.font = '400 16px system-ui, -apple-system, sans-serif';
  ctx.fillStyle = '#64748B';
  ctx.fillText(
    'US Cup = 236.6 ml · Spoon & level densities · Free precision kitchen tools',
    cardX + innerPad,
    footerY + 76
  );

  ctx.textAlign = 'right';
  ctx.font = '700 22px ui-monospace, "JetBrains Mono", monospace';
  ctx.fillStyle = '#B45309';
  ctx.fillText(formatGrams(totalGrams), cardX + cardW - innerPad, footerY + 50);
  ctx.font = '500 15px system-ui, -apple-system, sans-serif';
  ctx.fillStyle = '#64748B';
  ctx.fillText('TOTAL WEIGHT', cardX + cardW - innerPad, footerY + 76);

  // Trigger download
  const safeSlug = displayTitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48);
  const link = document.createElement('a');
  link.download = `${safeSlug || 'recipe'}-${scale}x-bakingconverter.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
