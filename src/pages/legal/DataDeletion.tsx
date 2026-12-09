import { Box, Link, Typography } from '@mui/material';
import { email } from 'src/utils/getBaseInfo';
import { PATH_PAGE } from 'src/routes/paths';
import DataDeletionForm from './DataDeletionForm';
import LegalPage, { LegalLink } from './LegalPage';

export default function DataDeletion() {
  return (
    <LegalPage title="Data deletion request">
      <Box sx={{ mb: 2 }}>
        <Typography variant="h3">Data deletion request</Typography>
        <Typography variant="body1">Last updated: December 8, 2026</Typography>
      </Box>
      <Typography variant="body1" sx={{ mb: 2 }}>
        You can ask Tools-4-Schools to delete personal information we hold about you. That includes
        teacher and shopper details you gave us when reserving or checking out supplies, contact
        information you sent us, and an admin account if you have one.
      </Typography>
      <Typography variant="body1" sx={{ mb: 2 }}>
        Submit the form below. We email the request to our staff, who will follow up at the address
        you provide. We may keep information we still need for a legal obligation, for a reservation
        or checkout record, or to finish a request you already made. Our{' '}
        <LegalLink to={PATH_PAGE.privacy}>Privacy Policy</LegalLink> describes this in more detail.
      </Typography>
      <Typography variant="body1" sx={{ mb: 3 }}>
        You can also email <Link href={`mailto:${email}`}>{email}</Link>.
      </Typography>
      <DataDeletionForm />
    </LegalPage>
  );
}
