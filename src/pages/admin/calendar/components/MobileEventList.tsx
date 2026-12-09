import { Grid, Typography } from '@mui/material';
import React, { FC } from 'react';
import { Event } from 'src/@types/calendar';
import { MobileEventItem } from './MobileEventItem';

interface MobileEventListProps {
  eventsList: Event[];
  isAdmin: boolean;
}

export const MobileEventList: FC<MobileEventListProps> = (props) => {
  const { eventsList, isAdmin = false } = props;

  return (
    <Grid sx={{ minHeight: '200px' }}>
      {eventsList.length > 0 ? (
        <Grid sx={{ p: 2 }}>
          {eventsList.map((event: Event) => (
            <MobileEventItem key={event._id} event={event} isAdmin={isAdmin} />
          ))}
        </Grid>
      ) : (
        <Grid container sx={{
          justifyContent: "center"
        }}>
          <Typography
            variant="h4"
            sx={{
              textAlign: "center",
              p: 2
            }}>
            No events For This Date
          </Typography>
        </Grid>
      )}
    </Grid>
  );
};
