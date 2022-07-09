import React, { useContext } from 'react';
import { ShoppingContext } from 'src/contexts/ShoppingContext';

export const CartDisplay = () => {
  const { cart } = useContext(ShoppingContext);

  return <div>CartDisplay</div>;
};
