import { LoadingButton } from '@mui/lab';
import { Button, Dialog, DialogContent, DialogTitle, Grid, Typography } from '@mui/material';
import { FC } from 'react';

interface ConfirmDeleteTransactionProps {
  open: boolean;
  onCancel: () => void;
  onDelete: () => void;
  isDeleting: boolean;
}

export const ConfirmDeleteTransaction: FC<ConfirmDeleteTransactionProps> = ({
  open,
  onCancel,
  onDelete,
  isDeleting,
}) => (
  <Dialog onClose={onCancel} open={open}>
    <Grid sx={{
      justifyContent: "center"
    }}>
      <DialogTitle sx={{ textAlign: 'center' }}>Delete Transaction</DialogTitle>
      <DialogContent sx={{ mt: 1 }}>
        <Typography sx={{
          textAlign: "center"
        }}>
          Are you sure you want to delete this transaction?
        </Typography>
        <Grid
          container
          sx={{
            justifyContent: "center",
            mt: 3
          }}>
          <Button onClick={onCancel} variant="contained" sx={{ mr: 3 }}>
            Cancel
          </Button>
          <LoadingButton loading={isDeleting} onClick={onDelete} variant="contained">
            Delete
          </LoadingButton>
        </Grid>
      </DialogContent>
    </Grid>
  </Dialog>
);
