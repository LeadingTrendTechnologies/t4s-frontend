import { Backdrop, Button, CircularProgress, Grid, Paper, Typography } from '@mui/material';
import { useSnackbar } from 'notistack';
import React, { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { QueryStatus } from 'src/@types/QueryStatus';
import { UserRequestBody } from 'src/@types/user';
import { checkout, CheckoutBody, Transaction } from 'src/api/shopping';
import { ShoppingContext } from 'src/contexts/ShoppingContext';
import useLocalStorage from 'src/hooks/useLocalStorage';
import { useMutateData } from 'src/hooks/useQueryHook';
import { PATH_PAGE } from 'src/routes/paths';
import { CartItemDisplay } from './CartItemDisplay';
import { ConfirmCheckoutDialog } from './ConfirmCheckoutDialog';

export const CartDisplay = () => {
  const { cart, shopper } = useContext(ShoppingContext);
  const { mutateAsync, isLoading, status } = useMutateData<CheckoutBody>(checkout);
  const { enqueueSnackbar } = useSnackbar();
  const navigate = useNavigate();
  const [checkoutInfo, setCheckoutInfo] = useLocalStorage<Transaction | null>('checkoutInfo', null);

  const [confirmSave, setConfirmSave] = useState(false);

  const onSave = async (save: boolean) => {
    setConfirmSave(false);

    if (save) {
      const result = await mutateAsync({
        data: {
          user: shopper as UserRequestBody,
          items: cart,
        },
      });

      localStorage.setItem('checkoutInfo', JSON.stringify(result));
    }
  };

  useEffect(() => {
    if (status === QueryStatus.success) {
      navigate(PATH_PAGE.checkoutSuccess, { replace: true });
    }

    if (status === QueryStatus.error) {
      enqueueSnackbar('Error when checking out, please try again', { variant: 'error' });
    }
  }, [status]);

  return (
    <>
      <Backdrop
        sx={{
          color: '#fff',
          zIndex: (theme) => theme.zIndex.drawer + 1,
        }}
        open={isLoading}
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
