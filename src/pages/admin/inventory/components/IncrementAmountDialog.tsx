import {
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  Grid,
  TextField,
  useMediaQuery,
  useTheme,
} from '@mui/material';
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
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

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
    <Dialog
      onClose={onCancelChange}
      open={open}
      slotProps={{
        paper: { sx: { width: isMobile ? '90%' : '400px' } }
      }}
    >
      <Grid sx={{
        justifyContent: "center"
      }}>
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
            slotProps={{
              htmlInput: { type: 'number' }
            }}
          />
          <Grid
            container
            sx={{
              justifyContent: "center",
              mt: 3
            }}>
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
