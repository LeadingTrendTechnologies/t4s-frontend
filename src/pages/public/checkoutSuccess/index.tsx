import { Card, Grid, Typography, CardContent, Paper, Button } from '@mui/material';
import { styled } from '@mui/material/styles';
import React, { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { Transaction } from 'src/api/shopping';
import Page from 'src/components/Page';
import { CheckoutCartItems } from 'src/pages/public/checkoutSuccess/components/CheckoutCartItems';
import { Feedback } from 'src/pages/public/checkoutSuccess/components/Feedback';
import { PATH_PAGE } from 'src/routes/paths';
import { ShoppingContext } from 'src/contexts/ShoppingContext';
import storageKeys from 'src/constants/storageKeys';

const RootStyle = styled('div')(({ theme }) => ({
  paddingTop: '64px',
  [theme.breakpoints.up('md')]: {
    paddingTop: theme.spacing(11),
  },
}));

const CheckoutSuccess = () => {
  const navigate = useNavigate();
  const { clearShoppingData } = useContext(ShoppingContext);

  const [checkoutInfo, setCheckoutInfo] = useState<Transaction | undefined>(undefined);

  useEffect(() => {
    const info = localStorage.getItem(storageKeys.checkoutInfo);

    if (info) {
      setCheckoutInfo(JSON.parse(info));
      clearShoppingData();
    }
  }, []);

  return (
    <Page title="Shop">
      <RootStyle sx={{ mb: 4 }}>
        {checkoutInfo ? (
          <Grid container justifyContent="center">
            <Typography variant="h3">Thanks for shopping with us!</Typography>
            <Typography variant="body1" sx={{ mt: 1 }}>
              <b>Next step:</b> Show your cart at checkout!
            </Typography>
            <Card square sx={{ width: '90%', borderRadius: '0', mt: 3 }}>
              <CardContent>
                <Grid container direction="row" alignItems="center" justifyContent="space-between">
                  <Typography variant="h5">Receipt</Typography>
                  <Typography variant="body1">Total Items: {checkoutInfo?.totalCount}</Typography>
                </Grid>

                <CheckoutCartItems items={checkoutInfo.items} />
              </CardContent>
            </Card>
            <Grid sx={{ mt: 3 }}>
              <Feedback
                name={checkoutInfo.name}
                school={checkoutInfo.school}
                email={checkoutInfo.email}
                id={checkoutInfo.userId}
              />
            </Grid>
          </Grid>
        ) : (
          <Grid>
            <Paper elevation={1} sx={{ mx: 3 }}>
              <Grid sx={{ p: 3 }}>
                <Typography variant="h6">No checkout info available</Typography>
                <Button
                  variant="contained"
                  sx={{ mt: 2 }}
                  onClick={() => navigate(PATH_PAGE.shop, { replace: true })}
                >
                  Shop Now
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
