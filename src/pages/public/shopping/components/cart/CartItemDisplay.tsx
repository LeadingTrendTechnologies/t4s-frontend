import { Button, Chip, Grid, Typography } from '@mui/material';
import React, { FC, useContext } from 'react';
import { BinItem } from 'src/@types/item';
import Iconify from 'src/components/Iconify';
import { ShoppingContext } from 'src/contexts/ShoppingContext';
import appIcons from 'src/appIcons';
import { useTranslation } from 'react-i18next';

interface CartItemDisplayProps {
  item: BinItem;
}

export const CartItemDisplay: FC<CartItemDisplayProps> = (props) => {
  const { item } = props;
  const { t } = useTranslation(['common']);

  const { deleteItem } = useContext(ShoppingContext);

  return (
    <>
      <Grid
        container
        sx={{
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "nowrap",
          py: 2
        }}>
        <Grid>
          <Typography variant="body1">{item.name}</Typography>
          <Typography variant="body2" sx={{ pt: 1 }}>
            {t('common:location')}: {item.bin.toUpperCase()}
          </Typography>
        </Grid>
        <Grid
          sx={{
            display: "flex",
            alignItems: "center",
            pl: 3
          }}>
          <Chip
            label={item.quantity}
            sx={{ mr: 1, borderRadius: '5px', backgroundColor: '#D7AB4E', color: 'white' }}
          />
          <Button sx={{ color: 'black' }}>
            <Iconify
              icon={appIcons.trash}
              height={27}
              width={27}
              onClick={() => deleteItem(item._id, item.bin)}
            />
          </Button>
        </Grid>
      </Grid>
      <hr
        style={{
          border: '0',
          height: '0',
          borderTop: '2px solid rgba(0, 0, 0, 0.1)',
          borderBottom: '2px solid rgba(255, 255, 255, 0.3)',
        }}
      />
    </>
  );
};
