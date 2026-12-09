import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TablePagination,
  TableRow,
  Grid,
} from '@mui/material';
import { Row, TableProps } from 'src/@types/table';
import NoDataImage from '../../assets/nodata-found.png';
import RenderComponent, { Status } from '../RenderComponent';
import { MobileTableLoadingSkeleton, TablePaginationSkeleton } from './TableLoadingSkeleton';
import BaseMobileRow from './BaseMobileRow';
import { useTranslation } from 'react-i18next';
import useTable from 'src/hooks/useTable';

export function MobileTable<T extends Row = Row>(props: TableProps<T>) {
  const {
    rows,
    columns,
    status,
    isEditable = false,
    onModify,
    deleteOnly = false,
    canDelete = true,
    rowActions,
    CustomMobileRow,
  } = props;
  const { t } = useTranslation(['common']);
  const { page, rowsPerPage, onChangePage, onChangeRowsPerPage } = useTable({
    rowCount: rows.length,
  });

  return (
    <>
      <TableContainer>
        <RenderComponent status={status}>
          <RenderComponent.Content>
            <Table
              aria-label="simple table"
              sx={{
                overflowX: 'hidden',
              }}
            >
              {rows.length > 0 ? (
                <TableBody>
                  {rows
                    .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                    .map((row, rowIdx) => {
                      const actions = rowActions?.(row);
                      const canEditRow = actions ? !!actions.canEdit : true;
                      const canDeleteRow = actions ? !!actions.canDelete : canDelete;

                      return !!CustomMobileRow ? (
                        <CustomMobileRow key={`row-${rowIdx}`} row={row} />
                      ) : (
                        <BaseMobileRow
                          columns={columns}
                          row={row}
                          rowIdx={rowIdx}
                          isEditable={isEditable}
                          deleteOnly={deleteOnly}
                          canEdit={canEditRow}
                          canDelete={canDeleteRow}
                          rowLength={rows.length}
                          onModify={onModify}
                          key={`row-${rowIdx}`}
                        />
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
            <MobileTableLoadingSkeleton />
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
        sx={{ width: '100%' }}
      />
      )}
    </>
  );
}
