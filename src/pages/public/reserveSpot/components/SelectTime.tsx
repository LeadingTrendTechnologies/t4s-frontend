import { Grid, MenuItem, TextField } from '@mui/material';
import React, { FC } from 'react';
import { useTranslation } from 'react-i18next';

interface SelectTimeProps {
  spots: string[];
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
        {spots.map((spot: string) => (
          <MenuItem key={spot} value={spot}>
            {spot}
          </MenuItem>
        ))}
      </TextField>
    </Grid>
  );
};
