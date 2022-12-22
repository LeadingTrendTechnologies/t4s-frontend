// @mui
import { Box, Card, CardHeader, Grid, MenuItem, TextField } from '@mui/material';
import Iconify from 'src/components/Iconify';
import { getEvents } from 'src/api/calendar';
import { useGetData, QueryKey } from 'src/hooks/useQueryHook';
import { Event } from 'src/@types/calendar';
import { LoadingButton } from '@mui/lab';
import { useState } from 'react';
import { downloadReservationList } from 'src/api/reservation';
import download from 'downloadjs';
import { useSnackbar } from 'notistack';
import appIcons from "../../appIcons";

// ----------------------------------------------------------------------

// ----------------------------------------------------------------------

export default function DownloadReservations() {
  const { data } = useGetData(QueryKey.events, getEvents);

  const [selectedEvent, setSelectedEvent] = useState<string>('');
  const [isGettingDetails, setIsGettingDetails] = useState<boolean>(false);

  const { enqueueSnackbar } = useSnackbar();

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedEvent(event.target.value);
  };

  const onClick = () => {
    setIsGettingDetails(true);
    downloadReservationList(selectedEvent)
      .then((res) => {
        const content = res.headers['content-type'];
        download(res.data, 'Reservation.pdf', content);
        enqueueSnackbar('Download Complete!');
      })
      .catch((err) => {
        enqueueSnackbar('Error when downloading, please try again.', { variant: 'error' });
      })
      .finally(() => {
        setIsGettingDetails(false);
        setSelectedEvent('');
      });
  };

  return (
    <Card sx={{ display: 'flex', flexDirection: 'column' }}>
      <CardHeader title="Download Reservations" />

      <Box sx={{ flexGrow: 1, px: 3, pb: 3 }}>
        {data && data.length > 0 ? (
          <Grid container justifyContent="center" sx={{ mt: 2 }}>
            <TextField
              value={selectedEvent}
              onChange={handleChange}
              select
              name="school"
              fullWidth
              label="Event"
            >
              {data.map((event: Event) => {
                return (
                  <MenuItem key={event._id} value={event._id}>
                    {new Date(event.start).toDateString()}
                  </MenuItem>
                );
              })}
            </TextField>
            <LoadingButton
              loading={isGettingDetails}
              disabled={!selectedEvent}
              onClick={onClick}
              fullWidth
              sx={{ mt: 2 }}
              variant="contained"
            >
              <Iconify
                icon={appIcons.download}
                width={23}
                height={23}
                sx={{ mb: 0.5, mr: 1 }}
              />
              Download Reservation List
            </LoadingButton>
          </Grid>
        ) : (
          <Grid sx={{ mt: 1 }}>No upcoming events</Grid>
        )}
      </Box>
    </Card>
  );
}
