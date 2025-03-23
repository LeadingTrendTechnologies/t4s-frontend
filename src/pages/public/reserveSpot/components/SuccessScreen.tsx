import { Grid, Typography } from '@mui/material';
import { Trans, useTranslation } from 'react-i18next';
import SuccessPng from 'src/assets/success.png';

export const SuccessScreen = () => {
  const { t } = useTranslation(['reservation']);
  return (
    <Grid container flexDirection="column" alignItems="center" alignContent="center">
      <Grid>
        <img src={SuccessPng} height={150} alt="Success" />
      </Grid>

      <Typography sx={{ mt: 2 }} textAlign="center" variant="h3">
        {t('reservation:reserveSpot.success.title')}
      </Typography>
      <Typography sx={{ mt: 1 }} textAlign="center" variant="h6">
        <Trans
          i18nKey="reservation:reserveSpot.success.description"
          components={{ BreakComponent: <br /> }}
        />
      </Typography>
    </Grid>
  );
};
