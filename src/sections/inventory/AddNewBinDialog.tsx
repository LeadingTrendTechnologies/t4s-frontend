import {
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  Grid,
  Stack,
  TextField,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import React, { FC, useState } from 'react';

interface AddNewBinDialogProps {
  open: boolean;
  onCancel: () => void;
  onSave: (amount: number, bin: string) => void;
}

export const AddNewBinDialog: FC<AddNewBinDialogProps> = (props) => {
  const { open, onCancel, onSave } = props;

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.only('sm'));

  const [amount, setAmount] = useState<string>('');
  const [bin, setBin] = useState<string>('');

  const onSaveAmount = () => {
    let number = Math.abs(+amount);
    onSave(number, bin.toUpperCase());
    onCancelChange();
  };

  const onCancelChange = () => {
    setAmount('');
    setBin('');
    onCancel();
  };

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setAmount(event.target.value);
  };

  const handleLocationChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setBin(event.target.value);
  };

  return (
    <Dialog onClose={onCancelChange} open={open}>
      <Grid justifyContent="center" width={isMobile ? '90%' : '400px'}>
        <DialogTitle sx={{ textAlign: 'center' }}>Add Item to New Location</DialogTitle>
        <DialogContent sx={{ mt: 1 }}>
          <Stack direction="row">
            <TextField
              sx={{ my: 1, mr: 2 }}
              value={bin}
              label={'Location ID'}
              inputProps={{ style: { textTransform: 'uppercase' } }}
              onChange={handleLocationChange}
            />
            <TextField
              sx={{ my: 1 }}
              value={amount}
              label={'Amount'}
              onChange={handleChange}
              inputProps={{ type: 'number' }}
            />
          </Stack>

          <Grid sx={{ mt: 3 }} container justifyContent="center">
            <Button onClick={onCancelChange} variant="contained" sx={{ mr: 3 }}>
              Cancel
            </Button>
            <Button disabled={!amount} onClick={onSaveAmount} variant="contained">
              Add Location
            </Button>
          </Grid>
        </DialogContent>
      </Grid>
    </Dialog>
  );
};
