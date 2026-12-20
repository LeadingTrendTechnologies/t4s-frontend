import { Backdrop, Button, CircularProgress, Grid, Paper, Stack, Typography } from '@mui/material';
import { useSnackbar } from 'notistack';
import React, { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { QueryStatus } from 'src/@types/QueryStatus';
import { checkout, CheckoutBody } from 'src/api/shopping';
import { ShoppingContext } from 'src/contexts/ShoppingContext';
import { useMutateData } from 'src/hooks/useQueryHook';
import { PATH_PAGE } from 'src/routes/paths';
import { CartItemDisplay } from './CartItemDisplay';
import { ConfirmCheckoutDialog } from './ConfirmCheckoutDialog';
import storageKeys from 'src/constants/storageKeys';
import { useTranslation } from 'react-i18next';
import { isConnectionError } from 'src/utils/axios';

export const CartDisplay = () => {
  const { t } = useTranslation(['common', 'shopping']);

  const { cart, shopper } = useContext(ShoppingContext);
  const { mutateAsync, isLoading, status, error } = useMutateData<CheckoutBody>(checkout);
  const { enqueueSnackbar } = useSnackbar();
  const navigate = useNavigate();

  const [confirmSave, setConfirmSave] = useState(false);

  const onSave = async (save: boolean) => {
    setConfirmSave(false);

    if (save && shopper) {
      const checkoutBody: CheckoutBody = {
        shopper: {
          classLoad: shopper.classLoad,
          email: shopper.email ?? '',
          firstName: shopper.firstName,
          grade: shopper.grade ?? '',
          lastName: shopper.lastName ?? '',
          school: shopper.school ?? '',
          shopperId: shopper.shopperId,
        },
        items: cart,
      };

      await mutateAsync({
        data: checkoutBody,
      }).then(() => {
        localStorage.setItem(storageKeys.checkoutInfo, JSON.stringify(checkoutBody));
        navigate(PATH_PAGE.checkoutSuccess, { replace: true });
      });
    }
  };

  useEffect(() => {
    if (status === QueryStatus.error && !isConnectionError(error)) {
      enqueueSnackbar(t('shopping:shoppingCart.checkoutError'), { variant: 'error' });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  return (
    <>
      <Backdrop
        sx={{
          color: '#fff',
          zIndex: (theme) => theme.zIndex.drawer + 1,
        }}
        open={isLoading}
      >
        <Stack
          sx={{
            justifyContent: "center",
            alignItems: "center"
          }}>
          <CircularProgress color="inherit" />
          <Typography sx={{ mt: 1 }}>{t('shopping:shoppingCart.saving')}...</Typography>
        </Stack>
      </Backdrop>

      <ConfirmCheckoutDialog onClick={onSave} open={confirmSave} />

      <Grid sx={{ width: '100%', mt: 2, paddingBottom: '96px' }}>
        <Grid
          container
          sx={{
            justifyContent: "space-between",
            width: '100%'
          }}>
          <Typography sx={{ fontSize: '1.25rem' }}>
            {t('shopping:shoppingCart.itemName')}
          </Typography>
          <Typography sx={{ fontSize: '1.25rem' }}>{t('common:amount')}</Typography>
        </Grid>
        {[...cart]
          .sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()))
          .map((item) => (
            <CartItemDisplay key={`${item._id}-${item.bin}`} item={item} />
          ))}
      </Grid>
      <Paper
        elevation={10}
        sx={{
          display: 'flex',
          justifyContent: 'center',
          position: 'fixed',
          bottom: 'var(--cookie-bar-height, 0px)',
          width: '100%',
          pb: 'max(0px, calc(env(safe-area-inset-bottom, 0px) - var(--cookie-bar-height, 0px)))',
        }}
      >
        <Button
          onClick={() => setConfirmSave(true)}
          size="large"
          color="secondary"
          variant="contained"
          sx={{ my: 3, width: '60%' }}
        >
          {t('shopping:shoppingCart.checkout')}
        </Button>
      </Paper>
    </>
  );
};
