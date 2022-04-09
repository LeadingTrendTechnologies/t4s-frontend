import { useMediaQuery, useTheme } from '@mui/material';
import React from 'react';
import { DesktopTable } from './DesktopTable';
import { MobileTable } from './MobileTable';

export interface Column {
  name: string;
  key: string;
}

export interface Row {
  [key: string]: any;
}

export interface ResponsiveTableProps {
  columns: Column[];
  rows: Row[];
  isLoading: boolean;
}

export const ResponsiveTable: React.FC<ResponsiveTableProps> = (props) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.only('xs'));

  return isMobile ? <MobileTable {...props} /> : <DesktopTable {...props} />;
};
