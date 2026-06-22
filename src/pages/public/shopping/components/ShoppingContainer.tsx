import { Grid } from '@mui/material';
import { useContext, useEffect } from 'react';
import { ShoppingContext } from 'src/contexts/ShoppingContext';
import { ScanBin } from './scanningBin/ScanBin';
import { ShoppingCart } from './ShoppingCart';

export const ShoppingContainer = () => {
  const { showScanner, startTimer } = useContext(ShoppingContext);

  useEffect(() => {
    startTimer();
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
