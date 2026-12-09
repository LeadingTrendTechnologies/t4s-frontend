import { ReactNode, useState } from 'react';
import {
  Alert,
  Box,
  Card,
  CardHeader,
  CircularProgress,
  Container,
  Grid,
  InputAdornment,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import { Icon } from '@iconify/react';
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
      <Typography variant="overline" sx={{
        color: "text.secondary"
      }}>
        {label}
      </Typography>
      <Typography variant="h5">{value}</Typography>
    </Card>
  );
}

interface ReportColumn {
  label: string;
  align?: 'left' | 'right';
  narrow?: boolean;
}

interface ReportTableProps {
  title: string;
  columns: ReportColumn[];
  rows: string[][];
  emptyLabel: string;
  toolbar?: ReactNode;
}

const headerCellSx = (column: ReportColumn) => ({
  whiteSpace: 'nowrap',
  ...(column.narrow ? { width: '1%' } : {}),
  px: 1.5,
  py: 1.25,
  borderRadius: 0,
  boxShadow: 'none',
  '&:first-of-type': {
    pl: 2,
    borderRadius: 0,
    boxShadow: 'none',
  },
  '&:last-of-type': {
    pr: 2,
    borderRadius: 0,
    boxShadow: 'none',
  },
});

function ItemSearch({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <Box sx={{ px: 3, pb: 2 }}>
      <TextField
        fullWidth
        label="Search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        slotProps={{
          input: {
            endAdornment: (
              <InputAdornment position="end">
                {value && (
                  <Icon
                    icon="bi:x-lg"
                    width={20}
                    style={{ marginRight: '0.5rem' }}
                    onClick={() => onChange('')}
                  />
                )}
                <Icon icon="ant-design:search-outlined" width={25} />
              </InputAdornment>
            ),
          }
        }}
      />
    </Box>
  );
}

function ReportTable({ title, columns, rows, emptyLabel, toolbar }: ReportTableProps) {
  return (
    <Card>
      <CardHeader title={title} />
      {toolbar}
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              {columns.map((column) => (
                <TableCell key={column.label} align={column.align} sx={headerCellSx(column)}>
                  {column.label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columns.length}>
                  <Typography variant="body2" sx={{
                    color: "text.secondary"
                  }}>
                    {emptyLabel}
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row, index) => (
                <TableRow key={`${row[0]}-${index}`}>
                  {row.map((cell, cellIndex) => (
                    <TableCell
                      key={columns[cellIndex].label}
                      align={columns[cellIndex].align}
                      sx={
                        columns[cellIndex].narrow ? { whiteSpace: 'nowrap', width: '1%' } : undefined
                      }
                    >
                      {cell}
                    </TableCell>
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
  const [itemSearch, setItemSearch] = useState('');
  const query = itemSearch.trim().toLowerCase();
  const items = report.items
    .map((item, index) => ({ ...item, position: index + 1 }))
    .filter((item) => !query || item.name.toLowerCase().includes(query));
  const itemsEmptyLabel =
    report.items.length === 0 ? 'No items for this range' : 'No items match your search';

  return (
    <Grid container spacing={3}>
      <Grid size={{ xs: 12, md: 4 }}>
        <SummaryCard label="Date range" value={formatRange(report.startDate, report.endDate)} />
      </Grid>
      <Grid size={{ xs: 12, md: 4 }}>
        <SummaryCard label="Total cost" value={currency.format(report.totalCost)} />
      </Grid>
      <Grid size={{ xs: 12, md: 4 }}>
        <SummaryCard
          label="Students impacted"
          value={report.studentsImpacted.toLocaleString('en-US')}
        />
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <ReportTable
          title="Items"
          columns={[
            { label: '#', narrow: true },
            { label: 'Name' },
            { label: 'Amount', align: 'right', narrow: true },
          ]}
          rows={items.map((item) => [
            String(item.position),
            item.name,
            item.amount.toLocaleString('en-US'),
          ])}
          emptyLabel={itemsEmptyLabel}
          toolbar={
            report.items.length > 0 ? (
              <ItemSearch value={itemSearch} onChange={setItemSearch} />
            ) : undefined
          }
        />
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <ReportTable
          title="Schools"
          columns={[
            { label: 'Name' },
            { label: 'Teachers', align: 'right', narrow: true },
          ]}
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
