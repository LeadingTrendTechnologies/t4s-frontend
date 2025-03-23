import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from '@mui/material';
import { FC } from 'react';
import { useTranslation } from 'react-i18next';

interface ConfirmCheckoutDialogProps {
  open: boolean;
  onClick: (save: boolean) => void;
}

export const ConfirmCheckoutDialog: FC<ConfirmCheckoutDialogProps> = (props) => {
  const { open, onClick } = props;
  const { t } = useTranslation(['common', 'shopping']);

  return (
    <Dialog open={open}>
      <DialogTitle sx={{ pb: 1 }}>{t('shopping:shoppingCart.checkout')}</DialogTitle>
      <DialogContent sx={{ pb: 0 }}>
        <DialogContentText>{t('shopping:shoppingCart.confirmCheckout')}</DialogContentText>
      </DialogContent>
      <DialogActions sx={{ pt: 0 }}>
        <Button color="secondary" onClick={() => onClick(false)}>
          {t('common:cancel')}
        </Button>
        <Button onClick={() => onClick(true)}>{t('shopping:shoppingCart.checkout')}</Button>
      </DialogActions>
    </Dialog>
  );
};
