import { PDFDocument, PDFFont, PDFPage, rgb, StandardFonts } from 'pdf-lib';
import type { PastEventShopper, PastEventTransactions } from 'src/api/events';

const PAGE_WIDTH = 612;
const PAGE_HEIGHT = 792;
const MARGIN_X = 15;
const COLUMN_X = [15, 210, 400];
const TITLE_SIZE = 22;
const SUBTITLE_SIZE = 15;
const BODY_SIZE = 10;
const META_LINE = 15;
const META_LINE_COUNT = 6;
const ITEM_LINE = 20;
const HEADER_TO_ITEMS = 25;
const SHOPPER_GAP = 40;
const DIVIDER_OFFSET = 16;
const LINE_RIGHT = 597;
const BOTTOM = 24;
const TITLE_BASELINE = 756.2;
const DATE_BASELINE = 735.8;
const TRANSACTIONS_BASELINE = 701.23;
const FIRST_SHOPPER_BASELINE = 669.82;
const CONTINUATION_BASELINE = 764.82;

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

type Cursor = {
  page: PDFPage;
  y: number;
};

const utcParts = (start: string) => {
  const date = new Date(start);
  return {
    month: date.getUTCMonth(),
    day: date.getUTCDate(),
    year: date.getUTCFullYear(),
  };
};

export const pastEventDateLabel = (start: string) => {
  const { month, day, year } = utcParts(start);
  return `${MONTHS[month]} ${day}, ${year}`;
};

export const pastEventPdfFilename = (start: string) => {
  const { month, day, year } = utcParts(start);
  const mm = String(month + 1).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return `${mm}-${dd}-${year}.pdf`;
};

const drawText = (
  page: PDFPage,
  font: PDFFont,
  text: string,
  x: number,
  y: number,
  size: number
) => {
  page.drawText(text, {
    x,
    y,
    size,
    font,
    color: rgb(0, 0, 0),
  });
};

const drawCentered = (page: PDFPage, font: PDFFont, text: string, y: number, size: number) => {
  const width = font.widthOfTextAtSize(text, size);
  drawText(page, font, text, (PAGE_WIDTH - width) / 2, y, size);
};

const shopperLines = (shopper: PastEventShopper) => [
  `Name: ${shopper.firstName} ${shopper.lastName}`,
  `School: ${shopper.school}`,
  `Email: ${shopper.email}`,
  `Grade: ${shopper.grade}`,
  `Class Load: ${shopper.classLoad}`,
  `Total Items: ${shopper.totalItems}`,
];

const lastMetaBaseline = (nameY: number) => nameY - (META_LINE_COUNT - 1) * META_LINE;

const itemRowCount = (itemCount: number) =>
  itemCount === 0 ? 0 : Math.ceil(itemCount / COLUMN_X.length);

const lastContentBaseline = (nameY: number, itemCount: number) => {
  const rows = itemRowCount(itemCount);
  if (rows === 0) {
    return lastMetaBaseline(nameY);
  }
  return lastMetaBaseline(nameY) - HEADER_TO_ITEMS - (rows - 1) * ITEM_LINE;
};

const blockBottom = (nameY: number, itemCount: number) =>
  lastContentBaseline(nameY, itemCount) - DIVIDER_OFFSET;

const completedAt = (shopper: PastEventShopper) => {
  const time = new Date(shopper.createdAt).getTime();
  return Number.isNaN(time) ? Number.POSITIVE_INFINITY : time;
};

const shoppersByCompletion = (shoppers: PastEventShopper[]) =>
  shoppers
    .map((shopper, index) => ({ shopper, index }))
    .sort((left, right) => {
      const delta = completedAt(left.shopper) - completedAt(right.shopper);
      if (delta !== 0) {
        return delta;
      }
      return left.index - right.index;
    })
    .map(({ shopper }) => shopper);

const openContinuationPage = (pdf: PDFDocument): Cursor => ({
  page: pdf.addPage([PAGE_WIDTH, PAGE_HEIGHT]),
  y: CONTINUATION_BASELINE,
});

const openFirstPage = (
  pdf: PDFDocument,
  font: PDFFont,
  report: PastEventTransactions
): Cursor => {
  const page = pdf.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  drawCentered(page, font, report.name, TITLE_BASELINE, TITLE_SIZE);
  drawCentered(
    page,
    font,
    `Date: ${pastEventDateLabel(report.start)}`,
    DATE_BASELINE,
    SUBTITLE_SIZE
  );
  drawText(page, font, 'Transactions:', MARGIN_X, TRANSACTIONS_BASELINE, SUBTITLE_SIZE);
  return { page, y: FIRST_SHOPPER_BASELINE };
};

const drawItemRow = (
  page: PDFPage,
  font: PDFFont,
  items: PastEventShopper['items'],
  start: number,
  y: number
) => {
  const row = items.slice(start, start + COLUMN_X.length);
  for (let column = 0; column < row.length; column += 1) {
    const item = row[column];
    drawText(page, font, `${item.name}: ${item.quantity}`, COLUMN_X[column], y, BODY_SIZE);
  }
};

const drawDivider = (page: PDFPage, y: number) => {
  page.drawLine({
    start: { x: MARGIN_X, y },
    end: { x: LINE_RIGHT, y },
    thickness: 1,
    color: rgb(0, 0, 0),
  });
};

const drawShopper = (
  pdf: PDFDocument,
  font: PDFFont,
  cursor: Cursor,
  shopper: PastEventShopper,
  withDivider: boolean
): Cursor => {
  const items = shopper.items ?? [];
  let current = cursor;
  if (blockBottom(current.y, items.length) < BOTTOM) {
    current = openContinuationPage(pdf);
  }

  const fits = blockBottom(current.y, items.length) >= BOTTOM;
  const rowLimit = withDivider ? BOTTOM + DIVIDER_OFFSET : BOTTOM;
  const lines = shopperLines(shopper);
  for (let index = 0; index < lines.length; index += 1) {
    drawText(current.page, font, lines[index], MARGIN_X, current.y - index * META_LINE, BODY_SIZE);
  }

  let itemY = lastMetaBaseline(current.y) - HEADER_TO_ITEMS;
  let lastBaseline = lastMetaBaseline(current.y);

  for (let index = 0; index < items.length; index += COLUMN_X.length) {
    if (!fits && itemY < rowLimit) {
      current = openContinuationPage(pdf);
      itemY = current.y;
    }

    drawItemRow(current.page, font, items, index, itemY);
    lastBaseline = itemY;
    itemY -= ITEM_LINE;
  }

  if (withDivider) {
    drawDivider(current.page, lastBaseline - DIVIDER_OFFSET);
  }

  return { page: current.page, y: lastBaseline - SHOPPER_GAP };
};

export const buildPastEventPdf = async (report: PastEventTransactions): Promise<Blob> => {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  let cursor = openFirstPage(pdf, font, report);
  const shoppers = shoppersByCompletion(report.shoppers ?? []);

  shoppers.forEach((shopper, index) => {
    cursor = drawShopper(pdf, font, cursor, shopper, index < shoppers.length - 1);
  });

  const bytes = await pdf.save();
  const copy = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
  return new Blob([copy], { type: 'application/pdf' });
};
