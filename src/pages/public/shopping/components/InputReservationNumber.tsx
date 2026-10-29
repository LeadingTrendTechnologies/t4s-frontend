import { LoadingButton } from '@mui/lab';
import { Box } from '@mui/material';
import { useSnackbar } from 'notistack';
import React, { useContext } from 'react';
import { useTranslation } from 'react-i18next';
import { getShopper } from 'src/api/shopper';
import VerifyCode from 'src/components/VerifyCode';
import { ShoppingContext } from 'src/contexts/ShoppingContext';
import { FormValuesProps, useCodeInput } from 'src/hooks/useCodeInput';

interface InputReservationNumberProps {
  setError: any;
}

export const InputReservationNumber: React.FC<InputReservationNumberProps> = (props) => {
  const { t } = useTranslation(['shopping']);

  const { setShopper, toggleScanner } = useContext(ShoppingContext);
  const { enqueueSnackbar } = useSnackbar();

  const methods = useCodeInput();
  const code = methods.watch();
  const canVerify = (['code1', 'code2', 'code3', 'code4'] as const).every(
    (field) => code[field]?.trim().length === 1
  );

  const onSubmit = async (data: FormValuesProps) => {
    props.setError('');
    getShopper({ shopperId: Object.values(data).join('') })
      .then((data) => {
        setShopper(data.shopper);
        enqueueSnackbar(`Welcome ${data.shopper.firstName}!`);
        toggleScanner(true);
      })
      .catch((error) => {
        props.setError(error.message);
      });
  };

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'column',
      }}
    >
      <VerifyCode methods={methods} />
      <LoadingButton
        fullWidth
        size="large"
        onClick={() => onSubmit(methods.getValues())}
        variant="contained"
        loading={methods.formState.isSubmitting}
        disabled={!canVerify}
        sx={{ mt: 3, width: '10rem' }}
      >
        {t('shopping:userInfo.userCode.verify')}
      </LoadingButton>
    </Box>
  );
};
