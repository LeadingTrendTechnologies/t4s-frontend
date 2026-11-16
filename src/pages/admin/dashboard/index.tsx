import { Box } from '@mui/material';
import Page from 'src/components/Page';
import DownloadReport from 'src/pages/admin/dashboard/components/DownloadReport';
import DownloadReservations from 'src/pages/admin/dashboard/components/DownloadReservations';
import DownloadTransactions from 'src/pages/admin/dashboard/components/DownloadTransactions';

export default function GeneralApp() {
  return (
    <Page title="Dashboard">
      <Box
        sx={{
          display: 'grid',
          gap: 3,
          alignItems: 'start',
          justifyContent: 'start',
          gridTemplateColumns: {
            xs: 'minmax(0, 1fr)',
            sm: 'repeat(2, minmax(0, 400px))',
            md: 'repeat(3, minmax(0, 400px))',
          },
        }}
      >
        <DownloadReport />
        <DownloadReservations />
        <DownloadTransactions />
      </Box>
    </Page>
  );
}
