import { Alert, Box, Button, Grid, Stack, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { prefetchShoppingContainer } from '../loadShoppingContainer';
import { InputReservationNumber } from './InputReservationNumber';
import { ShopperInfoForm } from './ShopperInfoForm';
import { useTranslation } from 'react-i18next';

export const GetShoppersInfo = () => {
  const { t } = useTranslation(['common', 'shopping']);

  useEffect(() => {
    prefetchShoppingContainer();
  }, []);

  const [showReservationCode, setShowReservationCode] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  const onToggleShowReservation = () => {
    setShowReservationCode((oldState) => !oldState);
    setError('');
  };

  return (
    <Grid
      container
      justifyContent="center"
      alignItems="center"
      alignContent="center"
      sx={{ p: 3, height: '100%', width: '100%', mt: showReservationCode ? 0 : 12 }}
    >
      <Stack
        direction="row"
        alignItems="center"
        justifyContent={showReservationCode ? 'center' : 'space-between'}
        sx={{ width: '100%' }}
      >
        <Box>
          <Typography variant="h4" gutterBottom>
            {t('common:welcome')}!
          </Typography>
          <Typography sx={{ color: 'text.secondary' }}>
            {t(`shopping:userInfo.${showReservationCode ? 'userCode' : 'inputInfo'}.description`)}
          </Typography>
        </Box>
        <Box
          component="img"
          src="/images/logo-small.webp"
          alt="Tools 4 Schools logo"
          width={160}
          height={152}
          sx={{ width: 50, height: 'auto', objectFit: 'contain' }}
        />
      </Stack>
      <Grid sx={{ width: '100%', mt: 4 }}>
        {showReservationCode ? <InputReservationNumber setError={setError} /> : <ShopperInfoForm />}
      </Grid>

      <Grid container justifyContent="center" sx={{ width: '100%' }}>
        {error && (
          <Alert sx={{ mt: 3, width: '90%' }} severity="error">
            {error}
          </Alert>
        )}
        <Grid sx={{ mt: 3 }} textAlign="center">
          <Typography>
            {t(
              `shopping:userInfo.${
                showReservationCode ? 'userCode' : 'inputInfo'
              }.optionOptionDescription`
            )}
          </Typography>
          <Button onClick={onToggleShowReservation}>
            {t(`shopping:userInfo.${showReservationCode ? 'userCode' : 'inputInfo'}.otherOption`)}
          </Button>
        </Grid>
      </Grid>
    </Grid>
  );
};
