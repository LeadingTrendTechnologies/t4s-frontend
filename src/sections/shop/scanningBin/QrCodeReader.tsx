import { Button, Stack, Typography } from '@mui/material';
import React, { FC, useContext } from 'react';
import { QrReader } from 'react-qr-reader';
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

  return (
    <>
      <Typography align="center" variant="h3">
        Scan QR Code
      </Typography>
      <QrReader
        onResult={(result: any, error: Error | null | undefined) => {
          if (!!result) {
            setData(result?.text);
          }

          if (!!error) {
            if (error.message === 'Requested device not found' || error.name === 'TypeError') {
              showReader(false);
            }
          }
        }}
        constraints={{ facingMode: 'environment' }}
        containerStyle={{ marginTop: '0' }}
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
