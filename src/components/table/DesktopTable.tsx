import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TablePagination,
  TableRow,
  Skeleton,
  Grid,
  MenuItem,
  Typography,
} from '@mui/material';
import React, { useState } from 'react';
import { ModifyType, ResponsiveTableProps, Row, TableProps } from 'src/@types/table';
import useTable, { getComparator } from 'src/hooks/useTable';
import Iconify from '../Iconify';
import { ModifyItemTableCell } from './ModifyItemTableCell';
import TableHeadCustom from './TableHeadCustom';
import TableMoreMenu from './TableMoreMenu';
import NoDataImage from '../../assets/nodata-found.png';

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

export const DesktopTable: React.FC<TableProps> = (props) => {
  const {
    isLoading,
    isEditable = false,
    onModify,
    defaultOrderBy = '',
    rows,
    openMenu,
    setOpenMenuActions,
  } = props;
  const { page, order, orderBy, rowsPerPage, selected, onSort, onChangePage, onChangeRowsPerPage } =
    useTable({
      defaultOrderBy,
    });

  const [filterName] = useState('');

  const dataFiltered = applySortFilter({
    tableData: rows,
    comparator: getComparator(order, orderBy),
    filterName,
  });

  return (
    <>
      <TableContainer sx={{ width: '100%' }}>
        {isLoading ? (
          <Grid sx={{ px: 2 }}>
            <Skeleton
              animation="pulse"
              variant="rectangular"
              height={450}
              sx={{ borderRadius: '6px' }}
            />
          </Grid>
        ) : (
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
                  .map((row: Row, idx) => {
                    return (
                      <TableRow key={idx}>
                        {props.columns.map((column) => (
                          <TableCell key={column.key}>{row[column.key]}</TableCell>
                        ))}
                        {isEditable && onModify && (
                          <ModifyItemTableCell
                            index={idx}
                            onModify={onModify}
                            openMenu={openMenu}
                            setOpenMenuActions={setOpenMenuActions}
                            row={row}
                          />
                        )}
                      </TableRow>
                    );
                  })}
              </TableBody>
            ) : (
              <TableBody>
                <TableRow>
                  <TableCell colSpan={7}>
                    <Grid container justifyContent="center">
                      <img src={NoDataImage} />
                    </Grid>
                  </TableCell>
                </TableRow>
              </TableBody>
            )}
          </Table>
        )}
      </TableContainer>
      <TablePagination
        rowsPerPageOptions={[5, 10, 25]}
        component="div"
        count={rows.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={onChangePage}
        onRowsPerPageChange={onChangeRowsPerPage}
      />
    </>
  );
};
