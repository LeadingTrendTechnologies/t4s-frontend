import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TablePagination,
  TableRow,
  Skeleton,
  Grid,
  Button,
} from '@mui/material';
import React, { useState } from 'react';
import { ModifyType, Row, TableProps } from 'src/@types/table';
import { ModifyItemTableCell } from './ModifyItemTableCell';
import NoDataImage from '../../assets/nodata-found.png';
import Iconify from '../Iconify';
import appIcons from 'src/appIcons';
import RenderComponent from '../RenderComponent';
import TableContentsLoadingScreen from '../loadingScreens/TableContentsLoadingScreen';

export const MobileTable: React.FC<TableProps> = (props) => {
  const { rows, columns, status, isEditable = false, onModify, deleteOnly = false } = props;

  const [rowsPerPage, setRowsPerPage] = useState(10);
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
        <RenderComponent status={status}>
          <RenderComponent.Content>
            <Table aria-label="simple table">
              {rows.length > 0 ? (
                <TableBody>
                  {rows
                    .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                    .map((row: Row, rowIdx) => (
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
                        {isEditable && onModify && !deleteOnly && (
                          <TableRow
                            sx={{
                              borderBottom: 'thin solid rgba(0, 0, 0, 0.12)',
                            }}
                          >
                            <TableCell component="th" scope="row" />
                            <ModifyItemTableCell index={rowIdx} onModify={onModify} row={row} />
                          </TableRow>
                        )}
                        {onModify && deleteOnly && (
                          <TableRow
                            sx={{
                              borderBottom: 'thin solid rgba(0, 0, 0, 0.12)',
                            }}
                          >
                            <TableCell align="right" colSpan={2}>
                              <Button
                                sx={{ color: 'error.main' }}
                                onClick={() => onModify(ModifyType.Delete, row)}
                              >
                                <Iconify icon={appIcons.trash} height={25} width={25} />
                              </Button>
                            </TableCell>
                          </TableRow>
                        )}
                      </>
                    ))}
                </TableBody>
              ) : (
                <TableBody>
                  <TableRow>
                    <TableCell colSpan={7}>
                      <Grid container justifyContent="center">
                        <img alt="No data" src={NoDataImage} />
                      </Grid>
                    </TableCell>
                  </TableRow>
                </TableBody>
              )}
            </Table>
          </RenderComponent.Content>
          <RenderComponent.Loading>
            <TableContentsLoadingScreen />
          </RenderComponent.Loading>
        </RenderComponent>
      </TableContainer>

      <TablePagination
        rowsPerPageOptions={[10, 30, { value: rows.length, label: 'All' }]}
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
