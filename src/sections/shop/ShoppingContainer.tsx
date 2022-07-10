import { Grid, Stack } from '@mui/material';
import React, { useContext, useEffect } from 'react';
import { ShoppingContext } from 'src/contexts/ShoppingContext';
import { ScanBin } from './scanningBin/ScanBin';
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
      sx={{
        px: 3,
        pb: 3,
        width: '100%',
      }}
    >
      {showScanner ? <ScanBin /> : <ShoppingCart />}
    </Grid>
  );
};
