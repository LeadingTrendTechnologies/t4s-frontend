import { Button, Grid, Typography } from '@mui/material';
import React, { useState } from 'react';
import useLocalStorage from 'src/hooks/useLocalStorage';
import { InputReservationNumber } from './InputReservationNumber';

export const ConfirmReservation = () => {
  const [showReservationCode, setShowReservationCode] = useState<boolean>(true);
  const [userDetails, setUserDetails] = useLocalStorage('userDetails');

  const onToggleShowReservation = () => {
    setShowReservationCode((oldState) => !oldState);
    setUserDetails('test');
  };

  return (
    <Grid
      container
      justifyContent="center"
      alignItems="center"
      alignContent="center"
      sx={{ p: 3, height: '100%', width: '100%' }}
    >
      {showReservationCode ? (
        <>
          <InputReservationNumber />
          <Grid sx={{ mt: 3 }} textAlign="center">
            <Typography>Don't have a reservation?</Typography>
            <Button onClick={onToggleShowReservation}>Start Shopping</Button>
          </Grid>
        </>
      ) : (
        <>
          <Grid sx={{ mt: 3 }} textAlign="center">
            <Typography>Already have a reservation?</Typography>
            <Button onClick={onToggleShowReservation}>Input Code</Button>
          </Grid>
        </>
      )}
    </Grid>
  );
};
