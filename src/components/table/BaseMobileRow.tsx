import { TableRow, TableCell, Button } from '@mui/material'
import { Column, ModifyType, Row } from 'src/@types/table'
import appIcons from 'src/appIcons'
import Iconify from '../Iconify'
import { ModifyItemTableCell } from './ModifyItemTableCell'
import { FC } from 'react'

interface BaseMobileRowProps {
  columns: Column[];
  row: Row;
  rowIdx: number;
  isEditable: boolean;
  onModify?: (modifyType: ModifyType, row: any) => void;
  deleteOnly: boolean;
  rowLength: number;
}
const BaseMobileRow: FC<BaseMobileRowProps> = (props) => {
  return (
    <>
    {props.columns.map((column, columnIdx) => (
      <TableRow
        key={column.key}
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
        }}>{props.row[column.key]}</TableCell>
      </TableRow>
    ))}
    {props.isEditable && props.onModify && !props.deleteOnly && (
      <TableRow
        sx={{
          borderBottom: 'thin solid rgba(0, 0, 0, 0.12)',
        }}
      >
        <TableCell component="th" scope="row" />
        <TableCell align="right">
          <ModifyItemTableCell index={props.rowIdx} onModify={props.onModify} row={props.row} />
        </TableCell>
      </TableRow>
    )}
    {props.onModify && props.deleteOnly && (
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
  )
}

export default BaseMobileRow