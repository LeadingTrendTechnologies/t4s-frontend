import { useMediaQuery, useTheme } from '@mui/material';
import React from 'react';
import { ModifyType, ResponsiveTableProps } from 'src/@types/table';
import { DesktopTable } from './DesktopTable';
import { MobileTable } from './MobileTable';

export const ResponsiveTable: React.FC<ResponsiveTableProps> = (props) => {
  const { onModify } = props;
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.only('xs'));

  const onModifyItem = (modifyType: ModifyType, index: number) => {
    const item = props.rows[index];
    onModify && onModify(modifyType, item);
  };

  return isMobile ? (
    <MobileTable {...props} onModify={onModifyItem} />
  ) : (
    <DesktopTable {...props} onModify={onModifyItem} />
  );
};
