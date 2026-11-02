import { LoadingButton } from '@mui/lab';
import { Box } from '@mui/material';
import { useSnackbar } from 'notistack';
import React, { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getShopper } from 'src/api/shopper';
import VerifyCode from 'src/components/VerifyCode';
import { ShoppingContext } from 'src/contexts/ShoppingContext';
import { useCodeInput } from 'src/hooks/useCodeInput';
import { getApiErrorMessage } from 'src/utils/axios';

interface InputReservationNumberProps {
  setError: (message: string) => void;
}

const codeFields = ['code1', 'code2', 'code3', 'code4'] as const;

export const InputReservationNumber: React.FC<InputReservationNumberProps> = (props) => {
  const { setError } = props;
  const { t } = useTranslation(['shopping']);

  const { setShopper, toggleScanner } = useContext(ShoppingContext);
  const { enqueueSnackbar } = useSnackbar();
  const [loading, setLoading] = useState(false);
  const sentId = useRef<string | null>(null);
  const requestId = useRef(0);

  const methods = useCodeInput();
  const code = methods.watch();
  const shopperId = codeFields.map((field) => code[field]?.trim() ?? '').join('');
  const canVerify = shopperId.length === 4;

  const lookup = useCallback(
    async (id: string) => {
      const current = ++requestId.current;
      setLoading(true);
      setError('');
      try {
        const result = await getShopper({ shopperId: id });
        if (current !== requestId.current) {
          return;
        }
        setShopper(result.shopper);
        enqueueSnackbar(`Welcome ${result.shopper.firstName}!`);
        toggleScanner(true);
      } catch (error) {
        if (current !== requestId.current) {
          return;
        }
        setError(getApiErrorMessage(error));
      } finally {
        if (current === requestId.current) {
          setLoading(false);
        }
      }
    },
    [enqueueSnackbar, setError, setShopper, toggleScanner]
  );

  useEffect(() => {
    if (shopperId.length !== 4) {
      sentId.current = null;
      return;
    }
    if (shopperId === sentId.current) {
      return;
    }
    sentId.current = shopperId;
    void lookup(shopperId);
  }, [lookup, shopperId]);

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'column',
      }}
    >
      <VerifyCode methods={methods} disabled={loading} />
      <LoadingButton
        fullWidth
        size="large"
        onClick={() => lookup(shopperId)}
        variant="contained"
        loading={loading}
        disabled={!canVerify || loading}
        sx={{ mt: 3, width: '10rem' }}
      >
        {t('shopping:userInfo.userCode.verify')}
      </LoadingButton>
    </Box>
  );
};
