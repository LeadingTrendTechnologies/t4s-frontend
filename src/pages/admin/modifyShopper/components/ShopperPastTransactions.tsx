import { Grid, Typography } from '@mui/material';
import { FC } from 'react';
import { Transaction } from 'src/@types/transactions';
import { PastTransaction } from './PastTransaction';

interface ShopperPastTransactionsProps {
  transactions: Transaction[];
}

export const ShopperPastTransactions: FC<ShopperPastTransactionsProps> = ({ transactions }) => (
  <Grid sx={{ mt: 6 }} size={{ xs: 12, md: 8 }}>
    <Typography variant="h3">Past Transactions</Typography>
    <Typography variant="subtitle1">Within the last two years</Typography>
    <Grid sx={{ mt: 2 }}>
      {transactions.map((transaction) => (
        <PastTransaction key={transaction._id} transaction={transaction} />
      ))}
    </Grid>
  </Grid>
);
