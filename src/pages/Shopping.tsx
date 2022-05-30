// @mui
import { styled } from '@mui/material/styles';
import { Grid, Container, Typography } from '@mui/material';
// components
import Page from '../components/Page';
import { GetShoppersInfo } from 'src/sections/shop/GetShoppersInfo';
import useLocalStorage from 'src/hooks/useLocalStorage';
import { useState } from 'react';
import { ShoppingContainer } from 'src/sections/shop/ShoppingContainer';
// sections

// ----------------------------------------------------------------------

const RootStyle = styled('div')(({ theme }) => ({
  height: '100vh',
  [theme.breakpoints.up('md')]: {
    paddingTop: theme.spacing(11),
  },
}));

// ----------------------------------------------------------------------

export default function Shopping() {
  const [userDetails, setUserDetails] = useLocalStorage('userDetails');
  const [showInput, setShowInput] = useState<boolean>(!userDetails);

  return (
    <Page title="Shop">
      <RootStyle>
        {showInput ? <GetShoppersInfo setShowInput={setShowInput} /> : <ShoppingContainer />}
      </RootStyle>
    </Page>
  );
}
