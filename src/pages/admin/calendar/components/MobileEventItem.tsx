import { Button, Grid, Typography } from '@mui/material';
import React, { FC } from 'react';
import { useNavigate } from 'react-router';
import { Event } from 'src/@types/calendar';
import { PATH_DASHBOARD, PATH_PAGE } from 'src/routes/paths';
import { formatTime } from 'src/utils/formatTime';

interface MobileEventItemProps {
  event: Event;
  isAdmin: boolean;
}

export const MobileEventItem: FC<MobileEventItemProps> = (props) => {
  const { event, isAdmin = false } = props;

  const navigate = useNavigate();

  const onEventClick = () => {
    if (isAdmin) {
      navigate(`${PATH_DASHBOARD.calendar.event}/${event._id}`, {
        replace: true,
      });
    } else {
      navigate(`${PATH_PAGE.reserve}/${event._id}`, { replace: true });
    }
  };
  return (
    <Grid>
      <Grid
        container
        wrap="nowrap"
        sx={{
          justifyContent: "space-between",
          pb: 2
        }}>
        <Grid sx={{ pr: 2 }}>
          <Typography variant="body1">{event.name}</Typography>
          <Typography variant="body2" sx={{ pt: 1 }}>
            {formatTime(event.start)} - {formatTime(event.end)}
          </Typography>
        </Grid>
        <Button onClick={onEventClick} sx={{ px: 0 }}>
          {!isAdmin ? 'Reserve Now' : 'Edit Event'}
        </Button>
      </Grid>

      <hr
        style={{
          border: '0',
          height: '0',
          borderTop: '2px solid rgba(0, 0, 0, 0.1)',
          borderBottom: '2px solid rgba(255, 255, 255, 0.3)',
        }}
      />
    </Grid>
  );
};
