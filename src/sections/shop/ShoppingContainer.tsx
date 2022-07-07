import { Grid, Stack } from '@mui/material';
import React, { useContext, useEffect } from 'react';
import { ShoppingContext } from 'src/contexts/ShoppingContext';
import { ScanBin } from './ScanBin';
import { ShoppingCart } from './ShoppingCart';

export const ShoppingContainer = () => {
  const { showScanner, startTimer } = useContext(ShoppingContext);

  useEffect(() => {
    startTimer();
  }, []);

  return (
    <Grid
      container
      justifyContent="center"
      alignItems="center"
      alignContent="center"
      sx={{ p: 3, flexGrow: 1, height: 'calc(100vh - 64px)', width: '100%' }}
    >
      <Stack spacing={3} sx={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
        {showScanner ? <ScanBin /> : <ShoppingCart />}
      </Stack>
    </Grid>
  );
};
