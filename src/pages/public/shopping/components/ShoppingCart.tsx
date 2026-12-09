import { Button, Grid, Typography } from '@mui/material';
import { useContext, useState } from 'react';
import { MemoizedConfirmDialog } from 'src/components/ConfirmDialog';
import EmptyContent from 'src/components/EmptyContent';
import Iconify from 'src/components/Iconify';
import { ShoppingContext } from 'src/contexts/ShoppingContext';
import EmptyCart from 'src/assets/illustration_empty_cart-min.png';
import { CartDisplay } from './cart/CartDisplay';
import appIcons from 'src/appIcons';
import { useTranslation } from 'react-i18next';

export const ShoppingCart = () => {
  const { t } = useTranslation(['common', 'shopping']);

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
        title={t('shopping:shoppingCart.quitShopping')}
        subtitle={t('shopping:shoppingCart.confirmQuitShopping')}
        open={confirmCancel}
        onCancel={() => setConfirmCancel(false)}
        onConfirm={onCancel}
        confirmButtonText={t('common:quit')}
      />
      <Grid
        container
        sx={{
          justifyContent: "flex-end",
          alignItems: "flex-end",
          mt: 1
        }}>
        <Typography variant="h5" sx={{ mb: -1, mr: 1 }}>
          {t('shopping:shoppingCart.toBeingScanning')}
        </Typography>
        <Iconify
          icon={appIcons.arrow.full.back}
          color="#95979D"
          rotate={1}
          width={40}
          height={40}
        />
      </Grid>
      <Grid sx={{ marginTop: '4rem' }}>
        <EmptyContent
          title={t('shopping:shoppingCart.cartIsEmpty')}
          description={t('shopping:shoppingCart.cartIsEmptyDescription')}
          img={EmptyCart}
        />
      </Grid>
      <Grid>
        <Button onClick={() => setConfirmCancel(true)} sx={{ mt: 3 }} variant="contained">
          {t('shopping:shoppingCart.quitShopping')}
        </Button>
      </Grid>
    </>
  );
};
