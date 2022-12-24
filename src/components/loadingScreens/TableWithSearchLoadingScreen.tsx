import React from 'react';
import { useMediaQuery, useTheme } from '@mui/material';
import BaseSkeleton from './BaseSkeleton';

const TableWithSearchLoadingScreen = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.only('xs'));
  return <BaseSkeleton width={isMobile ? '100%' : '400px'} height={55} />;
};

export default TableWithSearchLoadingScreen;
