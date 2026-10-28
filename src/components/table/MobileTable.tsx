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
import RenderComponent from '../RenderComponent';
import TableContentsLoadingScreen from '../loadingScreens/TableContentsLoadingScreen';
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
                    .map((row, rowIdx) =>
                      !!CustomMobileRow ? (
                        <CustomMobileRow row={row} />
                      ) : (
                        <BaseMobileRow
                          columns={columns}
                          row={row}
                          rowIdx={rowIdx}
                          isEditable={isEditable}
                          deleteOnly={deleteOnly}
                          canDelete={canDelete}
                          rowLength={rows.length}
                          onModify={onModify}
                          key={`row-${rowIdx}`}
                        />
                      )
                    )}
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
    </>
  );
}
