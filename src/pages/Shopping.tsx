// @mui
import { styled } from '@mui/material/styles';
import { Grid, Container, Typography } from '@mui/material';
// components
import Page from '../components/Page';
import { ConfirmReservation } from 'src/sections/shop/ConfirmReservation';
import useLocalStorage from 'src/hooks/useLocalStorage';
import { useEffect, useState } from 'react';
// sections

// ----------------------------------------------------------------------

const RootStyle = styled('div')(({ theme }) => ({
  // paddingTop: theme.spacing(8),
  height: '100vh',
  [theme.breakpoints.up('md')]: {
    paddingTop: theme.spacing(11),
  },
}));

// ----------------------------------------------------------------------

export default function Shopping() {
  const [userDetails, setUserDetails] = useLocalStorage('userDetails', 'test');
  const [showInput, setShowInput] = useState(true);

  useEffect(() => {
    setShowInput(!!userDetails);
  }, [userDetails]);

  return (
    <Page title="Shop">
      <RootStyle>{!showInput && <ConfirmReservation />}</RootStyle>
    </Page>
  );
}
