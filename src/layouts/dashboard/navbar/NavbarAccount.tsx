import { Link as RouterLink } from 'react-router-dom';
// @mui
import { styled } from '@mui/material/styles';
import { Box, Link, Typography } from '@mui/material';
// routes
import { PATH_DASHBOARD } from '../../../routes/paths';
// hooks
import useAuth from '../../../hooks/useAuth';
import usePermissions from '../../../hooks/usePermissions';
// components
import MyAvatar from '../../../components/MyAvatar';

// ----------------------------------------------------------------------

const RootStyle = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  padding: theme.spacing(2, 2.5),
  borderRadius: Number(theme.shape.borderRadius) * 1.5,
  backgroundColor: theme.palette.grey[500_12],
  transition: theme.transitions.create('opacity', {
    duration: theme.transitions.duration.shorter,
  }),
}));

// ----------------------------------------------------------------------

type Props = {
  isCollapse: boolean | undefined;
};

export default function NavbarAccount({ isCollapse }: Props) {
  const { user } = useAuth();
  const { isDirector } = usePermissions();

  const nameParts = String(user?.name ?? '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const firstName = user?.given_name || nameParts[0] || '';
  const lastName = user?.family_name || nameParts.slice(1).join(' ');
  const displayName = [firstName, lastName].filter(Boolean).join(' ');
  const group = (user?.groups ?? []).join(', ');

  return (
    <Link
      underline="none"
      color="inherit"
      component={RouterLink}
      to={isDirector ? PATH_DASHBOARD.transaction.list : PATH_DASHBOARD.general.settings}
    >
      <RootStyle
        sx={{
          ...(isCollapse && {
            bgcolor: 'transparent',
          }),
        }}
      >
        <MyAvatar />

        <Box
          sx={{
            ml: 2,
            transition: (theme) =>
              theme.transitions.create('width', {
                duration: theme.transitions.duration.shorter,
              }),
            ...(isCollapse && {
              ml: 0,
              width: 0,
            }),
          }}
        >
          <Typography variant="subtitle2" noWrap>
            {displayName}
          </Typography>
          {group && (
            <Typography variant="body2" noWrap sx={{ color: 'text.secondary' }}>
              {group}
            </Typography>
          )}
        </Box>
      </RootStyle>
    </Link>
  );
}
