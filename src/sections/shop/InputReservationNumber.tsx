import { Box } from '@mui/material';
import React from 'react';
import { VerifyCodeForm } from '../auth/verify-code';

interface InputReservationNumberProps {
  setError: any;
}

export const InputReservationNumber: React.FC<InputReservationNumberProps> = (props) => (
  <Box sx={{ display: 'flex', justifyContent: 'center' }}>
    <VerifyCodeForm setError={props.setError} />
  </Box>
);
