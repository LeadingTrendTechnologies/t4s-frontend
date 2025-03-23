import { LoadingButton } from '@mui/lab';
import { Button, Card, CardActions, CardContent, Grid, Skeleton, Typography } from '@mui/material';
import { useSnackbar } from 'notistack';
import { useEffect, useMemo, useState } from 'react';
import { getEmailText, saveEmailText } from 'src/api/settings';
import Editor from 'src/components/editor';

export const UpdatedEmailText = () => {
  const { enqueueSnackbar } = useSnackbar();

  const [emailText, setEmailText] = useState<string>('');
  const [baseEmailText, setBaseEmailText] = useState<string>('');
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  useEffect(() => {
    setIsLoading(true);
    getEmailText()
      .then((res) => {
        setEmailText(res.emailText);
        setBaseEmailText(res.emailText);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  const isModified = useMemo(() => emailText !== baseEmailText, [emailText, baseEmailText]);

  const onChange = (value: string) => {
    setEmailText(value);
  };

  const onCancel = () => {
    setEmailText(baseEmailText);
  };

  const onSave = () => {
    setIsSaving(true);
    saveEmailText(emailText)
      .then(() => {
        enqueueSnackbar('Email text saved successfully!');
        setBaseEmailText(emailText);
      })
      .catch(() => {
        enqueueSnackbar('Error when saving email text. Please try again.', { variant: 'error' });
      })
      .finally(() => {
        setIsSaving(false);
      });
  };

  return (
    <Card>
      <CardContent>
        {isLoading ? (
          <Skeleton
            animation="pulse"
            variant="rectangular"
            width="100%"
            height={300}
            sx={{ borderRadius: '6px' }}
          />
        ) : (
          <>
            <Grid sx={{ pb: 3 }}>
              <Typography variant="h4">Modify Reservation Email Text</Typography>
              <Typography variant="body1">
                This text will be displayed below the teachers code and above the cancel/change
                reservation links
              </Typography>
            </Grid>
            <Editor onChange={onChange} value={emailText} />
          </>
        )}
      </CardContent>
      {isModified && (
        <CardActions>
          <Grid container justifyContent="flex-end" sx={{ pr: 3, pb: 3 }}>
            <Button onClick={onCancel} sx={{ mr: 3 }} variant="contained">
              Cancel
            </Button>
            <LoadingButton onClick={onSave} loading={isSaving} variant="contained">
              Save
            </LoadingButton>
          </Grid>
        </CardActions>
      )}
    </Card>
  );
};
