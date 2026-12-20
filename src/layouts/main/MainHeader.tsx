import { useLocation } from 'react-router';
import { styled, useTheme } from '@mui/material/styles';
import { Box, AppBar, Toolbar, Container } from '@mui/material';
import useOffSetTop from '../../hooks/useOffSetTop';
import useResponsive from '../../hooks/useResponsive';
import cssStyles from '../../utils/cssStyles';
import { HEADER } from '../../config';
import Logo from '../../components/Logo';
import MenuDesktop from './MenuDesktop';
import MenuMobile from './MenuMobile';
import useNavMenu from './MenuConfig';
import { PATH_DASHBOARD, PATH_PAGE } from 'src/routes/paths';
import { isStandaloneDisplay } from 'src/utils/pwaDisplay';
import StandaloneShopControls from './StandaloneShopControls';

const ToolbarStyle = styled(Toolbar)(({ theme }) => ({
  height: HEADER.MOBILE_HEIGHT,
  transition: theme.transitions.create(['height', 'background-color'], {
    easing: theme.transitions.easing.easeInOut,
    duration: theme.transitions.duration.shorter,
  }),
  [theme.breakpoints.up('md')]: {
    height: HEADER.MAIN_DESKTOP_HEIGHT,
  },
}));

const ToolbarShadowStyle = styled('div')(({ theme }) => ({
  left: 0,
  right: 0,
  bottom: 0,
  height: 24,
  zIndex: -1,
  margin: 'auto',
  borderRadius: '50%',
  position: 'absolute',
  width: `calc(100% - 48px)`,
  boxShadow: theme.customShadows.z8,
}));

// ----------------------------------------------------------------------

export default function MainHeader() {
  const isOffset = useOffSetTop(HEADER.MAIN_DESKTOP_HEIGHT);

  const theme = useTheme();

  const { pathname } = useLocation();

  const isDesktop = useResponsive('up', 'md');

  const isHome = pathname === '/';
  const isShopping = pathname === PATH_PAGE.shop;
  const isCheckoutSuccess = pathname === PATH_PAGE.checkoutSuccess;

  const navConfig = useNavMenu();
  const standalone = isStandaloneDisplay();
  const standaloneShopChrome = standalone && (isShopping || isCheckoutSuccess);
  const showLogo = (isDesktop && !isHome) || standaloneShopChrome;

  return (
    <AppBar
      sx={{
        boxShadow: isShopping
          ? '0px 2px 4px -1pxrgba(145, 158, 171, 0.2),0px 4px 5px 0pxrgba(145, 158, 171, 0.14),0px 1px 10px 0pxrgba(145, 158, 171, 0.12)'
          : 0,
        bgcolor: isShopping ? 'white' : 'transparent',
        mt: isHome ? (isDesktop ? 11 : 15) : 0,
        pt: 'env(safe-area-inset-top, 0px)',
      }}
    >
      <ToolbarStyle
        disableGutters
        sx={{
          ...(isOffset && {
            ...cssStyles(theme).bgBlur(),
            height: { md: HEADER.MAIN_DESKTOP_HEIGHT - 16 },
          }),
        }}
      >
        <Container
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          {showLogo && (
            <Logo
              disabledLink={standalone && !standaloneShopChrome}
              to={standaloneShopChrome ? PATH_DASHBOARD.root : '/'}
            />
          )}
          {(isDesktop || standaloneShopChrome) && <Box sx={{ flexGrow: 1 }} />}
          {standaloneShopChrome && <StandaloneShopControls />}
          {!standalone && isDesktop && (
            <MenuDesktop isOffset={isOffset} isHome={isHome} navConfig={navConfig || []} />
          )}
          {!standalone && !isDesktop && (
            <MenuMobile isOffset={isOffset} isHome={isHome} navConfig={navConfig || []} />
          )}
        </Container>
      </ToolbarStyle>

      {isOffset && <ToolbarShadowStyle />}
    </AppBar>
  );
}
