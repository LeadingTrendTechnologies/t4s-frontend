import { Grid, MenuItem, TextField } from '@mui/material';
import React, { FC } from 'react';

interface SelectTimeProps {
  spots: string[];
  setSelectedTime: React.Dispatch<React.SetStateAction<string>>;
  selectedTime: string;
}

export const SelectTime: FC<SelectTimeProps> = ({ spots, setSelectedTime, selectedTime }) => {
  const onChange = (e: any) => {
    setSelectedTime(e.target.value);
  };
  return (
    <Grid sx={{ mt: 2 }}>
      <TextField onChange={onChange} value={selectedTime} select fullWidth label="Select a time">
        {spots.map((spot: string) => (
          <MenuItem key={spot} value={spot}>
            {spot}
          </MenuItem>
        ))}
      </TextField>
    </Grid>
  );
};
