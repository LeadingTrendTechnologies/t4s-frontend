import { Box, Grid } from '@mui/material';
import { useSnackbar } from 'notistack';
import { useContext, useEffect, useRef } from 'react';
import { ShoppingContext } from 'src/contexts/ShoppingContext';
import { CHECKOUT_TIME_MESSAGE } from 'src/hooks/useCountdown';
import { ScanBin } from './scanningBin/ScanBin';
import { ShoppingCart } from './ShoppingCart';

export const ShoppingContainer = () => {
  const { showScanner, startTimer, timer } = useContext(ShoppingContext);
  const { enqueueSnackbar } = useSnackbar();
  const notifiedExpiry = useRef(false);

  useEffect(() => {
    startTimer();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (notifiedExpiry.current || !timer || new Date(timer).getTime() > Date.now()) {
      return;
    }
    notifiedExpiry.current = true;
    enqueueSnackbar(CHECKOUT_TIME_MESSAGE, {
      variant: 'error',
      persist: true,
    });
  }, [enqueueSnackbar, timer]);

  return (
    <Grid
      container
      sx={{
        justifyContent: "center",
        alignItems: "center",
        alignContent: "center",
        px: 3,
        pb: 3,
        width: '100%'
      }}>
      <Box
        sx={
          showScanner
            ? { display: 'contents', width: '100%' }
            : {
                position: 'absolute',
                width: 320,
                height: 320,
                overflow: 'hidden',
                opacity: 0,
                pointerEvents: 'none',
              }
        }
      >
        <ScanBin />
      </Box>
      {!showScanner && <ShoppingCart />}
    </Grid>
  );
};
