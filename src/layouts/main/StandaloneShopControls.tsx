import { useContext } from 'react';
import { Link as RouterLink, useLocation } from 'react-router';
import { Button, Stack, Typography } from '@mui/material';
import { IconButtonAnimate } from 'src/components/animate';
import Iconify from 'src/components/Iconify';
import { ShoppingContext } from 'src/contexts/ShoppingContext';
import useCountdown from 'src/hooks/useCountdown';
import { PATH_DASHBOARD, PATH_PAGE } from 'src/routes/paths';
import appIcons from 'src/appIcons';

export default function StandaloneShopControls() {
  const { pathname } = useLocation();
  const { timer, toggleScanner, showScanner } = useContext(ShoppingContext);
  const { minutes, seconds } = useCountdown(timer ? new Date(timer) : new Date(0));
  const isShop = (pathname.replace(/\/$/, '') || '/') === PATH_PAGE.shop;

  return (
    <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
      <Button component={RouterLink} to={PATH_DASHBOARD.root} color="inherit">
        Admin
      </Button>
      {isShop && timer && (
        <>
          <Typography aria-label={`Time remaining ${minutes}:${seconds}`}>
            {minutes}:{seconds}
          </Typography>
          {!showScanner && (
            <IconButtonAnimate
              aria-label="Scan bin"
              onClick={() => toggleScanner(true)}
              size="large"
              color="primary"
              id="scan-bin-button"
            >
              <Iconify icon={appIcons.qrCode} />
            </IconButtonAnimate>
          )}
        </>
      )}
    </Stack>
  );
}
