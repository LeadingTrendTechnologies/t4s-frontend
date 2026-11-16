import { Grid, Typography } from '@mui/material';
import React, { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { BinItem } from 'src/@types/item';

interface CheckoutCartItemsProps {
  items: BinItem[];
}

export const CheckoutCartItems: FC<CheckoutCartItemsProps> = ({ items }) => {
  const { t } = useTranslation(['checkoutSuccess']);

  return (
    <Grid sx={{ mt: 3 }}>
      <Grid
        sx={{
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          pb: 2
        }}>
        <Typography variant="h5">{t('checkoutSuccess:item')}</Typography>
        <Typography variant="h5">Qty</Typography>
      </Grid>

      {[...items]
        .sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()))
        .map((item) => (
          <Grid
            key={item._id}
            sx={{
              display: "flex",
              flexDirection: "row",
              alignItems: "flex-start",
              justifyContent: "space-between",
              pb: 1
            }}>
            <Typography variant="body1" sx={{ pr: 4 }}>
              {item.name}
            </Typography>
            <Typography variant="body1">{item.quantity}</Typography>
          </Grid>
        ))}
    </Grid>
  );
};
