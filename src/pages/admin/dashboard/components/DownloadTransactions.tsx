import { Box, Card, CardHeader, Grid, MenuItem, TextField } from '@mui/material';
import Iconify from 'src/components/Iconify';
import { downloadPastEvent, getEvents } from 'src/api/events';
import { useGetData, QueryKey } from 'src/hooks/useQueryHook';
import { LoadingButton } from '@mui/lab';
import { useState } from 'react';
import download from 'downloadjs';
import { useSnackbar } from 'notistack';
import appIcons from '../../../../appIcons';
import { Event } from '../../../../@types/calendar';
import { isConnectionError } from 'src/utils/axios';


export default function DownloadTransactions() {
  const toDateOnly = (date: Date) => date.toISOString().slice(0, 10);
  const { data = [] } = useGetData<Event[]>(QueryKey.pastEvents, () =>
    getEvents({
      after: toDateOnly(new Date(Date.now() - 2 * 365 * 24 * 60 * 60 * 1000)),
      before: toDateOnly(new Date(Date.now() - 24 * 60 * 60 * 1000)),
      sort: 'desc',
    })
  );

  const [selectedEvent, setSelectedEvent] = useState<string>('');
  const [isGettingDetails, setIsGettingDetails] = useState<boolean>(false);

  const { enqueueSnackbar } = useSnackbar();

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedEvent(event.target.value);
  };

  const onClick = () => {
    const event = data.find((event: Event) => event._id === selectedEvent);
    if (!event) {
      enqueueSnackbar('Event not found', {
        variant: 'error',
      });
      return;
    }
    setIsGettingDetails(true);
    downloadPastEvent(event)
      .then((res) => {
        const content = res.headers['content-type'];
        download(res.data, `${selectedEvent}.pdf`, content);
        enqueueSnackbar('Download Complete!');
      })
      .catch((error: unknown) => {
        if (!isConnectionError(error)) {
          enqueueSnackbar('Error when downloading transaction, please try again.', {
            variant: 'error',
          });
        }
      })
      .finally(() => {
        setIsGettingDetails(false);
        setSelectedEvent('');
      });
  };

  return (
    <Card sx={{ display: 'flex', flexDirection: 'column' }}>
      <CardHeader title="Download Past Transactions" />

      <Box sx={{ flexGrow: 1, px: 3, pb: 3 }}>
        {data && data.length > 0 ? (
          <Grid container justifyContent="center" sx={{ mt: 2 }}>
            <TextField
              value={selectedEvent}
              onChange={handleChange}
              select
              fullWidth
              label="Past Event"
            >
              {data.map((event: Event) => (
                <MenuItem key={event._id} value={event._id}>
                  {new Date(event.start).toLocaleDateString()}
                </MenuItem>
              ))}
            </TextField>
            <LoadingButton
              loading={isGettingDetails}
              disabled={!selectedEvent}
              onClick={onClick}
              fullWidth
              sx={{ mt: 2 }}
              variant="contained"
            >
              <Iconify icon={appIcons.download} width={23} height={23} sx={{ mb: 0.5, mr: 1 }} />
              Download Past Event
            </LoadingButton>
          </Grid>
        ) : (
          <Grid sx={{ mt: 1 }}>No upcoming events</Grid>
        )}
      </Box>
    </Card>
  );
}
