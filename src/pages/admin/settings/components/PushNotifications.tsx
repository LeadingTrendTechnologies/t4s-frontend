import {
  Button,
  Card,
  CardContent,
  FormControlLabel,
  Stack,
  Switch,
  Typography,
} from '@mui/material';
import { useSnackbar } from 'notistack';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getApiErrorMessage, isConnectionError } from 'src/utils/axios';
import { isIosDevice, isStandaloneDisplay } from 'src/utils/pwaDisplay';
import {
  disablePushNotifications,
  enablePushNotifications,
  getCurrentPushSubscription,
  getPushPreferences,
  isPushSupported,
  updatePushPreferences,
  type PushPreferences,
} from 'src/utils/pushNotifications';

type PushStatus = 'loading' | 'unsupported' | 'iosInstall' | 'denied' | 'enabled' | 'disabled';

const defaultPreferences: PushPreferences = { contact: true, feedback: true };

export const PushNotifications = () => {
  const { t } = useTranslation(['common']);
  const { enqueueSnackbar } = useSnackbar();
  const [status, setStatus] = useState<PushStatus>('loading');
  const [busy, setBusy] = useState(false);
  const [preferences, setPreferences] = useState<PushPreferences>(defaultPreferences);
  const [savingType, setSavingType] = useState<keyof PushPreferences | null>(null);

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
        if (!subscription) {
          if (!cancelled) {
            setStatus('disabled');
          }
          return;
        }

        if (!cancelled) {
          setStatus('enabled');
        }

        try {
          const saved = await getPushPreferences();
          if (!cancelled) {
            setPreferences(saved);
          }
        } catch (error: unknown) {
          if (!cancelled) {
            setPreferences(defaultPreferences);
            if (!isConnectionError(error)) {
              enqueueSnackbar(getApiErrorMessage(error, t('common:push.preferenceError')), {
                variant: 'error',
              });
            }
          }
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
    // Load once on mount. Translation and snackbar helpers are stable for this card.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onEnable = async () => {
    setBusy(true);
    try {
      const permission = await enablePushNotifications();
      if (permission !== 'granted') {
        setStatus(permission === 'denied' ? 'denied' : 'disabled');
        return;
      }
      setPreferences(defaultPreferences);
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

  const onToggle = async (type: keyof PushPreferences, checked: boolean) => {
    const previous = preferences[type];
    setPreferences((current) => ({ ...current, [type]: checked }));
    setSavingType(type);
    try {
      await updatePushPreferences({ [type]: checked });
    } catch (error: unknown) {
      setPreferences((current) => ({ ...current, [type]: previous }));
      if (!isConnectionError(error)) {
        enqueueSnackbar(getApiErrorMessage(error, t('common:push.preferenceError')), {
          variant: 'error',
        });
      }
    } finally {
      setSavingType(null);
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
          {status === 'enabled' && (
            <Stack>
              <FormControlLabel
                control={
                  <Switch
                    checked={preferences.contact}
                    disabled={savingType !== null}
                    onChange={(_event, checked) => {
                      void onToggle('contact', checked);
                    }}
                  />
                }
                label={t('common:push.contact')}
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={preferences.feedback}
                    disabled={savingType !== null}
                    onChange={(_event, checked) => {
                      void onToggle('feedback', checked);
                    }}
                  />
                }
                label={t('common:push.feedback')}
              />
            </Stack>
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
