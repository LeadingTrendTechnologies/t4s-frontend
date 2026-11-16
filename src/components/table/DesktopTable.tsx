import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TablePagination,
  TableRow,
  Grid,
  Button,
  Tooltip,
} from '@mui/material';
import { useMemo, useState } from 'react';
import { ModifyType, Row, TableProps } from 'src/@types/table';
import useTable, { getComparator } from 'src/hooks/useTable';
import { ModifyItemTableCell } from './ModifyItemTableCell';
import TableHeadCustom from './TableHeadCustom';
import NoDataImage from '../../assets/nodata-found.png';
import Iconify from '../Iconify';
import appIcons from 'src/appIcons';
import RenderComponent, { Status } from '../RenderComponent';
import { DesktopTableLoadingSkeleton, TablePaginationSkeleton } from './TableLoadingSkeleton';
import { useTranslation } from 'react-i18next';

function applySortFilter<T extends Row>({
  tableData,
  comparator,
  filterName,
}: {
  tableData: T[];
  comparator: (a: any, b: any) => number;
  filterName: string;
}) {
  const stabilizedThis = tableData.map((el, index) => [el, index] as const);

  stabilizedThis.sort((a, b) => {
    const order = comparator(a[0], b[0]);
    if (order !== 0) return order;
    return a[1] - b[1];
  });

  tableData = stabilizedThis.map((el) => el[0]);

  if (filterName) {
    tableData = tableData.filter(
      (item: Record<string, any>) =>
        item.name.toLowerCase().indexOf(filterName.toLowerCase()) !== -1
    );
  }

  return tableData;
}

const rowKey = (row: Row, index: number) => {
  const candidate = row._id ?? row.id ?? row.shopperId ?? row.username;
  return typeof candidate === 'string' || typeof candidate === 'number'
    ? `id:${candidate}`
    : `row-${index}`;
};

export function DesktopTable<T extends Row = Row>(props: TableProps<T>) {
  const {
    status,
    isEditable = false,
    onModify,
    defaultOrderBy = '',
    rows,
    defaultOrder = 'asc',
    deleteOnly = false,
    canDelete = true,
    rowActions,
  } = props;
  const { t } = useTranslation(['common']);
  const { page, order, orderBy, rowsPerPage, selected, onSort, onChangePage, onChangeRowsPerPage } =
    useTable({
      defaultOrderBy,
      defaultOrder,
      rowCount: rows.length,
    });

  const [filterName] = useState('');

  const dataFiltered = useMemo(
    () =>
      applySortFilter({
        tableData: rows,
        comparator: getComparator(order, orderBy),
        filterName,
      }),
    [rows, order, orderBy, filterName]
  );

  return (
    <>
      <TableContainer sx={{ width: '100%' }}>
        <RenderComponent status={status}>
          <RenderComponent.Content>
            <Table>
              <TableHeadCustom
                order={order}
                orderBy={orderBy}
                headLabel={props.columns}
                rowCount={rows.length}
                numSelected={selected.length}
                onSort={onSort}
              />
              {rows.length > 0 ? (
                <TableBody>
                  {dataFiltered
                    .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                    .map((row, idx) => {
                      const actions = rowActions?.(row);
                      const canEditRow = actions ? !!actions.canEdit : true;
                      const canDeleteRow = actions ? !!actions.canDelete : canDelete;

                      return (
                      <TableRow key={rowKey(row, idx)}>
                        {props.columns.map((column, columnIdx) => (
                          <TableCell key={column.key ?? columnIdx}>
                            {column.value
                              ? column.value(row)
                              : column.key
                                ? row[column.key]
                                : ''}
                          </TableCell>
                        ))}
                        {isEditable && onModify && !deleteOnly && (
                          <TableCell align="right">
                            {(canEditRow || canDeleteRow) && (
                              <ModifyItemTableCell
                                index={idx}
                                onModify={onModify}
                                row={row}
                                canEdit={canEditRow}
                                canDelete={canDeleteRow}
                              />
                            )}
                          </TableCell>
                        )}
                        {onModify && deleteOnly && canDeleteRow && (
                          <TableCell>
                            <Tooltip title="Delete">
                              <Button
                                sx={{ color: 'error.main' }}
                                onClick={() => onModify(ModifyType.Delete, row)}
                              >
                                <Iconify icon={appIcons.trash} height={25} width={25} />
                              </Button>
                            </Tooltip>
                          </TableCell>
                        )}
                      </TableRow>
                      );
                    })}
                </TableBody>
              ) : (
                <TableBody>
                  <TableRow>
                    <TableCell colSpan={7}>
                      <Grid container sx={{
                        justifyContent: "center"
                      }}>
                        <img alt="No data" src={NoDataImage} />
                      </Grid>
                    </TableCell>
                  </TableRow>
                </TableBody>
              )}
            </Table>
          </RenderComponent.Content>
          <RenderComponent.Loading>
            <DesktopTableLoadingSkeleton
              columns={props.columns}
              order={order}
              orderBy={orderBy}
              onSort={onSort}
            />
          </RenderComponent.Loading>
        </RenderComponent>
      </TableContainer>
      {status === Status.loading ? (
        <TablePaginationSkeleton />
      ) : (
      <TablePagination
        rowsPerPageOptions={[10, 30, { value: rows.length, label: t('common:table.all') }]}
        labelRowsPerPage={t('common:table.rowsPerPage')}
        component="div"
        count={rows.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={onChangePage}
        onRowsPerPageChange={onChangeRowsPerPage}
      />
      )}
    </>
  );
}
