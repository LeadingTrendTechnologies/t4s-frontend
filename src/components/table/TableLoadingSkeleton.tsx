import { Skeleton, Stack, Table, TableBody, TableCell, TableRow } from '@mui/material';
import { Column, Row } from 'src/@types/table';
import TableHeadCustom from './TableHeadCustom';

export const TABLE_SKELETON_ROWS = 8;

export function DesktopTableLoadingSkeleton<T extends Row>({
  columns,
  order,
  orderBy,
  onSort,
}: {
  columns: Column<T>[];
  order?: 'asc' | 'desc';
  orderBy?: string;
  onSort?: (id: string) => void;
}) {
  return (
    <Table>
      <TableHeadCustom order={order} orderBy={orderBy} headLabel={columns} onSort={onSort} />
      <TableBody>
        {Array.from({ length: TABLE_SKELETON_ROWS }, (_, rowIndex) => (
          <TableRow key={rowIndex}>
            {columns.map((column, columnIndex) => (
              <TableCell key={column.key ?? columnIndex}>
                <Skeleton />
              </TableCell>
            ))}
            <TableCell>
              <Skeleton width={24} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export function MobileTableLoadingSkeleton() {
  return (
    <Stack spacing={2} sx={{ p: 2 }}>
      {Array.from({ length: TABLE_SKELETON_ROWS }, (_, index) => (
        <Skeleton key={index} variant="rectangular" height={72} sx={{ borderRadius: 1 }} />
      ))}
    </Stack>
  );
}

export function TablePaginationSkeleton() {
  return <Skeleton variant="rectangular" height={52} sx={{ mx: 2, my: 1, borderRadius: 1 }} />;
}
