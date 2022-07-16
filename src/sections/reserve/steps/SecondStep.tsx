import styled from '@emotion/styled';
import { Alert, Grid, Typography } from '@mui/material';
import React, { FC } from 'react';
import { SelectTime } from '../SelectTime';

const InfoContainer = styled(Grid)(({ theme }) => ({
  maxWidth: '100%',
}));

interface SecondStepProps {
  spots: string[];
  setSelectedTime: React.Dispatch<React.SetStateAction<string>>;
  selectedTime: string;
  message: string;
  gotInfoSuccessfully: boolean;
}

export const SecondStep: FC<SecondStepProps> = ({
  spots,
  setSelectedTime,
  selectedTime,
  gotInfoSuccessfully,
  message,
}) => (
  <Grid sx={{ mt: 3 }}>
    <InfoContainer sx={{ mt: 2 }}>
      <Typography variant="h6">Reserve a time!</Typography>
      <SelectTime spots={spots} setSelectedTime={setSelectedTime} selectedTime={selectedTime} />
      {message && (
        <Alert
          sx={{ mt: 2, maxWidth: '600px' }}
          severity={gotInfoSuccessfully ? 'success' : 'error'}
        >
          {message}
        </Alert>
      )}
    </InfoContainer>
  </Grid>
);
