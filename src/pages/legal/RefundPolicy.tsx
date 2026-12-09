import { Box, Link, Typography } from '@mui/material';
import useAddress from 'src/hooks/useAddress';
import { email } from 'src/utils/getBaseInfo';
import LegalPage from './LegalPage';

export default function RefundPolicy() {
  const { address, link } = useAddress();

  return (
    <LegalPage title="Refund Policy">
      <Box sx={{ mb: 2 }}>
        <Typography variant="h3">Refund Policy</Typography>
        <Typography variant="body1">Last updated: December 8, 2026</Typography>
      </Box>
      <Typography variant="body1" sx={{ mb: 2 }}>
        Tools-4-Schools provides classroom supplies at no charge. Supplies are donated or purchased
        for the program. They are not sold, and a checkout is not a purchase. There is no payment
        to refund.
      </Typography>
      <Typography variant="body1" sx={{ mb: 2 }}>
        If you check out supplies you do not use, you may return them in person at{' '}
        <Link href={link} target="_blank" rel="noopener noreferrer">
          {address}
        </Link>
        .
      </Typography>
      <Typography variant="body1">
        Questions about a return can be sent to <Link href={`mailto:${email}`}>{email}</Link>.
      </Typography>
    </LegalPage>
  );
}
