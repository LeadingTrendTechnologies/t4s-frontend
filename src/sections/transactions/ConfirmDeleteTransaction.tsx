import { Button, Dialog, DialogContent, DialogTitle, Grid, Typography } from '@mui/material';
import React, { FC } from 'react';

interface ConfirmDeleteTransactionProps {
  open: boolean;
  onCancel: () => void;
  onDelete: () => void;
}

export const ConfirmDeleteTransaction: FC<ConfirmDeleteTransactionProps> = ({
  open,
  onCancel,
  onDelete,
}) => {
  return (
    <Dialog onClose={onCancel} open={open}>
      <Grid justifyContent="center">
        <DialogTitle sx={{ textAlign: 'center' }}>Delete Transaction</DialogTitle>
        <DialogContent sx={{ mt: 1 }}>
          <Typography textAlign="center">
            Are you sure you want to delete this transaction?
          </Typography>
          <Grid sx={{ mt: 3 }} container justifyContent="center">
            <Button onClick={onCancel} variant="contained" sx={{ mr: 3 }}>
              Cancel
            </Button>
            <Button onClick={onDelete} variant="contained">
              Delete
            </Button>
          </Grid>
        </DialogContent>
      </Grid>
    </Dialog>
  );
};
