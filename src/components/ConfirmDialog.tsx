import { LoadingButton } from '@mui/lab';
import { Button, Dialog, DialogContent, DialogTitle, Grid, Typography } from '@mui/material';
import React, { FC, memo } from 'react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  subtitle: string;
  confirmButtonText: string;
  onCancel: () => void;
  onConfirm: () => void;
  confirmButtonLoading?: boolean;
}

const ConfirmDialog: FC<ConfirmDialogProps> = ({
  open,
  onCancel,
  onConfirm,
  title,
  subtitle,
  confirmButtonText,
  confirmButtonLoading = false,
}) => (
  <Dialog onClose={onCancel} open={open}>
    <Grid justifyContent="center">
      <DialogTitle sx={{ textAlign: 'center' }}>{title}</DialogTitle>
      <DialogContent sx={{ mt: 1 }}>
        <Typography textAlign="center">{subtitle}</Typography>
        <Grid sx={{ mt: 3 }} container justifyContent="center">
          <Button onClick={onCancel} variant="contained" sx={{ mr: 3 }}>
            Cancel
          </Button>
          <LoadingButton loading={confirmButtonLoading} onClick={onConfirm} variant="contained">
            {confirmButtonText}
          </LoadingButton>
        </Grid>
      </DialogContent>
    </Grid>
  </Dialog>
);

export const MemoizedConfirmDialog = memo(ConfirmDialog);
