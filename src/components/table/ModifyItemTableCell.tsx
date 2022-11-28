import { MenuItem, TableCell } from '@mui/material';
import React, { useContext, useEffect, useState } from 'react';
import { ModifyType, Row } from 'src/@types/table';
import appIcons from 'src/appIcons';
import { ModifyItemContext } from 'src/contexts/ModifyItemContext';
import Iconify from '../Iconify';
import TableMoreMenu from './TableMoreMenu';

interface ModifyItemTableCellProps {
  index: number;
  onModify?: (arg0: ModifyType, arg1: Row) => void;
  row: Row;
}

export const ModifyItemTableCell: React.FC<ModifyItemTableCellProps> = (props) => {
  const { onModify, row } = props;

  const { showModify, setModifyBool } = useContext(ModifyItemContext);

  const [openMenu, setOpenMenuActions] = useState<HTMLElement | null>(null);

  const handleOpenMenu = (event: React.MouseEvent<HTMLElement>) => {
    setOpenMenuActions(event.currentTarget);
    setModifyBool(true);
  };

  const handleCloseMenu = () => {
    setModifyBool(false);
    setOpenMenuActions(null);
  };

  const onModifyItem = (modifyType: ModifyType) => {
    setModifyBool(false);
    onModify && onModify(modifyType, row);
  };

  useEffect(() => {
    if (!showModify) {
      handleCloseMenu();
    }
  }, [showModify]);

  return (
    <TableCell align="right">
      <TableMoreMenu
        open={openMenu}
        onOpen={handleOpenMenu}
        onClose={handleCloseMenu}
        actions={
          <>
            <MenuItem onClick={() => onModifyItem(ModifyType.Delete)} sx={{ color: 'error.main' }}>
              <Iconify icon={appIcons.trash} />
              Delete
            </MenuItem>
            <MenuItem onClick={() => onModifyItem(ModifyType.Edit)}>
              <Iconify icon={appIcons.editPencil} />
              View / Edit
            </MenuItem>
          </>
        }
      />
    </TableCell>
  );
};
