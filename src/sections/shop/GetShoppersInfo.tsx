import { Alert, Box, Button, Grid, Stack, Typography } from '@mui/material';
import React, { useState } from 'react';
import { InputReservationNumber } from './InputReservationNumber';
import { ShopperInfoForm } from './ShopperInfoForm';
import Image from '../../components/Image';
import Logo from '../../assets/compressed-logo.png';

interface GetShoppersInfoProps {
  setShowInput: React.Dispatch<React.SetStateAction<boolean>>;
}

export const GetShoppersInfo: React.FC<GetShoppersInfoProps> = (props) => {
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
      sx={{ p: 3, height: '100%', width: '100%', mt: showReservationCode ? 0 : 5 }}
    >
      <Stack direction="row" alignItems="center" justifyContent="center" sx={{ width: '100%' }}>
        <Box>
          <Typography variant="h4" gutterBottom>
            Welcome!
          </Typography>
          <Typography sx={{ color: 'text.secondary' }}>
            {showReservationCode ? 'Input reservation code below.' : 'Enter your info below'}
          </Typography>
        </Box>
        <Image disabledEffect src={Logo} sx={{ width: 50, height: 50 }} />
      </Stack>
      <Grid sx={{ width: '100%', mt: 4 }}>
        {showReservationCode ? (
          <InputReservationNumber setShowInput={props.setShowInput} setError={setError} />
        ) : (
          <ShopperInfoForm setShowInput={props.setShowInput} />
        )}
      </Grid>

      <Grid container justifyContent="center" sx={{ width: '100%' }}>
        {error && (
          <Alert sx={{ mt: 3, width: '90%' }} severity="error">
            {error}
          </Alert>
        )}
        <Grid sx={{ mt: 3 }} textAlign="center">
          <Typography>
            {showReservationCode ? "Don't have a reservation?" : 'Already have a reservation?'}
          </Typography>
          <Button onClick={onToggleShowReservation}>
            {showReservationCode ? 'Start Shopping' : 'Input Code'}
          </Button>
        </Grid>
      </Grid>
    </Grid>
  );
};
