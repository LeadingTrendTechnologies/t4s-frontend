import { Grid } from '@mui/material';
import React, { useContext } from 'react';
import EmptyContent from 'src/components/EmptyContent';
import { ShoppingContext } from 'src/contexts/ShoppingContext';
import EmptyCart from '../../assets/illustration_empty_cart-min.png';
import { CartDisplay } from './cart/CartDisplay';

export const ShoppingCart = () => {
  const { cart } = useContext(ShoppingContext);

  return cart.length ? (
    <CartDisplay />
  ) : (
    <Grid sx={{ marginTop: '5rem' }}>
      <EmptyContent
        title="Cart is empty"
        description="Looks like you have no items in your shopping cart."
        img={EmptyCart}
      />
    </Grid>
  );
};
