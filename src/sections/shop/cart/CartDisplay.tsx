import { Grid, Typography } from '@mui/material';
import React, { useContext } from 'react';
import { ShoppingContext } from 'src/contexts/ShoppingContext';
import { CartItemDisplay } from './CartItemDisplay';

export const CartDisplay = () => {
  const { cart } = useContext(ShoppingContext);

  return (
    <Grid sx={{ width: '100%', mt: 2 }}>
      <Grid container justifyContent="space-between" sx={{ width: '100%' }}>
        <Typography sx={{ fontSize: '1.25rem' }}>Item Name</Typography>
        <Typography sx={{ fontSize: '1.25rem' }}>Amount</Typography>
      </Grid>
      {cart.map((item) => (
        <CartItemDisplay key={item._id} item={item} />
      ))}
    </Grid>
  );
};
