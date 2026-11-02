import { Button, Stack, Typography, Grid } from '@mui/material';
import React, { FC, useContext, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import QrReader from 'react-qr-reader';
import { ShoppingContext } from 'src/contexts/ShoppingContext';

interface QrCodeReaderProps {
  setData: React.Dispatch<React.SetStateAction<string | null>>;
  showReader: React.Dispatch<React.SetStateAction<boolean>>;
}

export const QrCodeReader: FC<QrCodeReaderProps> = (props) => {
  const { setData, showReader } = props;
  const { t } = useTranslation(['common', 'shopping']);

  const { toggleScanner } = useContext(ShoppingContext);
  const lastScan = useRef<string | null>(null);

  useEffect(
    () => () => {
      document.querySelectorAll('video').forEach((video) => {
        const stream = video.srcObject;
        if (stream instanceof MediaStream) {
          stream.getTracks().forEach((track) => track.stop());
        }
        video.srcObject = null;
      });
    },
    []
  );

  const cantScan = () => {
    showReader(false);
  };

  const handleError = (err: any) => {
    cantScan();
  };

  const handleScan = (scanData: string | null) => {
    const location = scanData?.trim();
    if (!location) {
      lastScan.current = null;
      return;
    }
    if (location === lastScan.current) {
      return;
    }
    lastScan.current = location;
    setData(location);
  };

  return (
    <Grid container justifyContent="center" sx={{ mt: 3 }}>
      <Typography align="center" variant="h3" sx={{ mb: 2 }}>
        {t('shopping:scanBin.scanCode')}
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
          {t('common:back')}
        </Button>
        <Button variant="contained" sx={{ minWidth: '40%', p: 2 }} onClick={cantScan}>
          {t('shopping:scanBin.cantScanCode')}
        </Button>
      </Stack>
    </Grid>
  );
};
