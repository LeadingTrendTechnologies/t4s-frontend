import { MenuItem, TableCell } from '@mui/material';
import React, { useState } from 'react';
import { EditProps, ModifyType } from 'src/@types/table';
import Iconify from '../Iconify';
import TableMoreMenu from './TableMoreMenu';

interface ModifyItemTableCellProps {
  index: number;
  onModify: (arg0: ModifyType, arg1: number) => void;
}

export const ModifyItemTableCell: React.FC<ModifyItemTableCellProps> = (props) => {
  const { index, onModify } = props;
  const [openMenu, setOpenMenuActions] = useState<HTMLElement | null>(null);

  const handleOpenMenu = (event: React.MouseEvent<HTMLElement>) => {
    setOpenMenuActions(event.currentTarget);
  };

  const handleCloseMenu = () => {
    setOpenMenuActions(null);
  };

  const onModifyItem = (modifyType: ModifyType) => {
    onModify(modifyType, index);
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
