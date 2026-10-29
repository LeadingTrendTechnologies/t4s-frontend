import { format } from 'date-fns';
import ExcelJS from 'exceljs';
import type { ItemReport } from 'src/api/inventory';

const REPORT_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

const MAX_SHEET_NAME_LENGTH = 31;

const monthYearDate = (value: string) => {
  const [month, year] = value.split('/').map(Number);
  return new Date(year, month - 1, 1);
};

const reportSheetName = (startDate: string, endDate: string) => {
  const start = monthYearDate(startDate);
  const end = monthYearDate(endDate);
  const sameYear = start.getFullYear() === end.getFullYear();
  const monthFormat = 'MMMM';
  const name = sameYear
    ? `${format(start, monthFormat)}  - ${format(end, monthFormat)} ${format(end, 'yyyy')}`
    : `${format(start, `${monthFormat} yyyy`)}  - ${format(end, `${monthFormat} yyyy`)}`;

  if (name.length <= MAX_SHEET_NAME_LENGTH) {
    return name;
  }

  const shortMonth = 'MMM';
  const shortName = sameYear
    ? `${format(start, shortMonth)}  - ${format(end, shortMonth)} ${format(end, 'yyyy')}`
    : `${format(start, `${shortMonth} yyyy`)}  - ${format(end, `${shortMonth} yyyy`)}`;
  return shortName.slice(0, MAX_SHEET_NAME_LENGTH);
};

const setHeader = (sheet: ExcelJS.Worksheet, address: string, label: string) => {
  const cell = sheet.getCell(address);
  cell.value = label;
  cell.font = { bold: true };
};

export const buildItemReportWorkbook = async (report: ItemReport): Promise<Blob> => {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet(reportSheetName(report.startDate, report.endDate));

  sheet.getColumn(1).width = 28;
  sheet.getColumn(6).width = 30;
  sheet.getColumn(7).width = 20;
  sheet.getColumn(9).width = 21;

  setHeader(sheet, 'A1', 'Item Name');
  setHeader(sheet, 'B1', 'Amount');
  setHeader(sheet, 'D1', 'Total cost');
  setHeader(sheet, 'F1', 'Schools');
  setHeader(sheet, 'G1', '# Teachers per school');
  setHeader(sheet, 'I1', '# of Students Impacted');

  report.items.forEach((item, index) => {
    const row = index + 2;
    sheet.getCell(row, 1).value = item.name;
    sheet.getCell(row, 2).value = item.amount;
  });

  report.schools.forEach((school, index) => {
    const row = index + 2;
    sheet.getCell(row, 6).value = school.name;
    sheet.getCell(row, 7).value = school.teachers;
  });

  sheet.getCell(2, 4).value = report.totalCost;
  sheet.getCell(2, 9).value = report.studentsImpacted;

  const buffer = await workbook.xlsx.writeBuffer();
  return new Blob([buffer], { type: REPORT_MIME });
};
