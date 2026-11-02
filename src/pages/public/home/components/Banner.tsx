import { Grid, Link, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import useAddress from 'src/hooks/useAddress';

export const Banner = () => {
  const { link, address } = useAddress();
  const { t } = useTranslation(['home']);

  return (
    <Grid>
      <Grid container justifyContent="center" direction="column" alignItems="center" sx={{ p: 2 }}>
        <Typography textAlign="center" variant="h6" sx={{ fontSize: '0.9rem' }}>
          {t('home:banner.title')}
        </Typography>
        <Link
          target="_blank"
          href={link}
          underline="always"
          textAlign="center"
          variant="h6"
          sx={{ fontSize: '0.9rem', zIndex: '1100', color: 'secondary.main' }}
        >
          {t('home:banner.subtitle', { address })}
        </Link>
      </Grid>
    </Grid>
  );
};
