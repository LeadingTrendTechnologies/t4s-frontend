import { Card, CardActionArea, CardContent, Stack, Typography } from '@mui/material';
import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router';
import { Event } from 'src/@types/calendar';
import appIcons from 'src/appIcons';
import Iconify from 'src/components/Iconify';
import { PATH_PAGE } from 'src/routes/paths';
import { fDateTimeWithoutTime, formatTime } from 'src/utils/formatTime';

interface EventCardProps {
  event: Event;
  to?: string;
  showReserveHint?: boolean;
}

export const EventCard: FC<EventCardProps> = ({ event, to, showReserveHint = false }) => {
  const { t } = useTranslation(['reservation']);

  return (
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
        <CardContent
          sx={{
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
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
          {showReserveHint ? (
            <Stack
              direction="row"
              spacing={0.5}
              sx={{
                mt: 'auto',
                pt: 2,
                alignItems: 'center',
                justifyContent: 'flex-end',
                color: 'primary.main',
              }}
            >
              <Typography variant="body2" sx={{ fontWeight: 'fontWeightMedium' }}>
                {t('reservation:events.clickToReserve')}
              </Typography>
              <Iconify icon={appIcons.arrow.filled.right} width={18} height={18} />
            </Stack>
          ) : null}
        </CardContent>
      </CardActionArea>
    </Card>
  );
};
