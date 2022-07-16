import { Alert, Box, Grid, Typography } from '@mui/material';
import React, { FC } from 'react';
import { UseFormReturn } from 'react-hook-form';
import { VerifyCodeForm } from '../auth/verify-code';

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
  return (
    <Grid container flexDirection="column" justifyContent="center">
      <Typography textAlign="center" sx={{ mb: 2 }}>
        Input your shopping code below.
      </Typography>

      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          flexDirection: 'column',
        }}
      >
        <VerifyCodeForm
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
