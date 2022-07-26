import { Button, Grid, TextField } from '@mui/material';
import React, { FC } from 'react';
import { BinItem } from 'src/@types/item';
import Iconify from 'src/components/Iconify';

interface UpdateAmountProps {
  decreaseAmount: () => void;
  increaseAmount: () => void;
  amount: string;
  onChange: (event: any) => void;
  error?: string;
}

export const UpdateAmount: FC<UpdateAmountProps> = (props) => {
  const { decreaseAmount, increaseAmount, amount, onChange, error } = props;
  return (
    <Grid display="flex" alignItems="center">
      <Button sx={{ mr: -1, minWidth: 'auto' }}>
        <Iconify
          onClick={decreaseAmount}
          color="black"
          icon={'akar-icons:minus'}
          height={24}
          width={24}
          sx={{
            mb: error ? 6 : 0,
          }}
        />
      </Button>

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
        error={!!error}
        helperText={error}
      />
      <Button sx={{ ml: -1, minWidth: 'auto' }}>
        <Iconify
          onClick={increaseAmount}
          icon={'akar-icons:plus'}
          color="black"
          height={24}
          width={24}
          sx={{
            mb: error ? 6 : 0,
          }}
        />
      </Button>
    </Grid>
  );
};
