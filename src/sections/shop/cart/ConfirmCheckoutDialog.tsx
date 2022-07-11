import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from '@mui/material';
import React, { FC, useEffect, useState } from 'react';

interface ConfirmCheckoutDialogProps {
  open: boolean;
  onClick: (save: boolean) => void;
}

export const ConfirmCheckoutDialog: FC<ConfirmCheckoutDialogProps> = (props) => {
  const { open, onClick } = props;

  return (
    <Dialog open={open}>
      <DialogTitle sx={{ pb: 1 }}>Checkout</DialogTitle>
      <DialogContent sx={{ pb: 0 }}>
        <DialogContentText>Are you sure you want to checkout?</DialogContentText>
      </DialogContent>
      <DialogActions sx={{ pt: 0 }}>
        <Button color="secondary" onClick={() => onClick(false)}>
          Cancel
        </Button>
        <Button onClick={() => onClick(true)}>Checkout</Button>
      </DialogActions>
    </Dialog>
  );
};
