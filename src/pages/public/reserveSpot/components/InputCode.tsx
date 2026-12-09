import { Alert, Box, Grid, Typography } from '@mui/material';
import { FC } from 'react';
import { UseFormReturn } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import VerifyCode from 'src/components/VerifyCode';

interface InputCodeProps {
  methods: UseFormReturn<
    {
      code1: string;
      code2: string;
      code3: string;
      code4: string;
    },
    any
  >;
  onMaxInputHit: (code: string) => void;
  gotInfoSuccessfully: boolean;
  message: string;
}

export const InputCode: FC<InputCodeProps> = ({
  methods,
  onMaxInputHit,
  gotInfoSuccessfully,
  message,
}) => {
  const { t } = useTranslation(['reservation']);
  return (
    <Grid
      container
      sx={{
        flexDirection: "column",
        justifyContent: "center"
      }}>
      <Typography
        sx={{
          textAlign: "center",
          mb: 2
        }}>
        {t('reservation:reserveSpot.firstStep.inputCode.description')}
      </Typography>

      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          flexDirection: 'column',
        }}
      >
        <VerifyCode
          methods={methods}
          onMaxInputHit={onMaxInputHit}
          disabled={!!message && gotInfoSuccessfully}
        />
        {message && (
          <Alert sx={{ mt: 2 }} severity={gotInfoSuccessfully ? 'success' : 'error'}>
            {message}
          </Alert>
        )}
      </Box>
    </Grid>
  );
};
