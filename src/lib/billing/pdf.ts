import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { SHOP_DEFAULTS } from '@/lib/constants';
import type { Bill, ShopSettings } from '@/types/database';

function formatRs(n: number): string {
  return `Rs. ${Math.round(n).toLocaleString('en-IN')}`;
}

export async function generateBillPdf(
  bill: Bill,
  settings: ShopSettings = {
    id: 1,
    business_name: SHOP_DEFAULTS.businessName,
    phone: SHOP_DEFAULTS.phone,
    open_time: SHOP_DEFAULTS.openTime,
    close_time: SHOP_DEFAULTS.closeTime,
    address_url: SHOP_DEFAULTS.addressUrl,
  }
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const page = doc.addPage([595.28, 841.89]); // A4
  const { width, height } = page.getSize();

  const fontSerif = await doc.embedFont(StandardFonts.TimesRomanBold);
  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);

  const maroon = rgb(0.29, 0.078, 0.125); // #4A1420
  const gold = rgb(0.788, 0.635, 0.153); // #C9A227
  const white = rgb(1, 1, 1);
  const cream = rgb(0.96, 0.92, 0.84);
  const darkText = rgb(0.14, 0.1, 0.11);
  const mutedText = rgb(0.42, 0.37, 0.38);
  const zebra = rgb(0.955, 0.945, 0.935);
  const lineGray = rgb(0.84, 0.81, 0.79);

  // White page background
  page.drawRectangle({ x: 0, y: 0, width, height, color: white });

  // Top-Left Maroon Vertical Card
  const cardX = 42;
  const cardW = 195;
  const cardH = 235;
  const cardY = height - cardH;
  page.drawRectangle({ x: cardX, y: cardY, width: cardW, height: cardH, color: maroon });

  // C&D Gold Monogram Badge inside card
  page.drawRectangle({
    x: cardX + 74,
    y: height - 62,
    width: 46,
    height: 36,
    borderColor: gold,
    borderWidth: 1.2,
    color: maroon,
  });
  page.drawText('C&D', {
    x: cardX + 81,
    y: height - 50,
    size: 14,
    font: fontSerif,
    color: gold,
  });

  page.drawText(settings.business_name, {
    x: cardX + 34,
    y: height - 88,
    size: 20,
    font: fontSerif,
    color: gold,
  });
  page.drawText('BESPOKE TAILORING & HAND EMBROIDERY', {
    x: cardX + 16,
    y: height - 103,
    size: 7.2,
    font: fontRegular,
    color: cream,
  });

  // Prepared For inside Maroon Card
  page.drawText('Prepared For', {
    x: cardX + 20,
    y: height - 134,
    size: 9,
    font: fontRegular,
    color: gold,
  });
  page.drawText((bill.customer?.name || 'Valued Patron').slice(0, 22), {
    x: cardX + 20,
    y: height - 152,
    size: 13,
    font: fontBold,
    color: white,
  });
  page.drawText(`Customer : ${bill.customer?.phone || '-'}`, {
    x: cardX + 20,
    y: height - 174,
    size: 8.5,
    font: fontRegular,
    color: cream,
  });
  page.drawText(`Atelier  : ${settings.phone}`, {
    x: cardX + 20,
    y: height - 190,
    size: 8.5,
    font: fontRegular,
    color: cream,
  });
  page.drawText('Map      : maps.app.goo.gl/sihBih93fbV3PUJy6', {
    x: cardX + 20,
    y: height - 206,
    size: 7.5,
    font: fontRegular,
    color: cream,
  });

  // Top-Right INVOICE Header & Metadata
  const rightX = 285;
  page.drawText('INVOICE', {
    x: rightX,
    y: height - 86,
    size: 32,
    font: fontRegular,
    color: maroon,
  });

  const dateStr = new Date(bill.created_at).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  page.drawText('Bill No', { x: rightX, y: height - 114, size: 9.5, font: fontRegular, color: mutedText });
  page.drawText(`: ${bill.bill_number}`, { x: rightX + 68, y: height - 114, size: 9.5, font: fontBold, color: darkText });

  page.drawText('Date', { x: rightX, y: height - 130, size: 9.5, font: fontRegular, color: mutedText });
  page.drawText(`: ${dateStr}`, { x: rightX + 68, y: height - 130, size: 9.5, font: fontRegular, color: darkText });

  if (bill.status === 'cancelled') {
    page.drawText('STATUS: CANCELLED', {
      x: rightX,
      y: height - 148,
      size: 10,
      font: fontBold,
      color: rgb(0.8, 0.15, 0.15),
    });
  }

  // Bill Total Highlight on Right
  page.drawText('Bill Total (No GST)', {
    x: rightX,
    y: height - 184,
    size: 9.5,
    font: fontBold,
    color: darkText,
  });
  page.drawText(formatRs(bill.total), {
    x: rightX,
    y: height - 205,
    size: 18,
    font: fontBold,
    color: maroon,
  });
  page.drawLine({
    start: { x: rightX, y: height - 213 },
    end: { x: rightX + 165, y: height - 213 },
    thickness: 0.8,
    color: lineGray,
  });

  // Split-Colored Table Header (Maroon Left + Gold Right)
  const tableX = 42;
  const tableW = width - 84; // 511.28
  const splitX = tableX + 335; // maroon left, gold right
  let y = height - 280;

  page.drawRectangle({ x: tableX, y, width: splitX - tableX, height: 26, color: maroon });
  page.drawRectangle({
    x: splitX,
    y,
    width: tableX + tableW - splitX,
    height: 26,
    color: gold,
  });

  page.drawText('Garment / Service', { x: tableX + 14, y: y + 9, size: 9.5, font: fontBold, color: white });
  page.drawText('Rate', { x: tableX + 265, y: y + 9, size: 9.5, font: fontBold, color: white });
  page.drawText('Qty', { x: splitX + 24, y: y + 9, size: 9.5, font: fontBold, color: darkText });
  page.drawText('Amount', { x: splitX + 90, y: y + 9, size: 9.5, font: fontBold, color: darkText });

  y -= 26;

  // Table Rows with Zebra Striping
  const items = bill.items ?? [];
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (y < 230) break;

    const hasSub = Boolean(item.description || (item.addons && item.addons.length > 0));
    const rowH = hasSub ? 34 : 24;

    if (i % 2 === 1) {
      page.drawRectangle({ x: tableX, y: y - (rowH - 24), width: tableW, height: rowH, color: zebra });
    }

    page.drawText(item.item_name_en.slice(0, 42), {
      x: tableX + 14,
      y: y + 7,
      size: 9.5,
      font: fontBold,
      color: darkText,
    });
    page.drawText(formatRs(item.unit_price), {
      x: tableX + 260,
      y: y + 7,
      size: 9.5,
      font: fontRegular,
      color: darkText,
    });
    page.drawText(String(item.quantity), {
      x: splitX + 28,
      y: y + 7,
      size: 9.5,
      font: fontRegular,
      color: darkText,
    });
    page.drawText(formatRs(item.line_total), {
      x: splitX + 90,
      y: y + 7,
      size: 9.5,
      font: fontBold,
      color: darkText,
    });

    if (hasSub) {
      const subParts = [
        item.description || '',
        item.addons?.length
          ? item.addons.map((a) => `+ ${a.name} (${formatRs(a.price)})`).join(', ')
          : '',
      ]
        .filter(Boolean)
        .join(' · ');
      page.drawText(subParts.slice(0, 58), {
        x: tableX + 14,
        y: y - 7,
        size: 7.5,
        font: fontRegular,
        color: mutedText,
      });
    }

    y -= rowH;
  }

  // Bottom Section: Payment/Shop Info (Left) + Totals (Right)
  const bottomY = Math.min(y - 26, 240);

  // Left: Atelier Details
  page.drawText('Atelier Details', {
    x: tableX,
    y: bottomY,
    size: 9.5,
    font: fontBold,
    color: maroon,
  });
  page.drawText(`Phone / WhatsApp : ${settings.phone}`, {
    x: tableX,
    y: bottomY - 16,
    size: 8.5,
    font: fontRegular,
    color: darkText,
  });
  page.drawText('Open Daily       : 9:00 AM - 5:00 PM', {
    x: tableX,
    y: bottomY - 30,
    size: 8.5,
    font: fontRegular,
    color: darkText,
  });
  page.drawText(`Directions       : ${settings.address_url}`, {
    x: tableX,
    y: bottomY - 44,
    size: 8,
    font: fontRegular,
    color: mutedText,
  });

  page.drawText('Care & Collection', {
    x: tableX,
    y: bottomY - 72,
    size: 9.5,
    font: fontBold,
    color: maroon,
  });
  page.drawText(
    (bill.notes || 'Crafted to your fit. Please verify fittings on collection.').slice(0, 58),
    {
      x: tableX,
      y: bottomY - 87,
      size: 8,
      font: fontRegular,
      color: mutedText,
    }
  );

  // Right: Subtotal, Discount, Advance, and Split Maroon+Gold Total Bar
  const sumX = 360;
  const valX = 480;
  let sy = bottomY;

  const drawSummaryLine = (label: string, value: string) => {
    page.drawText(label, { x: sumX, y: sy, size: 9, font: fontBold, color: darkText });
    page.drawText(value, { x: valX, y: sy, size: 9, font: fontRegular, color: darkText });
    page.drawLine({
      start: { x: sumX, y: sy - 6 },
      end: { x: tableX + tableW, y: sy - 6 },
      thickness: 0.5,
      color: lineGray,
    });
    sy -= 20;
  };

  drawSummaryLine('Garment Subtotal', formatRs(bill.subtotal));
  if (bill.loyalty_discount > 0) {
    drawSummaryLine(`Loyalty Reward (${bill.points_redeemed} pts)`, `- ${formatRs(bill.loyalty_discount)}`);
  }

  // Split Maroon + Gold Bill Total Bar
  sy -= 4;
  page.drawRectangle({ x: sumX, y: sy - 4, width: 105, height: 22, color: maroon });
  page.drawRectangle({
    x: sumX + 105,
    y: sy - 4,
    width: tableX + tableW - (sumX + 105),
    height: 22,
    color: gold,
  });
  page.drawText('Bill Total', { x: sumX + 10, y: sy + 3, size: 9.5, font: fontBold, color: white });
  page.drawText(formatRs(bill.total), {
    x: sumX + 115,
    y: sy + 3,
    size: 9.5,
    font: fontBold,
    color: darkText,
  });

  // Signature line
  page.drawLine({
    start: { x: sumX + 25, y: 92 },
    end: { x: tableX + tableW - 10, y: 92 },
    thickness: 0.7,
    color: mutedText,
  });
  page.drawText('For Cut & Drape', {
    x: sumX + 65,
    y: 78,
    size: 8.5,
    font: fontBold,
    color: darkText,
  });

  // Bottom Footer + Maroon/Gold Corner Accent
  page.drawText('Thank you for draping with Cut & Drape.', {
    x: tableX,
    y: 36,
    size: 11,
    font: fontRegular,
    color: mutedText,
  });
  page.drawRectangle({ x: width - 250, y: 0, width: 250, height: 24, color: maroon });
  page.drawRectangle({ x: width - 256, y: 0, width: 8, height: 24, color: gold });

  return await doc.save();
}
