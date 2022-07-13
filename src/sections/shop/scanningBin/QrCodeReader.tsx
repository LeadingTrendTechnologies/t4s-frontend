import { Button, Stack, Typography } from '@mui/material';
import React, { FC, useContext } from 'react';
import QrReader from 'react-qr-reader';
import { ShoppingContext } from 'src/contexts/ShoppingContext';

interface QrCodeReader {
  setData: React.Dispatch<React.SetStateAction<string | null>>;
  showReader: React.Dispatch<React.SetStateAction<boolean>>;
}

interface Error {
  name: string;
  message: string;
  stack?: string;
}

export const QrCodeReader: FC<QrCodeReader> = (props) => {
  const { setData, showReader } = props;
  const { toggleScanner } = useContext(ShoppingContext);

  const cantScan = () => {
    showReader(false);
  };

  const handleError = (err: any) => {
    console.error(err);
  };

  const handleScan = (scanData: string | null) => {
    console.log(scanData);
  };

  return (
    <>
      <Typography align="center" variant="h3">
        Scan QR Code
      </Typography>
      <QrReader
        facingMode="user"
        delay={1000}
        onError={handleError}
        onScan={handleScan}
        style={{ width: '100%' }}
      />
      <Stack direction="row" justifyContent="space-evenly" sx={{ width: '100%' }}>
        <Button
          variant="contained"
          sx={{ minWidth: '40%', p: 2 }}
          onClick={() => toggleScanner(false)}
        >
          Back
        </Button>
        <Button variant="contained" sx={{ minWidth: '40%', p: 2 }} onClick={cantScan}>
          Can't Scan Code
        </Button>
      </Stack>
    </>
  );
};
