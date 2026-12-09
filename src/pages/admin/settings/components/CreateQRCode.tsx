import { Button, Card, CardContent, Grid, Stack, TextField, Typography } from '@mui/material';
import { useRef, useState } from 'react';
import Iconify from 'src/components/Iconify';
import { QRCodeCanvas } from 'qrcode.react';
import appIcons from 'src/appIcons';

export const CreateQRCode = () => {
  const [code, setCode] = useState<string>('');
  const qrCodeRef = useRef(null);

  const downloadQRCode = () => {
    const canvas = (qrCodeRef.current as any).querySelector('canvas');
    const pngUrl = canvas.toDataURL('image/png');
    let downloadLink = document.createElement('a');
    downloadLink.href = pngUrl;
    downloadLink.download = 'qrcode.png';
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
  };

  return (
    <Card>
      <CardContent>
        <Grid sx={{ pb: 3 }}>
          <Typography variant="h4">Create QR Code</Typography>
          <Typography variant="body2">
            Need to create a new QR code? That can be created here!
          </Typography>
          <Typography variant="body2">
            Just add what needs to be converted and a QR code will be created that you may download
          </Typography>
          <Typography variant="body1" sx={{ mt: 2 }}>
            <b>Examples:</b>
          </Typography>
          <ul style={{ paddingLeft: '1rem' }}>
            <li>
              A1 - <i>(new locations should be all capital letters)</i>
            </li>
            <li>
              https://tools-4-schools.com -{' '}
              <i>(you can create codes to urls to allow users quick access)</i>
            </li>
          </ul>
        </Grid>
        <Stack
          spacing={2}
          sx={{
            alignItems: "center",
            width: { xs: '100%', md: '50%' }
          }}>
          <TextField fullWidth label="QR Code Value" onChange={(e) => setCode(e.target.value)} />

          {code && (
            <>
              <div ref={qrCodeRef}>
                <QRCodeCanvas value={code} size={256} level="H" />
              </div>
              <Button
                onClick={downloadQRCode}
                variant="contained"
                startIcon={<Iconify icon={appIcons.download} />}
                sx={{ width: '80%', py: 2 }}
              >
                Download QR Code
              </Button>
            </>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
};
