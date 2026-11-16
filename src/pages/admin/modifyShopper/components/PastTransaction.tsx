import { Accordion, AccordionSummary, Typography, AccordionDetails, Grid } from '@mui/material';
import { FC } from 'react';
import { Transaction, TransactionItem } from 'src/@types/transactions';
import Iconify from 'src/components/Iconify';
import { fDateTimeWithoutTime } from 'src/utils/formatTime';

interface PastTransactionProps {
  transaction: Transaction;
}

export const PastTransaction: FC<PastTransactionProps> = ({ transaction }) => {
  const items = transaction.items?.sort((a: any, b: any) => (a.name < b.name ? -1 : 1)) ?? [];
  const half = Math.ceil(items.length / 2);
  const firstHalf = items.slice(0, half);
  const secondHalf = items.slice(half);

  return (
    <Accordion style={{ border: '1px solid rgba(0, 0, 0, 0.1)', backgroundColor: 'white' }}>
      <AccordionSummary
        expandIcon={<Iconify icon={'eva:arrow-ios-downward-fill'} width={20} height={20} />}
      >
        <Typography>{fDateTimeWithoutTime(transaction.createdAt)}</Typography>
      </AccordionSummary>
      <AccordionDetails>
        <Grid container>
          <Grid size={{ xs: 12, sm: 6 }}>
            {firstHalf.map((item: TransactionItem) => (
              <Typography sx={{ my: 1 }} key={item._id}>
                {item.name} x{item.quantity}
              </Typography>
            ))}
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            {secondHalf.map((item) => (
              <Typography sx={{ my: 1 }} key={item._id}>
                {item.name} x{item.quantity}
              </Typography>
            ))}
          </Grid>
        </Grid>
      </AccordionDetails>
    </Accordion>
  );
};
