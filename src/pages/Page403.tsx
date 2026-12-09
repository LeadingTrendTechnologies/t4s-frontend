import { m } from 'framer-motion';
import { Link as RouterLink, useNavigate } from 'react-router';
// @mui
import { styled } from '@mui/material/styles';
import { Box, Button, Typography, Container, Stack } from '@mui/material';
// hooks
import useAuth from '../hooks/useAuth';
// routes
import { PATH_AUTH } from '../routes/paths';
// components
import Page from '../components/Page';
import Iconify from '../components/Iconify';
import { MotionContainer, varBounce } from '../components/animate';

// ----------------------------------------------------------------------

const RootStyle = styled('div')(({ theme }) => ({
  display: 'flex',
  height: '100%',
  alignItems: 'center',
  paddingTop: theme.spacing(15),
  paddingBottom: theme.spacing(10),
}));

// ----------------------------------------------------------------------

export default function Page403() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate(PATH_AUTH.login, { replace: true });
  };

  return (
    <Page title="403 Forbidden" sx={{ height: 1 }}>
      <RootStyle>
        <Container component={MotionContainer}>
          <Box sx={{ maxWidth: 480, margin: 'auto', textAlign: 'center' }}>
            <m.div variants={varBounce().in}>
              <Typography variant="h3" sx={{
                marginBottom: "16px"
              }}>
                403 Forbidden
              </Typography>
            </m.div>
            <Typography sx={{ color: 'text.secondary' }}>
              Your account has not been given access to this area. Please contact an administrator
              if you believe this is a mistake.
            </Typography>

            <m.div variants={varBounce().in}>
              <Iconify
                icon="eva:lock-fill"
                sx={{ width: 160, height: 160, my: { xs: 5, sm: 10 }, color: 'primary.main' }}
              />
            </m.div>

            <Stack direction="row" spacing={2} sx={{
              justifyContent: "center"
            }}>
              <Button to="/" size="large" variant="contained" component={RouterLink}>
                Go to Home
              </Button>
              <Button size="large" variant="outlined" onClick={handleLogout}>
                Log Out
              </Button>
            </Stack>
          </Box>
        </Container>
      </RootStyle>
    </Page>
  );
}
