import styled from '@emotion/styled';
import { Alert, Grid, Typography } from '@mui/material';
import React, { FC } from 'react';
import { SelectTime } from '../SelectTime';
import { useTranslation } from 'react-i18next';
import { AvailableSpots } from 'src/@types/calendar';

const InfoContainer = styled(Grid)(({ theme }) => ({
  maxWidth: '100%',
}));

interface SecondStepProps {
  spots: AvailableSpots;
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
}) => {
  const { t } = useTranslation(['reservation']);

  return (
    <Grid sx={{ mt: 3 }}>
      <InfoContainer sx={{ mt: 2 }}>
        <Typography variant="h6">{t('reservation:reserveSpot.secondStep.title')}</Typography>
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
};
