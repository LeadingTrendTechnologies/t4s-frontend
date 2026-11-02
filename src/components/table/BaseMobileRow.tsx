import { TableRow, TableCell, Button } from '@mui/material'
import { Column, ModifyType, Row } from 'src/@types/table'
import appIcons from 'src/appIcons'
import Iconify from '../Iconify'
import { ModifyItemTableCell } from './ModifyItemTableCell'

interface BaseMobileRowProps<T extends Row = Row> {
  columns: Column<T>[];
  row: T;
  rowIdx: number;
  isEditable: boolean;
  onModify?: (modifyType: ModifyType, row: T) => void;
  deleteOnly: boolean;
  canEdit?: boolean;
  canDelete?: boolean;
  rowLength: number;
}
function BaseMobileRow<T extends Row = Row>(props: BaseMobileRowProps<T>) {
  const canEdit = props.canEdit !== false;
  const canDelete = props.canDelete !== false;

  return (
    <>
    {props.columns.map((column, columnIdx) => (
      <TableRow
        key={column.key ?? columnIdx}
        sx={{
          borderBottom:
            columnIdx === props.columns.length - 1 &&
            props.rowIdx !== props.rowLength - 1 &&
            !props.isEditable
              ? 'thin solid rgba(0, 0, 0, 0.12)'
              : '',
        }}
      >
        <TableCell component="th" scope="row">
          <b>{column.name}</b>
        </TableCell>
        <TableCell align="right" sx={{
          paddingLeft: '0px !important',
        }}>{column.value ? column.value(props.row) : column.key ? props.row[column.key] : ''}</TableCell>
      </TableRow>
    ))}
    {props.isEditable && props.onModify && !props.deleteOnly && (canEdit || canDelete) && (
      <TableRow
        sx={{
          borderBottom: 'thin solid rgba(0, 0, 0, 0.12)',
        }}
      >
        <TableCell component="th" scope="row" />
        <TableCell align="right">
          <ModifyItemTableCell
            index={props.rowIdx}
            onModify={props.onModify}
            row={props.row}
            canEdit={canEdit}
            canDelete={canDelete}
          />
        </TableCell>
      </TableRow>
    )}
    {props.onModify && props.deleteOnly && canDelete && (
      <TableRow
        sx={{
          borderBottom: 'thin solid rgba(0, 0, 0, 0.12)',
        }}
      >
        <TableCell align="right" colSpan={2}>
          <Button
            sx={{ color: 'error.main' }}
            onClick={() => props?.onModify?.(ModifyType.Delete, props.row)}
          >
            <Iconify icon={appIcons.trash} height={27} width={27} />
          </Button>
        </TableCell>
      </TableRow>
    )}
  </>
  );
}

export default BaseMobileRow