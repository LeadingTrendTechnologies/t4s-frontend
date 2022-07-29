import { MenuItem, TableCell, Typography } from '@mui/material';
import React, { useState } from 'react';
import { EditProps, ModifyType, Row } from 'src/@types/table';
import Iconify from '../Iconify';
import TableMoreMenu from './TableMoreMenu';

interface ModifyItemTableCellProps {
  index: number;
  onModify?: (arg0: ModifyType, arg1: Row) => void;
  openMenu: HTMLElement | null;
  setOpenMenuActions: React.Dispatch<React.SetStateAction<HTMLElement | null>>;
  row: Row;
}

export const ModifyItemTableCell: React.FC<ModifyItemTableCellProps> = (props) => {
  const { index, onModify, openMenu, setOpenMenuActions, row } = props;

  const handleOpenMenu = (event: React.MouseEvent<HTMLElement>) => {
    setOpenMenuActions(event.currentTarget);
  };

  const handleCloseMenu = () => {
    setOpenMenuActions(null);
  };

  const onModifyItem = (modifyType: ModifyType) => {
    onModify && onModify(modifyType, row);
  };

  return (
    <TableCell align="right">
      <TableMoreMenu
        open={openMenu}
        onOpen={handleOpenMenu}
        onClose={handleCloseMenu}
        actions={
          <>
            <MenuItem onClick={() => onModifyItem(ModifyType.Delete)} sx={{ color: 'error.main' }}>
              <Iconify icon={'eva:trash-2-outline'} />
              Delete
            </MenuItem>
            <MenuItem onClick={() => onModifyItem(ModifyType.Edit)}>
              <Iconify icon={'eva:edit-fill'} />
              Edit
            </MenuItem>
          </>
        }
      />
    </TableCell>
  );
};
