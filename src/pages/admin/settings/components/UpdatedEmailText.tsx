import { LoadingButton } from '@mui/lab';
import { Button, Card, CardActions, CardContent, Grid, Skeleton, Typography } from '@mui/material';
import { useSnackbar } from 'notistack';
import { useEffect, useMemo, useState } from 'react';
import { useQueryClient } from 'react-query';
import { ReservationEmailSettings } from 'src/@types/settings';
import { getSetting, saveSetting } from 'src/api/settings';
import Editor from 'src/components/editor';
import { useGetData, QueryKey } from 'src/hooks/useQueryHook';
import { isConnectionError } from 'src/utils/axios';

export const UpdatedEmailText = () => {
  const { enqueueSnackbar } = useSnackbar();
  const queryClient = useQueryClient();

  const [isSaving, setIsSaving] = useState<boolean>(false);
  const { data, isLoading } = useGetData<ReservationEmailSettings>(
    QueryKey.reservationEmailText,
    () => getSetting<ReservationEmailSettings>('emailText')
  );
  const [emailText, setEmailText] = useState<string>(data?.emailText ?? '');

  useEffect(() => {
    setEmailText(data?.emailText ?? '');
  }, [data?.emailText]);

  const isModified = useMemo(() => emailText !== data?.emailText, [emailText, data?.emailText]);

  const onChange = (value: string) => {
    setEmailText(value);
  };

  const onCancel = () => {
    setEmailText(data?.emailText ?? '');
  };

  const onSave = () => {
    setIsSaving(true);
    saveSetting<ReservationEmailSettings>('emailText', { emailText })
      .then(() => {
        queryClient.setQueryData<ReservationEmailSettings>(QueryKey.reservationEmailText, {
          emailText,
        });
        enqueueSnackbar('Email text saved successfully!');
      })
      .catch((error: unknown) => {
        if (!isConnectionError(error)) {
          enqueueSnackbar('Error when saving email text. Please try again.', { variant: 'error' });
        }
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
