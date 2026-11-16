import { Box, Card, CardHeader, Grid, MenuItem, Skeleton, TextField } from '@mui/material';
import Iconify from 'src/components/Iconify';
import { getEventReservationList, getEvents } from 'src/api/events';
import { useGetData, QueryKey } from 'src/hooks/useQueryHook';
import { Event } from 'src/@types/calendar';
import { LoadingButton } from '@mui/lab';
import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import download from 'downloadjs';
import { useSnackbar } from 'notistack';
import appIcons from '../../../../appIcons';
import { isConnectionError } from 'src/utils/axios';
import { waitForPaint } from 'src/utils/waitForPaint';

export default function DownloadReservations() {
  const { data = [], isLoading } = useGetData<Event[]>(QueryKey.events, getEvents);

  const queryClient = useQueryClient();
  const [selectedEvent, setSelectedEvent] = useState<string>('');
  const [isGettingDetails, setIsGettingDetails] = useState<boolean>(false);

  const { enqueueSnackbar } = useSnackbar();

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedEvent(event.target.value);
  };

  const onClick = async () => {
    const event = data.find((item) => item._id === selectedEvent);
    if (!event) {
      enqueueSnackbar('Event not found', { variant: 'error' });
      return;
    }

    setIsGettingDetails(true);
    try {
      await waitForPaint();
      const [{ buildReservationPdf }, reservations] = await Promise.all([
        import('src/utils/reservationPdf'),
        queryClient.fetchQuery({
          queryKey: [QueryKey.reservations, selectedEvent],
          queryFn: () => getEventReservationList(selectedEvent),
          staleTime: Infinity,
          gcTime: Infinity,
        }),
      ]);
      const blob = await buildReservationPdf(new Date(event.start), reservations);
      download(blob, 'Reservation.pdf', 'application/pdf');
      enqueueSnackbar('Download Complete!');
    } catch (error: unknown) {
      if (!isConnectionError(error)) {
        enqueueSnackbar('Error when downloading, please try again.', { variant: 'error' });
      }
    } finally {
      setIsGettingDetails(false);
      setSelectedEvent('');
    }
  };

  return (
    <Card>
      <CardHeader title="Download Reservations" />

      <Box sx={{ px: 3, pb: 3 }}>
        {isLoading ? (
          <Grid
            container
            sx={{
              justifyContent: "center",
              mt: 2
            }}>
            <Skeleton
              animation="pulse"
              variant="rectangular"
              width="100%"
              height={56}
              sx={{ borderRadius: '6px' }}
            />
            <Skeleton
              animation="pulse"
              variant="rectangular"
              width="100%"
              height={36}
              sx={{ borderRadius: '6px', mt: 2 }}
            />
          </Grid>
        ) : data && data.length > 0 ? (
          <Grid
            container
            sx={{
              justifyContent: "center",
              mt: 2
            }}>
            <TextField
              value={selectedEvent}
              onChange={handleChange}
              select
              name="school"
              fullWidth
              disabled={isGettingDetails}
              label="Event"
            >
              {data.map((event: Event) => (
                <MenuItem key={event._id} value={event._id}>
                  {new Date(event.start).toDateString()}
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
