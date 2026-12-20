import { useLayoutEffect, useRef } from 'react';
import { Link as RouterLink } from 'react-router';
import { Button, Container, Link, Paper, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import storageKeys from 'src/constants/storageKeys';
import { PATH_PAGE } from 'src/routes/paths';

export const COOKIE_BAR_HEIGHT = '--cookie-bar-height';

export function hasAcceptedCookieConsent() {
  try {
    return localStorage.getItem(storageKeys.cookieConsent) === 'accepted';
  } catch {
    return false;
  }
}

export function acceptCookieConsent() {
  localStorage.setItem(storageKeys.cookieConsent, 'accepted');
  document.documentElement.style.removeProperty(COOKIE_BAR_HEIGHT);
}

interface CookieConsentProps {
  open: boolean;
  onAccept: () => void;
}

export default function CookieConsent({ open, onAccept }: CookieConsentProps) {
  const { t } = useTranslation('cookieConsent');
  const barRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const node = barRef.current;
    if (!open || !node) {
      document.documentElement.style.removeProperty(COOKIE_BAR_HEIGHT);
      return undefined;
    }

    const apply = () => {
      document.documentElement.style.setProperty(COOKIE_BAR_HEIGHT, `${node.offsetHeight}px`);
    };

    apply();
    const observer = new ResizeObserver(apply);
    observer.observe(node);

    return () => {
      observer.disconnect();
      document.documentElement.style.removeProperty(COOKIE_BAR_HEIGHT);
    };
  }, [open]);

  if (!open) {
    return null;
  }

  return (
    <Paper
      ref={barRef}
      component="aside"
      aria-label={t('notice')}
      elevation={8}
      square
      sx={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: (theme) => theme.zIndex.snackbar,
        pt: 2,
        pb: 'calc(16px + env(safe-area-inset-bottom, 0px))',
      }}
    >
      <Container>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={2}
          sx={{ alignItems: { sm: 'center' } }}
        >
          <Typography variant="body2" sx={{ flex: 1 }}>
            {t('message')}{' '}
            <Link component={RouterLink} to={PATH_PAGE.cookiePolicy}>
              {t('learnMore')}
            </Link>
          </Typography>
          <Button variant="contained" onClick={onAccept} sx={{ flexShrink: 0 }}>
            {t('accept')}
          </Button>
        </Stack>
      </Container>
    </Paper>
  );
}
