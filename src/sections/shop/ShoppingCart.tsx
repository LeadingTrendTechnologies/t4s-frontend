import { Button, Grid, Typography } from '@mui/material';
import React, { useContext, useState } from 'react';
import { MemoizedConfirmDialog } from 'src/components/ConfirmDialog';
import EmptyContent from 'src/components/EmptyContent';
import Iconify from 'src/components/Iconify';
import { ShoppingContext } from 'src/contexts/ShoppingContext';
import EmptyCart from '../../assets/illustration_empty_cart-min.png';
import { CartDisplay } from './cart/CartDisplay';
import appIcons from "../../appIcons";

export const ShoppingCart = () => {
  const { cart, clearShoppingData } = useContext(ShoppingContext);

  const [confirmCancel, setConfirmCancel] = useState<boolean>(false);

  const onCancel = () => {
    setConfirmCancel(false);
    clearShoppingData();
  };

  return cart.length ? (
    <CartDisplay />
  ) : (
    <>
      <MemoizedConfirmDialog
        title="Quit Shopping"
        subtitle="Are you sure you want to quit shopping?"
        open={confirmCancel}
        onCancel={() => setConfirmCancel(false)}
        onConfirm={onCancel}
        confirmButtonText="Quit"
      />
      <Grid sx={{ mt: 1 }} container justifyContent="flex-end" alignItems="flex-end">
        <Typography variant="h5" sx={{ mb: -1, mr: 1 }}>
          To begin scanning
        </Typography>
        <Iconify icon={appIcons.arrow.full.back} color="#95979D" rotate={1} width={40} height={40} />
      </Grid>
      <Grid sx={{ marginTop: '4rem' }}>
        <EmptyContent
          title="Cart is empty"
          description="Looks like you have no items in your shopping cart."
          img={EmptyCart}
        />
      </Grid>
      <Grid>
        <Button onClick={() => setConfirmCancel(true)} sx={{ mt: 3 }} variant="contained">
          Quit Shopping
        </Button>
      </Grid>
    </>
  );
};
