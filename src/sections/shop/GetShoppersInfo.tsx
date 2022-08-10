import { Alert, Box, Button, Grid, Stack, Typography } from '@mui/material';
import React, { useState } from 'react';
import { InputReservationNumber } from './InputReservationNumber';
import { ShopperInfoForm } from './ShopperInfoForm';
import Image from '../../components/Image';
import Logo from '../../assets/compressed-logo.png';

export const GetShoppersInfo = () => {
  const [showReservationCode, setShowReservationCode] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  const onToggleShowReservation = () => {
    setShowReservationCode((oldState) => !oldState);
    setError('');
  };

  return (
    <Grid
      container
      justifyContent="center"
      alignItems="center"
      alignContent="center"
      sx={{ p: 3, height: '100%', width: '100%', mt: showReservationCode ? 0 : 12 }}
    >
      <Stack
        direction="row"
        alignItems="center"
        justifyContent={showReservationCode ? 'center' : 'space-between'}
        sx={{ width: '100%' }}
      >
        <Box>
          <Typography variant="h4" gutterBottom>
            Welcome!
          </Typography>
          <Typography sx={{ color: 'text.secondary' }}>
            {showReservationCode ? 'Input shopping code below.' : 'Enter your info below'}
          </Typography>
        </Box>
        <Image disabledEffect src={Logo} sx={{ width: 50, height: 50 }} />
      </Stack>
      <Grid sx={{ width: '100%', mt: 4 }}>
        {showReservationCode ? <InputReservationNumber setError={setError} /> : <ShopperInfoForm />}
      </Grid>

      <Grid container justifyContent="center" sx={{ width: '100%' }}>
        {error && (
          <Alert sx={{ mt: 3, width: '90%' }} severity="error">
            {error}
          </Alert>
        )}
        <Grid sx={{ mt: 3 }} textAlign="center">
          <Typography>
            {showReservationCode ? "Don't have a shopping code?" : 'Already have a shopping code?'}
          </Typography>
          <Button onClick={onToggleShowReservation}>
            {showReservationCode ? 'Create an account' : 'Input Code'}
          </Button>
        </Grid>
      </Grid>
    </Grid>
  );
};
