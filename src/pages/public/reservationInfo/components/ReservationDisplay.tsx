import { Grid, styled, Typography } from '@mui/material';
import React, { useEffect, useState } from 'react';
import { ReservationInfo } from './ReservationInfo';
import { ShopperReservation } from 'src/@types/shopper';

interface ReservationDisplayProps {
  reservations: ShopperReservation[];
  shopperId: string;
}

const ResponsiveContainer = styled(Grid)(({ theme }) => ({
  width: '700px',
  [theme.breakpoints.down('md')]: {
    width: '100%',
  },
}));

export const ReservationDisplay: React.FC<ReservationDisplayProps> = (props) => {
  const { reservations, shopperId } = props;
  const [reservationList, setReservationList] = useState<ShopperReservation[]>(reservations);

  useEffect(() => {
    setReservationList(reservations);
  }, [reservations]);

  return (
    <ResponsiveContainer>
      {reservationList.length > 0 ? (
        reservationList.map((reservation) => (
          <ReservationInfo
            key={reservation.eventId}
            shopperId={shopperId}
            reservation={reservation}
          />
        ))
      ) : (
        <Grid sx={{
          textAlign: "center"
        }}>
          <Typography>No reservations available</Typography>
        </Grid>
      )}
    </ResponsiveContainer>
  );
};
