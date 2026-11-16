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
      <Grid
        sx={{
          justifyContent: "center",
          width: isMobile ? '90%' : '400px'
        }}>
        <DialogTitle sx={{ textAlign: 'center' }}>Add Item to New Location</DialogTitle>
        <DialogContent sx={{ mt: 1 }}>
          <Stack direction="row">
            <TextField
              sx={{ my: 1, mr: 2 }}
              value={bin}
              label={'Location ID'}
              onChange={handleLocationChange}
              slotProps={{
                htmlInput: { style: { textTransform: 'uppercase' } }
              }}
            />
            <TextField
              sx={{ my: 1 }}
              value={amount}
              label={'Amount'}
              onChange={handleChange}
              slotProps={{
                htmlInput: { type: 'number' }
              }}
            />
          </Stack>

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
              Add Location
            </Button>
          </Grid>
        </DialogContent>
      </Grid>
    </Dialog>
  );
};
