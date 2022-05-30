import { Button, Grid, Stack } from '@mui/material';
import React, { useState } from 'react';
import useLocalStorage from 'src/hooks/useLocalStorage';

interface Item {
  amount: number;
  id: string;
  name: string;
  bin: string;
}

export const ShoppingContainer = () => {
  const [showScanner, setShowScanner] = useState(false);

  const [shoppingCart, setShoppingCart] = useLocalStorage('shoppingCart', []);
  const [cart, setCart] = useState<Item[]>(shoppingCart);

  const updateCart = (items: Item[]) => {};

  return (
    <Grid
      container
      justifyContent="center"
      alignItems="center"
      alignContent="center"
      sx={{ p: 3, flexGrow: 1, height: '80%', width: '100%' }}
    >
      <Stack spacing={3} sx={{ display: 'flex', flexDirection: 'column', width: '70%' }}>
        <Button variant="contained" size="large">
          Scan Rack
        </Button>
        <Button variant="contained" size="large">
          Checkout
        </Button>
      </Stack>
    </Grid>
  );
};
