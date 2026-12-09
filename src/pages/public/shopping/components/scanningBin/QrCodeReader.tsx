import { Button, Stack, Typography, Grid } from '@mui/material';
import { Html5Qrcode } from 'html5-qrcode';
import React, { FC, useContext, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { ShoppingContext } from 'src/contexts/ShoppingContext';

interface QrCodeReaderProps {
  setData: React.Dispatch<React.SetStateAction<string | null>>;
  showReader: React.Dispatch<React.SetStateAction<boolean>>;
}

const readerId = 'qr-reader';

export const QrCodeReader: FC<QrCodeReaderProps> = (props) => {
  const { setData, showReader } = props;
  const { t } = useTranslation(['common', 'shopping']);

  const { toggleScanner } = useContext(ShoppingContext);
  const lastScan = useRef<string | null>(null);
  const setDataRef = useRef(setData);
  const showReaderRef = useRef(showReader);
  setDataRef.current = setData;
  showReaderRef.current = showReader;

  useEffect(() => {
    const scanner = new Html5Qrcode(readerId);
    let active = true;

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
      setDataRef.current(location);
    };

    scanner
      .start(
        { facingMode: 'environment' },
        { fps: 1 },
        (decodedText) => handleScan(decodedText),
        () => handleScan(null)
      )
      .catch(() => {
        if (active) {
          showReaderRef.current(false);
        }
      });

    return () => {
      active = false;
      scanner.stop().catch(() => undefined);
    };
  }, []);

  return (
    <Grid
      container
      sx={{
        justifyContent: "center",
        mt: 3
      }}>
      <Typography align="center" variant="h3" sx={{ mb: 2 }}>
        {t('shopping:scanBin.scanCode')}
      </Typography>
      <div id={readerId} data-testid="qr-reader" style={{ width: '100%' }} />
      <Stack
        direction="row"
        sx={{
          justifyContent: "space-evenly",
          width: '100%',
          mt: 3
        }}>
        <Button
          variant="contained"
          sx={{ minWidth: '40%', p: 2 }}
          onClick={() => toggleScanner(false)}
        >
          {t('common:back')}
        </Button>
        <Button
          variant="contained"
          sx={{ minWidth: '40%', p: 2 }}
          onClick={() => showReader(false)}
        >
          {t('shopping:scanBin.cantScanCode')}
        </Button>
      </Stack>
    </Grid>
  );
};
