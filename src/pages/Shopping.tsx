// @mui
import { styled } from '@mui/material/styles';
// components
import Page from '../components/Page';
import { GetShoppersInfo } from 'src/sections/shop/GetShoppersInfo';
import { useContext, useEffect } from 'react';
import { ShoppingContainer } from 'src/sections/shop/ShoppingContainer';
import { ShoppingContext } from 'src/contexts/ShoppingContext';
// sections

// ----------------------------------------------------------------------

const RootStyle = styled('div')(({ theme }) => ({
  height: 'calc(100vh - 160px)',
  paddingTop: '64px',
  [theme.breakpoints.up('md')]: {
    paddingTop: theme.spacing(11),
  },
}));

// ----------------------------------------------------------------------

export default function Shopping() {
  const { shopper } = useContext(ShoppingContext);

  useEffect(() => {
    const info = localStorage.getItem('checkoutInfo');

    if (info) {
      localStorage.removeItem('checkoutInfo');
    }
  }, []);

  return (
    <Page title="Shop">
      <RootStyle>{!shopper ? <GetShoppersInfo /> : <ShoppingContainer />}</RootStyle>
    </Page>
  );
}
