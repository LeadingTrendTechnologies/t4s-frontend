import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TablePagination,
  TableRow,
} from '@mui/material';
import React, { useState } from 'react';
import useTable, { emptyRows, getComparator } from 'src/hooks/useTable';
import { ResponsiveTableProps, Row } from './ResponsiveTable';
import TableEmptyRows from './TableEmptyRows';
import TableHeadCustom from './TableHeadCustom';

function applySortFilter({
  tableData,
  comparator,
  filterName,
}: {
  tableData: Row[];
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

export const DesktopTable: React.FC<ResponsiveTableProps> = (props) => {
  const {
    dense,
    page,
    order,
    orderBy,
    rowsPerPage,
    setPage,
    //
    selected,
    setSelected,
    onSelectRow,
    onSelectAllRows,
    //
    onSort,
    onChangeDense,
    onChangePage,
    onChangeRowsPerPage,
  } = useTable({
    defaultOrderBy: 'name',
  });

  const [filterName, setFilterName] = useState('');

  const dataFiltered = applySortFilter({
    tableData: props.rows,
    comparator: getComparator(order, orderBy),
    filterName,
  });

  return (
    <>
      <TableContainer>
        <Table>
          <TableHeadCustom
            order={order}
            orderBy={orderBy}
            headLabel={props.columns}
            rowCount={props.rows.length}
            numSelected={selected.length}
            onSort={onSort}
          />
          <TableBody>
            {dataFiltered
              .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
              .map((row, idx) => {
                return (
                  <TableRow key={idx}>
                    {props.columns.map((column) => (
                      <TableCell key={column.key}>{row[column.key]}</TableCell>
                    ))}
                  </TableRow>
                );
              })}
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination
        rowsPerPageOptions={[5, 10, 25]}
        component="div"
        count={props.rows.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={onChangePage}
        onRowsPerPageChange={onChangeRowsPerPage}
      />
    </>
  );
};
