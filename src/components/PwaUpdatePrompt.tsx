import { Button } from '@mui/material';
import { useSnackbar } from 'notistack';
import { useContext, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { registerSW } from 'virtual:pwa-register';
import { ShoppingContext } from 'src/contexts/ShoppingContext';
import { isShopTimerActive, isStandaloneDisplay } from 'src/utils/pwaDisplay';

export default function PwaUpdatePrompt() {
  const { t } = useTranslation(['common']);
  const { timer } = useContext(ShoppingContext);
  const { enqueueSnackbar, closeSnackbar } = useSnackbar();
  const updateServiceWorker = useRef<((reloadPage?: boolean) => Promise<void>) | null>(null);
  const snackbarKey = useRef<string | number | null>(null);
  const registrationRef = useRef<ServiceWorkerRegistration | undefined>(undefined);
  const applyingUpdate = useRef(false);
  const [needRefresh, setNeedRefresh] = useState(false);
  const shopActive = isShopTimerActive(timer);
  const standalone = isStandaloneDisplay();

  useEffect(() => {
    updateServiceWorker.current = registerSW({
      immediate: true,
      onNeedRefresh() {
        setNeedRefresh(true);
      },
      onRegisteredSW(_swScriptUrl, registration) {
        registrationRef.current = registration;
      },
    });

    if (!isStandaloneDisplay()) {
      return undefined;
    }

    const checkForUpdate = () => {
      if (document.visibilityState === 'visible') {
        void registrationRef.current?.update();
      }
    };

    document.addEventListener('visibilitychange', checkForUpdate);
    return () => {
      document.removeEventListener('visibilitychange', checkForUpdate);
    };
  }, []);

  useEffect(() => {
    if (snackbarKey.current != null) {
      closeSnackbar(snackbarKey.current);
      snackbarKey.current = null;
    }

    if (!needRefresh || shopActive) {
      return undefined;
    }

    if (!standalone) {
      if (!applyingUpdate.current) {
        applyingUpdate.current = true;
        void updateServiceWorker.current?.(true);
      }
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
  }, [closeSnackbar, enqueueSnackbar, needRefresh, shopActive, standalone, t]);

  return null;
}
