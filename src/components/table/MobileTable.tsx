import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TablePagination,
  TableRow,
  Skeleton,
  Typography,
  Grid,
} from '@mui/material';
import React, { useState } from 'react';
import { ModifyType, Row, TableProps } from 'src/@types/table';
import { ModifyItemTableCell } from './ModifyItemTableCell';
import NoDataImage from '../../assets/nodata-found.png';

export const MobileTable: React.FC<TableProps> = (props) => {
  const {
    rows,
    columns,
    isLoading,
    isEditable = false,
    onModify,
    openMenu,
    setOpenMenuActions,
  } = props;

  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [page, setPage] = useState(0);

  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  return (
    <>
      <TableContainer>
        {isLoading ? (
          <Skeleton
            animation="pulse"
            variant="rectangular"
            height={450}
            sx={{ borderRadius: '6px' }}
          />
        ) : (
          <Table aria-label="simple table">
            {rows.length > 0 ? (
              <TableBody>
                {rows
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((row: Row, rowIdx) => {
                    return (
                      <>
                        {columns.map((column, columnIdx) => (
                          <TableRow
                            key={column.key}
                            sx={{
                              borderBottom:
                                columnIdx === columns.length - 1 &&
                                rowIdx !== rows.length - 1 &&
                                !isEditable
                                  ? 'thin solid rgba(0, 0, 0, 0.12)'
                                  : '',
                            }}
                          >
                            <TableCell component="th" scope="row">
                              <b>{column.name}</b>
                            </TableCell>
                            <TableCell align="right">{row[column.key]}</TableCell>
                          </TableRow>
                        ))}
                        {isEditable && onModify && (
                          <TableRow
                            sx={{
                              borderBottom: 'thin solid rgba(0, 0, 0, 0.12)',
                            }}
                          >
                            <TableCell component="th" scope="row"></TableCell>
                            <ModifyItemTableCell
                              index={rowIdx}
                              onModify={onModify}
                              openMenu={openMenu}
                              setOpenMenuActions={setOpenMenuActions}
                              row={row}
                            />
                          </TableRow>
                        )}
                      </>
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
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        sx={{ width: '100%' }}
      />
    </>
  );
};
