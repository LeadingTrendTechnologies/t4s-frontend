import { Grid, Typography } from '@mui/material';
import { Trans, useTranslation } from 'react-i18next';
import SuccessPng from 'src/assets/success.png';

export const SuccessScreen = () => {
  const { t } = useTranslation(['reservation']);
  return (
    <Grid
      container
      sx={{
        flexDirection: "column",
        alignItems: "center",
        alignContent: "center"
      }}>
      <Grid>
        <img src={SuccessPng} height={150} alt="Success" />
      </Grid>

      <Typography
        variant="h3"
        sx={{
          textAlign: "center",
          mt: 2
        }}>
        {t('reservation:reserveSpot.success.title')}
      </Typography>
      <Typography
        variant="h6"
        sx={{
          textAlign: "center",
          mt: 1
        }}>
        <Trans
          i18nKey="reservation:reserveSpot.success.description"
          components={{ BreakComponent: <br /> }}
        />
      </Typography>
    </Grid>
  );
};
