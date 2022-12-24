import { Button, Stack, Typography, Grid } from '@mui/material';
import React, { FC, useContext } from 'react';
import QrReader from 'react-qr-reader';
import { ShoppingContext } from 'src/contexts/ShoppingContext';

interface QrCodeReaderProps {
  setData: React.Dispatch<React.SetStateAction<string | null>>;
  showReader: React.Dispatch<React.SetStateAction<boolean>>;
}

export const QrCodeReader: FC<QrCodeReaderProps> = (props) => {
  const { setData, showReader } = props;
  const { toggleScanner } = useContext(ShoppingContext);

  const cantScan = () => {
    showReader(false);
  };

  const handleError = (err: any) => {
    cantScan();
  };

  const handleScan = (scanData: string | null) => {
    setData(scanData);
  };

  return (
    <Grid container justifyContent="center" sx={{ mt: 3 }}>
      <Typography align="center" variant="h3" sx={{ mb: 2 }}>
        Scan QR Code
      </Typography>
      <QrReader
        facingMode="environment"
        delay={1000}
        onError={handleError}
        onScan={handleScan}
        style={{ width: '100%' }}
      />
      <Stack direction="row" justifyContent="space-evenly" sx={{ width: '100%', mt: 3 }}>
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
    </Grid>
  );
};
