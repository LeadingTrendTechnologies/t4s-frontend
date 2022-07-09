import { Grid, Typography } from '@mui/material';
import React, { useContext } from 'react';
import { ShoppingContext } from 'src/contexts/ShoppingContext';

export const CartDisplay = () => {
  const { cart } = useContext(ShoppingContext);

  return (
    <Grid>
      {cart.map((item) => (
        <Typography key={item._id}>{item.name}</Typography>
      ))}
    </Grid>
  );
};
