import { Box, Stack, Typography } from '@mui/material';
import React from 'react';
import Image from '../../components/Image';
import Logo from '../../assets/compressed-logo.png';
import { VerifyCodeForm } from '../auth/verify-code';

export const InputReservationNumber = () => {
  return (
    <>
      <Stack direction="row" alignItems="center">
        <Box sx={{ flexGrow: 1 }}>
          <Typography variant="h4" gutterBottom>
            Welcome
          </Typography>
          <Typography sx={{ color: 'text.secondary' }}>Input 4 digit code below.</Typography>
        </Box>
        <Image disabledEffect src={Logo} sx={{ width: 50, height: 50 }} />
      </Stack>
      <Box sx={{ mt: 5 }}>
        <VerifyCodeForm />
      </Box>
    </>
  );
};
