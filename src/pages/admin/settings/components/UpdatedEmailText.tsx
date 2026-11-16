import { LoadingButton } from '@mui/lab';
import { Box, Button, Card, CardActions, CardContent, Grid, Skeleton, Stack, Typography } from '@mui/material';
import { useSnackbar } from 'notistack';
import { useEffect, useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { ReservationEmailSettings } from 'src/@types/settings';
import { getSetting, saveSetting } from 'src/api/settings';
import Editor from 'src/components/editor';
import { useGetData, QueryKey } from 'src/hooks/useQueryHook';
import { isConnectionError } from 'src/utils/axios';

function EmailEditorSkeleton() {
  return (
    <Box
      sx={{
        borderRadius: 1,
        border: (theme) => `solid 1px ${theme.palette.grey[500_32]}`,
      }}
    >
      <Stack
        direction="row"
        spacing={1}
        sx={{
          alignItems: 'center',
          px: 1.5,
          py: 1,
          borderBottom: (theme) => `solid 1px ${theme.palette.grey[500_32]}`,
        }}
      >
        <Skeleton variant="rounded" width={88} height={24} />
        <Skeleton variant="rounded" width={56} height={24} />
        <Skeleton variant="rounded" width={80} height={24} />
        {Array.from({ length: 14 }, (_, index) => (
          <Skeleton key={index} variant="rounded" width={20} height={20} />
        ))}
      </Stack>
      <Stack spacing={1.25} sx={{ px: 2, py: 2, minHeight: 200 }}>
        <Skeleton width="46%" height={28} />
        <Skeleton width="34%" />
        <Skeleton width="30%" />
        <Skeleton width="38%" />
        <Skeleton width="88%" />
        <Skeleton width="52%" />
        <Skeleton width="44%" />
      </Stack>
    </Box>
  );
}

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

  const isModified = useMemo(
    () => !!data && emailText !== data.emailText,
    [emailText, data]
  );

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
        queryClient.setQueryData<ReservationEmailSettings>([QueryKey.reservationEmailText], {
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
        <Grid sx={{ pb: 3 }}>
          <Typography variant="h4">Modify Reservation Email Text</Typography>
          <Typography variant="body1">
            This text will be displayed below the teachers code and above the cancel/change
            reservation links
          </Typography>
        </Grid>
        {isLoading ? <EmailEditorSkeleton /> : <Editor onChange={onChange} value={emailText} />}
      </CardContent>
      {isModified && (
        <CardActions>
          <Grid
            container
            sx={{
              justifyContent: "flex-end",
              pr: 3,
              pb: 3
            }}>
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
