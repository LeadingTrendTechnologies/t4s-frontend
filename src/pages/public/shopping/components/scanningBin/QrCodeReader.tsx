import { Button, Stack, Typography, Grid } from '@mui/material';
import { Html5Qrcode } from 'html5-qrcode';
import React, { FC, useContext, useLayoutEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { ShoppingContext } from 'src/contexts/ShoppingContext';

interface QrCodeReaderProps {
  listening: boolean;
  setData: React.Dispatch<React.SetStateAction<string | null>>;
  showReader: React.Dispatch<React.SetStateAction<boolean>>;
}

const readerId = 'qr-reader';
export const MISSED_FRAMES_BEFORE_RESET = 3;

const stopScanner = (scanner: Html5Qrcode) => {
  try {
    // stop() throws synchronously when the camera never reached a running state.
    void Promise.resolve(scanner.stop()).catch(() => undefined);
  } catch {
    // The scanner was not running.
  }
};

export const QrCodeReader: FC<QrCodeReaderProps> = (props) => {
  const { listening, setData, showReader } = props;
  const { t } = useTranslation(['common', 'shopping']);

  const { showScanner, toggleScanner } = useContext(ShoppingContext);
  const lastScan = useRef<string | null>(null);
  const listeningRef = useRef(listening);
  const setDataRef = useRef(setData);
  const showReaderRef = useRef(showReader);
  listeningRef.current = listening;
  setDataRef.current = setData;
  showReaderRef.current = showReader;

  useLayoutEffect(() => {
    if (showScanner) {
      lastScan.current = null;
    }
  }, [showScanner]);

  useLayoutEffect(() => {
    const scanner = new Html5Qrcode(readerId);
    let active = true;
    let missedFrames = 0;

    const handleScan = (scanData: string | null) => {
      if (!active) {
        return;
      }
      const location = scanData?.trim().toUpperCase();
      if (!location) {
        missedFrames += 1;
        if (missedFrames >= MISSED_FRAMES_BEFORE_RESET) {
          lastScan.current = null;
        }
        return;
      }
      missedFrames = 0;
      if (!listeningRef.current || location === lastScan.current) {
        return;
      }
      lastScan.current = location;
      setDataRef.current(location);
    };

    scanner
      .start(
        { facingMode: 'environment' },
        { fps: 10, disableFlip: true },
        (decodedText) => handleScan(decodedText),
        () => handleScan(null)
      )
      .then(() => {
        if (!active) {
          stopScanner(scanner);
        }
      })
      .catch(() => {
        if (active) {
          showReaderRef.current(false);
        }
      });

    return () => {
      active = false;
      stopScanner(scanner);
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
