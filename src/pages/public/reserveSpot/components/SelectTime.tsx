import { Grid, MenuItem, TextField } from '@mui/material';
import React, { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { AvailableSpots } from 'src/@types/calendar';

interface SelectTimeProps {
  spots: AvailableSpots;
  setSelectedTime: React.Dispatch<React.SetStateAction<string>>;
  selectedTime: string;
}

export const SelectTime: FC<SelectTimeProps> = ({ spots, setSelectedTime, selectedTime }) => {
  const { t } = useTranslation(['reservation']);

  const onChange = (e: any) => {
    setSelectedTime(e.target.value);
  };

  return (
    <Grid sx={{ mt: 2 }}>
      <TextField
        onChange={onChange}
        value={selectedTime}
        select
        fullWidth
        label={t('reservation:reserveSpot.secondStep.selectTime')}
      >
        {Object.entries(spots).map(([key, value]: [string, number]) => (
          <MenuItem key={key} value={key}>
            {`${key} (${value === 9 ? '1 spot left' : `${10 - value} spots left`})`}
          </MenuItem>
        ))}
      </TextField>
    </Grid>
  );
};
