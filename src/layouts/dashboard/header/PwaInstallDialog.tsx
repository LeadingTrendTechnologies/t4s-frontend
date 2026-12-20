import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  List,
  ListItem,
  ListItemText,
  Typography,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { isIosDevice } from 'src/utils/pwaDisplay';

type InstallBrowser =
  | 'chromium'
  | 'edge'
  | 'android'
  | 'androidEdge'
  | 'androidFirefox'
  | 'androidSamsung'
  | 'ios'
  | 'safari'
  | 'firefox'
  | 'edgeIos'
  | 'chromeIos'
  | 'firefoxIos';

const BROWSER_STEP_COUNT: Record<InstallBrowser, number> = {
  chromium: 5,
  edge: 5,
  android: 4,
  androidEdge: 4,
  androidFirefox: 4,
  androidSamsung: 5,
  ios: 6,
  safari: 4,
  firefox: 3,
  edgeIos: 5,
  chromeIos: 5,
  firefoxIos: 5,
};

type Props = {
  open: boolean;
  onClose: () => void;
};

export function getInstallBrowser(): InstallBrowser {
  if (typeof navigator === 'undefined') {
    return 'chromium';
  }

  const ua = navigator.userAgent;

  if (isIosDevice()) {
    if (/EdgiOS/i.test(ua)) {
      return 'edgeIos';
    }

    if (/CriOS/i.test(ua)) {
      return 'chromeIos';
    }

    if (/FxiOS/i.test(ua)) {
      return 'firefoxIos';
    }

    return 'ios';
  }

  if (/android/i.test(ua)) {
    if (/SamsungBrowser/i.test(ua)) {
      return 'androidSamsung';
    }

    if (/EdgA|Edg\//i.test(ua)) {
      return 'androidEdge';
    }

    if (/firefox/i.test(ua)) {
      return 'androidFirefox';
    }

    return 'android';
  }

  if (/firefox|fxios/i.test(ua)) {
    return 'firefox';
  }

  if (/safari/i.test(ua) && !/chrome|crios|chromium|edg/i.test(ua)) {
    return 'safari';
  }

  if (/Edg\//i.test(ua)) {
    return 'edge';
  }

  return 'chromium';
}

export default function PwaInstallDialog({ open, onClose }: Props) {
  const { t } = useTranslation(['common']);
  const currentBrowser = getInstallBrowser();
  const steps = Array.from({ length: BROWSER_STEP_COUNT[currentBrowser] }, (_, index) => index + 1);

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{t('common:pwa.installTitle')}</DialogTitle>
      <DialogContent>
        <Typography sx={{ mb: 2 }}>{t('common:pwa.installIntro')}</Typography>
        <Box sx={{ mb: 2 }}>
          <Typography variant="subtitle1">
            {t(`common:pwa.browsers.${currentBrowser}.title`)}
          </Typography>
          <List dense disablePadding>
            {steps.map((stepNumber) => (
              <ListItem key={stepNumber} disableGutters>
                <ListItemText
                  primary={`${stepNumber}. ${t(`common:pwa.browsers.${currentBrowser}.step${stepNumber}`)}`}
                />
              </ListItem>
            ))}
          </List>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} variant="contained">
          {t('common:pwa.close')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
