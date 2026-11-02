import { MenuItem } from '@mui/material';
import React, { useContext, useEffect, useState } from 'react';
import { ModifyType, Row } from 'src/@types/table';
import appIcons from 'src/appIcons';
import { ModifyItemContext } from 'src/contexts/ModifyItemContext';
import Iconify from '../Iconify';
import TableMoreMenu from './TableMoreMenu';

interface ModifyItemTableCellProps<T extends Row = Row> {
  index?: number;
  onModify?: (arg0: ModifyType, arg1: T) => void;
  row: T;
  canEdit?: boolean;
  canDelete?: boolean;
}

export function ModifyItemTableCell<T extends Row = Row>(props: ModifyItemTableCellProps<T>) {
  const { onModify, row, canEdit = true, canDelete = true } = props;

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
    handleCloseMenu();
    onModify && onModify(modifyType, row);
  };

  useEffect(() => {
    if (!showModify) {
      handleCloseMenu();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showModify]);

  return (
    <TableMoreMenu
      open={openMenu}
      onOpen={handleOpenMenu}
      onClose={handleCloseMenu}
      actions={
        <>
          {canDelete && (
            <MenuItem onClick={() => onModifyItem(ModifyType.Delete)} sx={{ color: 'error.main' }}>
              <Iconify icon={appIcons.trash} />
              Delete
            </MenuItem>
          )}
          {canEdit && (
            <MenuItem onClick={() => onModifyItem(ModifyType.Edit)}>
              <Iconify icon={appIcons.editPencil} />
              View / Edit
            </MenuItem>
          )}
        </>
      }
    />
  );
}
