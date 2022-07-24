import { Grid, TextField } from '@mui/material';
import React, { FC } from 'react';
import { BinItem } from 'src/@types/item';
import Iconify from 'src/components/Iconify';

interface UpdateAmountProps {
  item: BinItem;
  decreaseAmount: () => void;
  increaseAmount: () => void;
  amount: string;
  onChange: (event: any) => void;
  error: string;
  showError?: boolean;
}

export const UpdateAmount: FC<UpdateAmountProps> = (props) => {
  const { decreaseAmount, increaseAmount, amount, onChange, error, showError = true } = props;
  return (
    <Grid display="flex" alignItems="center">
      <Iconify
        onClick={decreaseAmount}
        icon={'akar-icons:minus'}
        height={25}
        width={25}
        sx={{
          mb: error ? 6 : 0,
        }}
      />
      <TextField
        size="small"
        variant="standard"
        sx={{ width: '4rem', mx: 2 }}
        value={amount}
        onChange={onChange}
        placeholder="0"
        inputProps={{
          type: 'number',
          min: 0,
          style: { textAlign: 'center' },
        }}
        error={!!error && showError}
        helperText={showError && error}
      />
      <Iconify
        onClick={increaseAmount}
        icon={'akar-icons:plus'}
        height={25}
        width={25}
        sx={{
          mb: error ? 6 : 0,
        }}
      />
    </Grid>
  );
};
