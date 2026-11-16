import { capitalCase } from 'change-case';
import { styled } from '@mui/material/styles';
import { Box, Stack, Tooltip, Container, Typography } from '@mui/material';
import useAuth from '../../hooks/useAuth';
import Page from '../../components/Page';
import { useTranslation } from 'react-i18next';
import LoginForm from './components/LoginForm';

const RootStyle = styled('div')(({ theme }) => ({
  [theme.breakpoints.up('md')]: {
    display: 'flex',
  },
}));

const ContentStyle = styled('div')(({ theme }) => ({
  maxWidth: 480,
  margin: 'auto',
  display: 'flex',
  minHeight: '100vh',
  flexDirection: 'column',
  justifyContent: 'center',
  padding: theme.spacing(12, 0),
}));

export default function Login() {
  const { t } = useTranslation(['common', 'login']);
  const { method } = useAuth();

  return (
    <Page title={t('login:tabTitle')}>
      <RootStyle>
        <Container maxWidth="sm">
          <ContentStyle>
            <Stack
              direction="row"
              sx={{
                alignItems: "center",
                mb: 5
              }}>
              <Box sx={{ flexGrow: 1 }}>
                <Typography variant="h4" gutterBottom>
                  {t('login:title', { name: t('common:name') })}
                </Typography>
                <Typography sx={{ color: 'text.secondary' }}>{t('login:description')}</Typography>
              </Box>

              <Tooltip title={capitalCase(method)} placement="right">
                <Box
                  component="img"
                  src="/images/logo-small.webp"
                  alt="Tools 4 Schools logo"
                  sx={{
                    width: 50,
                    height: 'auto',
                    objectFit: 'contain',
                  }}
                />
              </Tooltip>
            </Stack>

            <LoginForm />
          </ContentStyle>
        </Container>
      </RootStyle>
    </Page>
  );
}
