import { Box, Stack, Typography } from '@mui/material';
import React from 'react';
import { VerifyCodeForm } from '../auth/verify-code';

interface InputReservationNumberProps {
  setError: any;
  setShowInput: React.Dispatch<React.SetStateAction<boolean>>;
}

export const InputReservationNumber: React.FC<InputReservationNumberProps> = (props) => {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'center' }}>
      <VerifyCodeForm setError={props.setError} setShowInput={props.setShowInput} />
    </Box>
  );
};
