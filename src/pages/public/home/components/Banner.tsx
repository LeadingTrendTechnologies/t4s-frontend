import { Link, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import useAddress from 'src/hooks/useAddress';

export const Banner = () => {
  const { link, address } = useAddress();
  const { t } = useTranslation(['home']);

  return (
    <Stack>
      <Stack
        sx={{
          justifyContent: "center",
          alignItems: "center",
          p: 2
        }}>
        <Typography
          variant="h6"
          sx={{
            textAlign: "center",
            fontSize: '0.9rem'
          }}>
          {t('home:banner.title')}
        </Typography>
        <Link
          target="_blank"
          href={link}
          underline="always"
          variant="h6"
          sx={{
            textAlign: "center",
            fontSize: '0.9rem',
            zIndex: '1100',
            color: 'secondary.main'
          }}>
          {t('home:banner.subtitle', { address })}
        </Link>
      </Stack>
    </Stack>
  );
};
