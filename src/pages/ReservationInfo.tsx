import { Grid, styled, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { ReservationBody } from 'src/@types/reservation';
import { User } from 'src/@types/user';
import { getUserReservations } from 'src/api/reservation';
import { Header } from 'src/components/Header';
import Page from 'src/components/Page';

const RootStyle = styled('div')(({ theme }) => ({
  paddingTop: theme.spacing(8),
  [theme.breakpoints.up('md')]: {
    paddingTop: theme.spacing(11),
  },
}));

const ReservationInfo = () => {
  const [user, setUser] = useState<User | undefined>();
  const [reservations, setReservations] = useState<ReservationBody[]>([]);

  useEffect(() => {
    getUserReservations('2942')
      .then((response) => {
        setUser(response.user);
        setReservations(response.reservations);
      })
      .catch((err) => {
        console.log('error');
      });
  }, []);

  return (
    <Page title="Reservation">
      <RootStyle>
        <Header
          title={
            <Typography
              variant="h2"
              sx={{
                color: 'common.white',
              }}
            >
              {user?.firstName} {user?.lastName}'s Reservations
            </Typography>
          }
          subtitle={
            <Typography
              variant="h4"
              sx={{
                mt: 5,
                color: 'common.white',
                fontWeight: 'fontWeightMedium',
              }}
            >
              Below is a list of all reservations
            </Typography>
          }
        />
        <Grid container justifyContent="center" sx={{ p: 3 }}>
          <Typography>Reservations</Typography>
        </Grid>
      </RootStyle>
    </Page>
  );
};

export default ReservationInfo;
