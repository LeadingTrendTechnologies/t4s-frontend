import { Card, Grid, Typography, CardContent, Paper, Button } from '@mui/material';
import { styled } from '@mui/material/styles';
import React, { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { CheckoutBody } from 'src/api/shopping';
import Page from 'src/components/Page';
import { CheckoutCartItems } from 'src/pages/public/checkoutSuccess/components/CheckoutCartItems';
import { Feedback } from 'src/pages/public/checkoutSuccess/components/Feedback';
import { PATH_PAGE } from 'src/routes/paths';
import { ShoppingContext } from 'src/contexts/ShoppingContext';
import storageKeys from 'src/constants/storageKeys';
import { Trans, useTranslation } from 'react-i18next';

const RootStyle = styled('div')(({ theme }) => ({
  paddingTop: '64px',
  [theme.breakpoints.up('md')]: {
    paddingTop: theme.spacing(11),
  },
}));

const CheckoutSuccess = () => {
  const navigate = useNavigate();
  const { t } = useTranslation(['checkoutSuccess']);
  const { clearShoppingData } = useContext(ShoppingContext);

  const [checkoutInfo, setCheckoutInfo] = useState<CheckoutBody | undefined>(undefined);

  useEffect(() => {
    const info = localStorage.getItem(storageKeys.checkoutInfo);

    if (info) {
      setCheckoutInfo(JSON.parse(info));
      clearShoppingData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Page title="Shop">
      <RootStyle sx={{ mb: 4 }}>
        {checkoutInfo ? (
          <Grid container justifyContent="center">
            <Typography variant="h3">{t('checkoutSuccess:title')}</Typography>
            <Typography variant="body1" sx={{ mt: 1 }}>
              <Trans
                i18nKey="checkoutSuccess:nextSteps"
                components={{
                  BoldComponent: <b />,
                }}
              />
            </Typography>
            <Card square sx={{ width: '90%', borderRadius: '0', mt: 3 }}>
              <CardContent>
                <Grid container direction="row" alignItems="center" justifyContent="space-between">
                  <Typography variant="h5">{t('checkoutSuccess:receipt')}</Typography>
                  <Typography variant="body1">
                    {t('checkoutSuccess:totalItems', { count: checkoutInfo?.items.length })}
                  </Typography>
                </Grid>

                <CheckoutCartItems items={checkoutInfo.items} />
              </CardContent>
            </Card>
            <Grid sx={{ mt: 3 }}>
              <Feedback
                name={checkoutInfo.shopper.firstName}
                school={checkoutInfo.shopper.school ?? ''}
                email={checkoutInfo.shopper.email ?? ''}
                id={checkoutInfo.shopper.shopperId}
              />
            </Grid>
          </Grid>
        ) : (
          <Grid>
            <Paper elevation={1} sx={{ mx: 3 }}>
              <Grid sx={{ p: 3 }}>
                <Typography variant="h6">{t('checkoutSuccess:noInfoAvailable')}</Typography>
                <Typography>{t('checkoutSuccess:noInfoMessage')}</Typography>
                <Typography sx={{ mt: 2 }}>{t('checkoutSuccess:notifyWorker')}</Typography>
                <Button
                  variant="contained"
                  sx={{ mt: 2 }}
                  onClick={() => navigate(PATH_PAGE.shop, { replace: true })}
                >
                  {t('checkoutSuccess:shopNow')}
                </Button>
              </Grid>
            </Paper>
          </Grid>
        )}
      </RootStyle>
    </Page>
  );
};

export default CheckoutSuccess;
