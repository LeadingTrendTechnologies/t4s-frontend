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
}) => {
  const { t } = useTranslation(['reservation']);

  if (status === Status.loading) {
    return (
      <Grid
        container
        spacing={3}
        justifyContent="center"
        role="status"
        aria-busy="true"
        aria-label={t('reservation:events.loading')}
      >
        {[0, 1, 2].map((item) => (
          <Grid item xs={12} sm={6} md={4} key={item}>
            <Skeleton variant="rectangular" height={180} sx={{ borderRadius: 2 }} />
          </Grid>
        ))}
      </Grid>
    );
  }

  if (status === Status.error) {
    return (
      <Typography variant="h6" textAlign="center">
        {t('reservation:events.error')}
      </Typography>
    );
  }

  const sortedEvents = sortByStart(events);

  if (sortedEvents.length === 0) {
    return (
      <Grid container justifyContent="center">
        <Grid item xs={12} sm={8} md={6}>
          <Card variant="outlined" sx={{ boxShadow: 'none' }}>
            <CardContent>
              <Stack spacing={1} alignItems="center">
                <Typography variant="h6" textAlign="center">
                  {emptyMessage ?? t('reservation:events.empty')}
                </Typography>
                {showEmptyDetail ? (
                  <Typography variant="body1" textAlign="center" color="text.secondary">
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
    <Grid container spacing={3} justifyContent="center">
      {sortedEvents.map((event) => (
        <Grid item xs={12} sm={6} md={4} key={event._id}>
          <EventCard event={event} to={to?.(event)} />
        </Grid>
      ))}
    </Grid>
  );
};
