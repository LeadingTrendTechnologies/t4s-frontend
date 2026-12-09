import { Card, CardContent, Grid, Skeleton, Stack, Typography } from '@mui/material';
import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { Event } from 'src/@types/calendar';
import { Status } from 'src/components/RenderComponent';
import { EventCard } from './EventCard';

interface EventCardListProps {
  events: Event[];
  status: Status;
  to?: (event: Event) => string;
  emptyMessage?: string;
  showEmptyDetail?: boolean;
  showReserveHint?: boolean;
}

const sortByStart = (events: Event[]) =>
  [...events].sort(
    (left, right) => new Date(left.start).getTime() - new Date(right.start).getTime()
  );

export const EventCardList: FC<EventCardListProps> = ({
  events,
  status,
  to,
  emptyMessage,
  showEmptyDetail = false,
  showReserveHint = false,
}) => {
  const { t } = useTranslation(['reservation']);

  if (status === Status.loading) {
    return (
      <Grid
        container
        spacing={3}
        role="status"
        aria-busy="true"
        aria-label={t('reservation:events.loading')}
        sx={{
          justifyContent: "center"
        }}
      >
        {[0, 1, 2].map((item) => (
          <Grid key={item} size={{ xs: 12, sm: 6, md: 4 }}>
            <Skeleton variant="rectangular" height={180} sx={{ borderRadius: 2 }} />
          </Grid>
        ))}
      </Grid>
    );
  }

  if (status === Status.error) {
    return (
      <Typography variant="h6" sx={{
        textAlign: "center"
      }}>
        {t('reservation:events.error')}
      </Typography>
    );
  }

  const sortedEvents = sortByStart(events);

  if (sortedEvents.length === 0) {
    return (
      <Grid container sx={{
        justifyContent: "center"
      }}>
        <Grid size={{ xs: 12, sm: 8, md: 6 }}>
          <Card variant="outlined" sx={{ boxShadow: 'none' }}>
            <CardContent>
              <Stack spacing={1} sx={{
                alignItems: "center"
              }}>
                <Typography variant="h6" sx={{
                  textAlign: "center"
                }}>
                  {emptyMessage ?? t('reservation:events.empty')}
                </Typography>
                {showEmptyDetail ? (
                  <Typography
                    variant="body1"
                    sx={{
                      textAlign: "center",
                      color: "text.secondary"
                    }}>
                    {t('reservation:events.emptyDetail')}
                  </Typography>
                ) : null}
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    );
  }

  return (
    <Grid container spacing={3} sx={{
      justifyContent: "center"
    }}>
      {sortedEvents.map((event) => (
        <Grid key={event._id} size={{ xs: 12, sm: 6, md: 4 }}>
          <EventCard event={event} to={to?.(event)} showReserveHint={showReserveHint} />
        </Grid>
      ))}
    </Grid>
  );
};
