import { Button, Card, CardContent, Stack, Typography } from '@mui/material';
import { useSnackbar } from 'notistack';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getApiErrorMessage, isConnectionError } from 'src/utils/axios';
import { isIosDevice, isStandaloneDisplay } from 'src/utils/pwaDisplay';
import {
  disablePushNotifications,
  enablePushNotifications,
  getCurrentPushSubscription,
  isPushSupported,
} from 'src/utils/pushNotifications';

type PushStatus = 'loading' | 'unsupported' | 'iosInstall' | 'denied' | 'enabled' | 'disabled';

export const PushNotifications = () => {
  const { t } = useTranslation(['common']);
  const { enqueueSnackbar } = useSnackbar();
  const [status, setStatus] = useState<PushStatus>('loading');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      if (!isPushSupported()) {
        if (!cancelled) {
          setStatus(isIosDevice() && !isStandaloneDisplay() ? 'iosInstall' : 'unsupported');
        }
        return;
      }

      if (isIosDevice() && !isStandaloneDisplay()) {
        if (!cancelled) {
          setStatus('iosInstall');
        }
        return;
      }

      if (Notification.permission === 'denied') {
        if (!cancelled) {
          setStatus('denied');
        }
        return;
      }

      try {
        const subscription = await getCurrentPushSubscription();
        if (!cancelled) {
          setStatus(subscription ? 'enabled' : 'disabled');
        }
      } catch {
        if (!cancelled) {
          setStatus('disabled');
        }
      }
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, []);

  const onEnable = async () => {
    setBusy(true);
    try {
      const permission = await enablePushNotifications();
      if (permission !== 'granted') {
        setStatus(permission === 'denied' ? 'denied' : 'disabled');
        return;
      }
      setStatus('enabled');
      enqueueSnackbar(t('common:push.enabledToast'));
    } catch (error: unknown) {
      if (!isConnectionError(error)) {
        enqueueSnackbar(getApiErrorMessage(error, t('common:push.enableError')), {
          variant: 'error',
        });
      }
    } finally {
      setBusy(false);
    }
  };

  const onDisable = async () => {
    setBusy(true);
    try {
      await disablePushNotifications();
      setStatus('disabled');
      enqueueSnackbar(t('common:push.disabledToast'));
    } catch (error: unknown) {
      if (!isConnectionError(error)) {
        enqueueSnackbar(getApiErrorMessage(error, t('common:push.disableError')), {
          variant: 'error',
        });
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card>
      <CardContent>
        <Stack spacing={2} sx={{ maxWidth: 560 }}>
          <Typography variant="h4">{t('common:push.title')}</Typography>
          <Typography variant="body1">{t('common:push.description')}</Typography>
          {status === 'unsupported' && (
            <Typography variant="body2">{t('common:push.unsupported')}</Typography>
          )}
          {status === 'iosInstall' && (
            <Typography variant="body2">{t('common:push.iosInstall')}</Typography>
          )}
          {status === 'denied' && (
            <Typography variant="body2">{t('common:push.denied')}</Typography>
          )}
          {status === 'enabled' && (
            <Typography variant="body2">{t('common:push.enabled')}</Typography>
          )}
          {status === 'disabled' && (
            <Typography variant="body2">{t('common:push.disabled')}</Typography>
          )}
          {(status === 'disabled' || status === 'enabled') && (
            <Button
              variant="contained"
              loading={busy}
              onClick={status === 'enabled' ? onDisable : onEnable}
              sx={{ alignSelf: 'flex-start' }}
            >
              {status === 'enabled' ? t('common:push.disable') : t('common:push.enable')}
            </Button>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
};
