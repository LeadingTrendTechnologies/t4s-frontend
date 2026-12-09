import { useSnackbar } from 'notistack';
import { useNavigate } from 'react-router';
// @mui
import { Box, Tooltip } from '@mui/material';
// routes
import { PATH_AUTH } from '../../../routes/paths';
// hooks
import useAuth from '../../../hooks/useAuth';
import useIsMountedRef from '../../../hooks/useIsMountedRef';
// components
import Iconify from '../../../components/Iconify';
import {
  ListItemIconStyle,
  ListItemStyle,
  ListItemTextStyle,
} from '../../../components/nav-section/vertical/style';
import appIcons from '../../../appIcons';

// ----------------------------------------------------------------------

type Props = {
  isCollapse: boolean | undefined;
};

export default function NavbarLogout({ isCollapse }: Props) {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const isMountedRef = useIsMountedRef();
  const { enqueueSnackbar } = useSnackbar();

  const handleLogout = async () => {
    try {
      await logout();
      navigate(PATH_AUTH.login, { replace: true });
    } catch (error) {
      console.error(error);
      if (isMountedRef.current) {
        enqueueSnackbar('Unable to logout!', { variant: 'error' });
      }
    }
  };

  return (
    <Box sx={{ px: 2, pt: 1, pb: 2 }}>
      <Tooltip title={isCollapse ? 'Logout' : ''} placement="right">
        <ListItemStyle onClick={handleLogout} aria-label="Logout" sx={{ mb: 0 }}>
          <ListItemIconStyle>
            <Iconify icon={appIcons.logout} />
          </ListItemIconStyle>
          <ListItemTextStyle disableTypography primary="Logout" isCollapse={isCollapse} />
        </ListItemStyle>
      </Tooltip>
    </Box>
  );
}
