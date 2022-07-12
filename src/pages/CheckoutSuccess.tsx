import { Card, Grid, Typography, CardContent } from '@mui/material';
import { styled } from '@mui/material/styles';
import { first } from 'lodash';
import React, { useContext, useEffect, useState } from 'react';
import { Transaction } from 'src/api/shopping';
import Page from 'src/components/Page';
import { CheckoutCartItems } from 'src/sections/checkoutSuccess/CheckoutCartItems';
import { Feedback } from 'src/sections/checkoutSuccess/Feedback';

const RootStyle = styled('div')(({ theme }) => ({
  height: 'calc(100vh - 64px)',
  paddingTop: '64px',
  [theme.breakpoints.up('md')]: {
    paddingTop: theme.spacing(11),
  },
}));

const CheckoutSuccess = () => {
  const [checkoutInfo, setCheckoutInfo] = useState<Transaction | undefined>(undefined);

  useEffect(() => {
    setCheckoutInfo(JSON.parse(localStorage.getItem('checkoutInfo') || 'null'));
  }, []);

  return (
    <Page title="Shop">
      <RootStyle>
        <Grid container justifyContent="center">
          <Typography variant="h3">Thanks for shopping with us!</Typography>
          <Typography variant="body1" sx={{ mt: 1 }}>
            <b>Next step:</b> Show your cart at checkout!
          </Typography>
          <Card square sx={{ width: '90%', borderRadius: '0', mt: 3 }}>
            <CardContent>
              <Grid
                display="flex"
                direction="row"
                alignItems="center"
                justifyContent="space-between"
              >
                <Typography variant="h5">Receipt</Typography>
                <Typography variant="body1">Total Items: {checkoutInfo?.totalCount}</Typography>
              </Grid>

              {checkoutInfo?.items && <CheckoutCartItems items={checkoutInfo.items} />}
            </CardContent>
          </Card>
          <Grid sx={{ mt: 3 }}>
            <Feedback />
          </Grid>
        </Grid>
      </RootStyle>
    </Page>
  );
};

export default CheckoutSuccess;
