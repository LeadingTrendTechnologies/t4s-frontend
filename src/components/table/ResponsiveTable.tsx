import { useMediaQuery, useTheme } from '@mui/material';
import React, { useState } from 'react';
import { ModifyType, ResponsiveTableProps, Row } from 'src/@types/table';
import { DesktopTable } from './DesktopTable';
import { MobileTable } from './MobileTable';

export const ResponsiveTable: React.FC<ResponsiveTableProps> = (props) => {
  const { onModify } = props;
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.only('xs'));

  const onModifyItem = (modifyType: ModifyType, row: Row) => {
    onModify && onModify(modifyType, row);
  };

  return isMobile ? (
    <MobileTable {...props} onModify={onModifyItem} />
  ) : (
    <DesktopTable {...props} onModify={onModifyItem} />
  );
};
