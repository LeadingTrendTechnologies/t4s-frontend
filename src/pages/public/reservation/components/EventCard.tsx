import { Card, CardActionArea, CardContent, Typography } from '@mui/material';
import { FC } from 'react';
import { Link as RouterLink } from 'react-router';
import { Event } from 'src/@types/calendar';
import { PATH_PAGE } from 'src/routes/paths';
import { fDateTimeWithoutTime, formatTime } from 'src/utils/formatTime';

interface EventCardProps {
  event: Event;
  to?: string;
}

export const EventCard: FC<EventCardProps> = ({ event, to }) => (
  <Card sx={{ height: '100%' }}>
    <CardActionArea
      component={RouterLink}
      to={to ?? `${PATH_PAGE.reserve}/${event._id}`}
      sx={{
        height: '100%',
        display: 'flex',
        alignItems: 'stretch',
        justifyContent: 'flex-start',
      }}
    >
      <CardContent sx={{ width: '100%' }}>
        <Typography variant="h5" component="h2">
          {event.name}
        </Typography>
        <Typography
          variant="body2"
          sx={{
            color: "text.secondary",
            mt: 1
          }}>
          {fDateTimeWithoutTime(event.start)}
        </Typography>
        <Typography variant="body2" sx={{
          color: "text.secondary"
        }}>
          {formatTime(event.start)} - {formatTime(event.end)}
        </Typography>
        {event.description ? (
          <Typography variant="body1" sx={{ mt: 2 }}>
            {event.description}
          </Typography>
        ) : null}
      </CardContent>
    </CardActionArea>
  </Card>
);
