import { LoadingButton } from '@mui/lab';
import { Box } from '@mui/material';
import { useSnackbar } from 'notistack';
import React, { useContext, useState } from 'react';
import { useTranslation } from 'react-i18next';
import VerifyCode from 'src/components/VerifyCode';
import { ShoppingContext } from 'src/contexts/ShoppingContext';
import { FormValuesProps, useCodeInput } from 'src/hooks/useCodeInput';
import {axiosInstance} from 'src/utils/axios';

interface InputReservationNumberProps {
  setError: any;
}

export const InputReservationNumber: React.FC<InputReservationNumberProps> = (props) => {
  const { t } = useTranslation(['shopping']);

  const { setShopper, toggleScanner } = useContext(ShoppingContext);
  const { enqueueSnackbar } = useSnackbar();

  const [hasHitMaxLength, setHasHitMaxLength] = useState<boolean>(false);

  const methods = useCodeInput();

  const onSubmit = async (data: FormValuesProps) => {
    props.setError('');
    await axiosInstance
      .get(`/user/${Object.values(data).join('')}`)
      .then((data) => {
        setShopper(data.data);
        enqueueSnackbar(`Welcome ${data.data.firstName}!`);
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
      <VerifyCode methods={methods} onMaxInputHit={() => setHasHitMaxLength(true)} />
      <LoadingButton
        fullWidth
        size="large"
        onClick={() => onSubmit(methods.getValues())}
        variant="contained"
        loading={methods.formState.isSubmitting}
        disabled={!hasHitMaxLength}
        sx={{ mt: 3, width: '10rem' }}
      >
        {t('shopping:userInfo.userCode.verify')}
      </LoadingButton>
    </Box>
  );
};
