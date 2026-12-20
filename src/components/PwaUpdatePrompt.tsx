import { Button } from '@mui/material';
import { useSnackbar } from 'notistack';
import { useContext, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { registerSW } from 'virtual:pwa-register';
import { ShoppingContext } from 'src/contexts/ShoppingContext';
import { isShopTimerActive } from 'src/utils/pwaDisplay';

export default function PwaUpdatePrompt() {
  const { t } = useTranslation(['common']);
  const { timer } = useContext(ShoppingContext);
  const { enqueueSnackbar, closeSnackbar } = useSnackbar();
  const updateServiceWorker = useRef<((reloadPage?: boolean) => Promise<void>) | null>(null);
  const snackbarKey = useRef<string | number | null>(null);
  const [needRefresh, setNeedRefresh] = useState(false);
  const shopActive = isShopTimerActive(timer);

  useEffect(() => {
    updateServiceWorker.current = registerSW({
      immediate: true,
      onNeedRefresh() {
        setNeedRefresh(true);
      },
    });
  }, []);

  useEffect(() => {
    if (snackbarKey.current != null) {
      closeSnackbar(snackbarKey.current);
      snackbarKey.current = null;
    }

    if (!needRefresh || shopActive) {
      return undefined;
    }

    snackbarKey.current = enqueueSnackbar(t('common:pwa.updateAvailable'), {
      variant: 'info',
      persist: true,
      action: () => (
        <Button
          color="inherit"
          size="small"
          onClick={() => {
            void updateServiceWorker.current?.(true);
          }}
        >
          {t('common:pwa.reload')}
        </Button>
      ),
    });

    return () => {
      if (snackbarKey.current != null) {
        closeSnackbar(snackbarKey.current);
        snackbarKey.current = null;
      }
    };
  }, [closeSnackbar, enqueueSnackbar, needRefresh, shopActive, t]);

  return null;
}
