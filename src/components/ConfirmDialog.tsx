import { Button, Dialog, DialogContent, DialogTitle, Grid, Typography } from '@mui/material';
import React, { FC } from 'react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  subtitle: string;
  confirmButtonText: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export const ConfirmDialog: FC<ConfirmDialogProps> = ({
  open,
  onCancel,
  onConfirm,
  title,
  subtitle,
  confirmButtonText,
}) => {
  return (
    <Dialog onClose={onCancel} open={open}>
      <Grid justifyContent="center">
        <DialogTitle sx={{ textAlign: 'center' }}>{title}</DialogTitle>
        <DialogContent sx={{ mt: 1 }}>
          <Typography textAlign="center">{subtitle}</Typography>
          <Grid sx={{ mt: 3 }} container justifyContent="center">
            <Button onClick={onCancel} variant="contained" sx={{ mr: 3 }}>
              Cancel
            </Button>
            <Button onClick={onConfirm} variant="contained">
              {confirmButtonText}
            </Button>
          </Grid>
        </DialogContent>
      </Grid>
    </Dialog>
  );
};
