import { useMediaQuery, useTheme } from '@mui/material';
import React, { useState } from 'react';
import { ModifyType, ResponsiveTableProps, Row } from 'src/@types/table';
import { DesktopTable } from './DesktopTable';
import { MobileTable } from './MobileTable';

export const ResponsiveTable: React.FC<ResponsiveTableProps> = (props) => {
  const { onModify } = props;
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.only('xs'));
  const [openMenu, setOpenMenuActions] = useState<HTMLElement | null>(null);

  const onModifyItem = (modifyType: ModifyType, row: Row) => {
    setOpenMenuActions(null);
    onModify && onModify(modifyType, row);
  };

  return isMobile ? (
    <MobileTable
      {...props}
      onModify={onModifyItem}
      openMenu={openMenu}
      setOpenMenuActions={setOpenMenuActions}
    />
  ) : (
    <DesktopTable
      {...props}
      onModify={onModifyItem}
      openMenu={openMenu}
      setOpenMenuActions={setOpenMenuActions}
    />
  );
};
