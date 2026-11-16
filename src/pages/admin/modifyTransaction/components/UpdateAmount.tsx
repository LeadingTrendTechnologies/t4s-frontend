import { Button, Grid, TextField } from '@mui/material';
import { FC } from 'react';
import Iconify from 'src/components/Iconify';
import appIcons from 'src/appIcons';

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
    <Grid
      sx={{
        display: "flex",
        alignItems: "center"
      }}>
      <Button sx={{ mr: -1, minWidth: 'auto' }} onClick={decreaseAmount}>
        <Iconify
          color="black"
          icon={appIcons.minus}
          height={27}
          width={27}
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
        error={!!error}
        helperText={error}
        slotProps={{
          htmlInput: {
            type: 'number',
            min: 0,
            style: { textAlign: 'center' },
          }
        }}
      />
      <Button sx={{ ml: -1, minWidth: 'auto' }} onClick={increaseAmount}>
        <Iconify
          icon={appIcons.plus}
          color="black"
          height={27}
          width={27}
          sx={{
            mb: error ? 6 : 0,
          }}
        />
      </Button>
    </Grid>
  );
};
