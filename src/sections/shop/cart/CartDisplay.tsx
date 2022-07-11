import { Backdrop, Button, CircularProgress, Grid, Paper, Typography } from '@mui/material';
import React, { useContext, useState } from 'react';
import { ShoppingContext } from 'src/contexts/ShoppingContext';
import { CartItemDisplay } from './CartItemDisplay';
import { ConfirmCheckoutDialog } from './ConfirmCheckoutDialog';

export const CartDisplay = () => {
  const { cart, shopper } = useContext(ShoppingContext);

  const [first, setFirst] = useState(false);
  const [confirmSave, setConfirmSave] = useState(false);

  const onSave = (save: boolean) => {
    setConfirmSave(false);

    if (save) {
      console.log(cart, shopper);

      setFirst(true);

      setTimeout(() => {
        setFirst(false);
      }, 5000);
    }
  };

  return (
    <>
      <Backdrop
        sx={{
          color: '#fff',
          zIndex: (theme) => theme.zIndex.drawer + 1,
        }}
        open={first}
      >
        <Grid container direction="column" justifyContent="center" alignItems="center">
          <CircularProgress color="inherit" />
          <Typography sx={{ mt: 1 }}>Saving...</Typography>
        </Grid>
      </Backdrop>

      <ConfirmCheckoutDialog onClick={onSave} open={confirmSave} />

      <Grid sx={{ width: '100%', mt: 2, paddingBottom: '96px' }}>
        <Grid container justifyContent="space-between" sx={{ width: '100%' }}>
          <Typography sx={{ fontSize: '1.25rem' }}>Item Name</Typography>
          <Typography sx={{ fontSize: '1.25rem' }}>Amount</Typography>
        </Grid>
        {cart.map((item) => (
          <CartItemDisplay key={item._id} item={item} />
        ))}
      </Grid>
      <Paper
        elevation={10}
        sx={{
          display: 'flex',
          justifyContent: 'center',
          position: 'fixed',
          bottom: '0',
          width: '100%',
        }}
      >
        <Button
          onClick={() => setConfirmSave(true)}
          size="large"
          color="secondary"
          variant="contained"
          sx={{ my: 3, width: '60%' }}
        >
          Checkout
        </Button>
      </Paper>
    </>
  );
};
