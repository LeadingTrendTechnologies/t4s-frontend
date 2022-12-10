import { Grid, Typography } from '@mui/material';
import { PastTransaction } from './PastTransaction';

export const UserPastTransactions = () => {
  return (
    <Grid xs={12} md={8} sx={{ mt: 6 }}>
      <Typography variant="h3">Past Transactions</Typography>
      <Typography variant="subtitle1">Within the last two years</Typography>
      <Grid sx={{ mt: 2 }}>
        <PastTransaction />
        <PastTransaction />
        <PastTransaction />
        <PastTransaction />
        <PastTransaction />
      </Grid>
    </Grid>
  );
};
