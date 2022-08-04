import { Grid, Typography } from '@mui/material';
import React, { useContext } from 'react';
import EmptyContent from 'src/components/EmptyContent';
import Iconify from 'src/components/Iconify';
import { ShoppingContext } from 'src/contexts/ShoppingContext';
import EmptyCart from '../../assets/illustration_empty_cart-min.png';
import { CartDisplay } from './cart/CartDisplay';

export const ShoppingCart = () => {
  const { cart } = useContext(ShoppingContext);

  return cart.length ? (
    <CartDisplay />
  ) : (
    <>
      <Grid sx={{ mt: 1 }} container justifyContent="flex-end" alignItems="flex-end">
        <Typography variant="h5" sx={{ mb: -1, mr: 1 }}>
          To begin scanning
        </Typography>
        <Iconify icon={'akar-icons:arrow-back'} color="#95979D" rotate={1} width={40} height={40} />
      </Grid>
      <Grid sx={{ marginTop: '4rem' }}>
        <EmptyContent
          title="Cart is empty"
          description="Looks like you have no items in your shopping cart."
          img={EmptyCart}
        />
      </Grid>
    </>
  );
};
