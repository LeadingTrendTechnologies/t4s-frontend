import React from 'react';
import { Grid, Skeleton, useMediaQuery, useTheme } from '@mui/material';
import BaseSkeleton from './BaseSkeleton';

const TableContentsLoadingScreen = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.only('xs'));
  return (
    <Grid sx={{ px: isMobile ? 0 : 2 }}>
      <BaseSkeleton />
    </Grid>
  );
};

export default TableContentsLoadingScreen;
