import { Grid, styled, Typography } from '@mui/material';
import React, { useEffect, useState } from 'react';
import { ReservationDetails } from 'src/@types/reservation';
import { ReservationInfo } from './ReservationInfo';

interface ReservationDisplayProps {
  reservations: ReservationDetails[];
}

const ResponsiveContainer = styled(Grid)(({ theme }) => ({
  width: '700px',
  [theme.breakpoints.down('md')]: {
    width: '100%',
  },
}));

export const ReservationDisplay: React.FC<ReservationDisplayProps> = (props) => {
  const { reservations } = props;
  const [reservationList, setReservationList] = useState<ReservationDetails[]>(reservations);

  useEffect(() => {
    setReservationList(reservations);
  }, [reservations]);

  const removeReservation = (reservationId: string) => {
    setReservationList((oldData) => {
      return oldData.filter((reservationInfo) => reservationInfo.id !== reservationId);
    });
  };

  return (
    <ResponsiveContainer>
      {reservationList.length > 0 ? (
        reservationList.map((reservation) => (
          <ReservationInfo
            key={reservation.id}
            reservation={reservation}
            removeReservation={removeReservation}
          />
        ))
      ) : (
        <Grid textAlign="center">
          <Typography>No reservations available</Typography>
        </Grid>
      )}
    </ResponsiveContainer>
  );
};
