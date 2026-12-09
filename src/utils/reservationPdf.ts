import { PDFDocument, PDFFont, PDFPage, rgb, StandardFonts } from 'pdf-lib';
import type { EventReservation } from 'src/@types/calendar';
import { compareTimeSlots } from 'src/utils/timeSlot';

const PAGE_WIDTH = 612;
const PAGE_HEIGHT = 792;
const MARGIN_LEFT = 20;
const MARGIN_BOTTOM = 36;
const CONTINUATION_TABLE_TOP = 40;
const FIRST_PAGE_TABLE_TOP = 72;
const TITLE_BASELINE_FROM_TOP = 44;
const ROW_HEIGHT = 15;
const TITLE_SIZE = 20;
const CELL_FONT_SIZE = 10;
const CELL_PADDING_X = 5;

const COLUMNS: { header: string; width: number; kind: 'text' | 'checkbox' }[] = [
  { header: 'Time', width: 55, kind: 'text' },
  { header: 'Name', width: 130, kind: 'text' },
  { header: 'School', width: 145, kind: 'text' },
  { header: 'Code', width: 40, kind: 'text' },
  { header: 'Checked In', width: 72, kind: 'checkbox' },
];

const reservationName = (reservation: EventReservation) =>
  `${reservation.firstName} ${reservation.lastName}`.trim();

const reservationCells = (reservation: EventReservation) => [
  reservation.timeSlot.trim(),
  reservationName(reservation),
  reservation.school.trim(),
  reservation.shopperId.trim(),
];

type RowCursor = {
  page: PDFPage;
  yFromTop: number;
};

const drawRow = (page: PDFPage, font: PDFFont, yFromTop: number, cells: string[], isHeader: boolean) => {
  let cellX = MARGIN_LEFT;

  COLUMNS.forEach((column, index) => {
    const cellBottom = PAGE_HEIGHT - yFromTop - ROW_HEIGHT;
    page.drawRectangle({
      x: cellX,
      y: cellBottom,
      width: column.width,
      height: ROW_HEIGHT,
      color: rgb(1, 1, 1),
      borderColor: rgb(0, 0, 0),
      borderWidth: 0.5,
    });

    if (column.kind !== 'checkbox' || isHeader) {
      page.drawText(cells[index], {
        x: cellX + CELL_PADDING_X,
        y: cellBottom + 4,
        size: CELL_FONT_SIZE,
        font,
        color: rgb(0, 0, 0),
      });
    }

    cellX += column.width;
  });
};

const startPage = (
  pdf: PDFDocument,
  font: PDFFont,
  headerFont: PDFFont,
  title: string | null
): RowCursor => {
  const page = pdf.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  const yFromTop = title ? FIRST_PAGE_TABLE_TOP : CONTINUATION_TABLE_TOP;

  if (title) {
    const titleWidth = font.widthOfTextAtSize(title, TITLE_SIZE);
    page.drawText(title, {
      x: (PAGE_WIDTH - titleWidth) / 2,
      y: PAGE_HEIGHT - TITLE_BASELINE_FROM_TOP,
      size: TITLE_SIZE,
      font,
      color: rgb(0, 0, 0),
    });
  }

  drawRow(
    page,
    headerFont,
    yFromTop,
    COLUMNS.map((column) => column.header),
    true
  );

  return { page, yFromTop: yFromTop + ROW_HEIGHT };
};

const rowFits = (yFromTop: number) => yFromTop + ROW_HEIGHT <= PAGE_HEIGHT - MARGIN_BOTTOM;

export const buildReservationPdf = async (
  eventDate: Date,
  reservations: EventReservation[]
): Promise<Blob> => {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const headerFont = await pdf.embedFont(StandardFonts.HelveticaBold);
  const title = `${eventDate.toDateString()} Reservations`;
  const sortedReservations = [...reservations].sort((left, right) =>
    compareTimeSlots(left.timeSlot, right.timeSlot)
  );

  let cursor = startPage(pdf, font, headerFont, title);

  sortedReservations.forEach((reservation) => {
    if (!rowFits(cursor.yFromTop)) {
      cursor = startPage(pdf, font, headerFont, null);
    }
    drawRow(cursor.page, font, cursor.yFromTop, reservationCells(reservation), false);
    cursor.yFromTop += ROW_HEIGHT;
  });

  const bytes = await pdf.save();
  const copy = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
  return new Blob([copy], { type: 'application/pdf' });
};
