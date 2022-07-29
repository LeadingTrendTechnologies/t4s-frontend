import {
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  Grid,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { title } from 'process';
import React, { FC, useState } from 'react';

interface IncrementAmountDialogProps {
  open: boolean;
  addAmount: boolean;
  bin: string;
  onCancel: () => void;
  onSave: (amount: number, bin: string) => void;
}

export const IncrementAmountDialog: FC<IncrementAmountDialogProps> = (props) => {
  const { open, addAmount, bin, onCancel, onSave } = props;

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.only('sm'));

  const [amount, setAmount] = useState<string>('');

  const onSaveAmount = () => {
    let number = Math.abs(+amount);

    if (!addAmount) {
      number = -number;
    }
    onSave(number, bin);
    onCancelChange();
  };

  const onCancelChange = () => {
    setAmount('');
    onCancel();
  };

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setAmount(event.target.value);
  };

  return (
    <Dialog onClose={onCancelChange} open={open}>
      <Grid justifyContent="center" width={isMobile ? '90%' : '400px'}>
        <DialogTitle sx={{ textAlign: 'center' }}>
          {addAmount ? 'Add' : 'Subtract'} Amount {addAmount ? 'to' : 'from'} {bin}
        </DialogTitle>
        <DialogContent sx={{ mt: 1 }}>
          <TextField
            fullWidth
            sx={{ my: 1 }}
            value={amount}
            label={`Amount to ${addAmount ? 'add' : 'subtract'}`}
            onChange={handleChange}
            inputProps={{ type: 'number' }}
          />
          <Grid sx={{ mt: 3 }} container justifyContent="center">
            <Button onClick={onCancelChange} variant="contained" sx={{ mr: 3 }}>
              Cancel
            </Button>
            <Button disabled={!amount} onClick={onSaveAmount} variant="contained">
              {addAmount ? 'Add' : 'Subtract'}
            </Button>
          </Grid>
        </DialogContent>
      </Grid>
    </Dialog>
  );
};
