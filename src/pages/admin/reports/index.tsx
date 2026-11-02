import { useState } from 'react';
import {
  Alert,
  Box,
  Card,
  CardHeader,
  CircularProgress,
  Container,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import { format, subMonths } from 'date-fns';
import { generateItemReport, ItemReport } from 'src/api/inventory';
import HeaderBreadcrumbs from 'src/components/HeaderBreadcrumbs';
import Page from 'src/components/Page';
import { QueryKey, useGetData } from 'src/hooks/useQueryHook';
import useSettings from 'src/hooks/useSettings';
import { PATH_DASHBOARD } from 'src/routes/paths';
import { getApiErrorMessage } from 'src/utils/axios';

type ReportRange = 'current' | 'three' | 'six' | 'year';

const RANGES: { value: ReportRange; label: string; monthsBack?: number }[] = [
  { value: 'current', label: 'Current month', monthsBack: 0 },
  { value: 'three', label: 'Last 3 months', monthsBack: 2 },
  { value: 'six', label: 'Last 6 months', monthsBack: 5 },
  { value: 'year', label: 'Current Year' },
];

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

const toReportDate = (date: Date) => {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${month}/${date.getFullYear()}`;
};

const rangeDates = (monthsBack: number | undefined, now = new Date()) => {
  const end = new Date(now.getFullYear(), now.getMonth(), 1);
  const start =
    monthsBack === undefined ? new Date(end.getFullYear(), 0, 1) : subMonths(end, monthsBack);
  return { startDate: toReportDate(start), endDate: toReportDate(end) };
};

const formatMonth = (value: string) => {
  const [month, year] = value.split('/').map(Number);
  return format(new Date(year, month - 1, 1), 'MMMM yyyy');
};

const formatRange = (startDate: string, endDate: string) =>
  startDate === endDate
    ? formatMonth(startDate)
    : `${formatMonth(startDate)} – ${formatMonth(endDate)}`;

interface SummaryCardProps {
  label: string;
  value: string;
}

function SummaryCard({ label, value }: SummaryCardProps) {
  return (
    <Card sx={{ p: 3, height: '100%' }}>
      <Typography variant="overline" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="h5">{value}</Typography>
    </Card>
  );
}

interface ReportTableProps {
  title: string;
  columns: string[];
  rows: string[][];
  emptyLabel: string;
}

function ReportTable({ title, columns, rows, emptyLabel }: ReportTableProps) {
  return (
    <Card>
      <CardHeader title={title} />
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              {columns.map((column) => (
                <TableCell key={column}>{column}</TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columns.length}>
                  <Typography variant="body2" color="text.secondary">
                    {emptyLabel}
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row, index) => (
                <TableRow key={`${row[0]}-${index}`}>
                  {row.map((cell, cellIndex) => (
                    <TableCell key={columns[cellIndex]}>{cell}</TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Card>
  );
}

function ReportContent({ report }: { report: ItemReport }) {
  return (
    <Grid container spacing={3}>
      <Grid item xs={12} md={4}>
        <SummaryCard label="Date range" value={formatRange(report.startDate, report.endDate)} />
      </Grid>
      <Grid item xs={12} md={4}>
        <SummaryCard label="Total cost" value={currency.format(report.totalCost)} />
      </Grid>
      <Grid item xs={12} md={4}>
        <SummaryCard
          label="Students impacted"
          value={report.studentsImpacted.toLocaleString('en-US')}
        />
      </Grid>
      <Grid item xs={12} md={6}>
        <ReportTable
          title="Items"
          columns={['Item name', 'Amount']}
          rows={report.items.map((item) => [item.name, item.amount.toLocaleString('en-US')])}
          emptyLabel="No items for this range"
        />
      </Grid>
      <Grid item xs={12} md={6}>
        <ReportTable
          title="Schools"
          columns={['School', 'Teachers']}
          rows={report.schools.map((school) => [
            school.name,
            school.teachers.toLocaleString('en-US'),
          ])}
          emptyLabel="No schools for this range"
        />
      </Grid>
    </Grid>
  );
}

export default function Reports() {
  const { themeStretch } = useSettings();
  const [range, setRange] = useState<ReportRange>('current');
  const selected = RANGES.find((item) => item.value === range) ?? RANGES[0];
  const { startDate, endDate } = rangeDates(selected.monthsBack);
  const { data, isLoading, isError, error } = useGetData<ItemReport>(
    [QueryKey.itemReport, startDate, endDate],
    () => generateItemReport(startDate, endDate)
  );

  return (
    <Page title="Reports">
      <Container maxWidth={themeStretch ? false : 'lg'}>
        <HeaderBreadcrumbs
          heading="Reports"
          links={[{ name: 'Dashboard', href: PATH_DASHBOARD.root }, { name: 'Reports' }]}
        />

        <ToggleButtonGroup
          exclusive
          value={range}
          onChange={(_event, value: ReportRange | null) => {
            if (value) {
              setRange(value);
            }
          }}
          sx={{ mb: 3, flexWrap: 'wrap' }}
        >
          {RANGES.map((item) => (
            <ToggleButton key={item.value} value={item.value}>
              {item.label}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>

        {isLoading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress />
          </Box>
        )}

        {isError && <Alert severity="error">{getApiErrorMessage(error)}</Alert>}

        {data && !isLoading && !isError && <ReportContent report={data} />}
      </Container>
    </Page>
  );
}
