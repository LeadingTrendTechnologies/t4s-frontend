// components
import { Masonry } from '@mui/lab';
import Page from 'src/components/Page';
import useResponsive from 'src/hooks/useResponsive';
import DownloadReport from 'src/pages/admin/dashboard/components/DownloadReport';
import DownloadReservations from 'src/pages/admin/dashboard/components/DownloadReservations';
import DownloadTransactions from 'src/pages/admin/dashboard/components/DownloadTransactions';

// ----------------------------------------------------------------------

const getColumnNumber = (isMobile: boolean | undefined, isMd: boolean | undefined) => {
  if (isMobile) {
    return 1;
  }

  if (isMd) {
    return 2;
  }

  return 3;
};

export default function GeneralApp() {
  const isMobile = useResponsive('down', 'sm');
  const isMd = useResponsive('down', 'md');

  return (
    <Page title="Dashboard">
      <Masonry columns={getColumnNumber(isMobile, isMd)} spacing={3} sx={{ ml: 0 }}>
        <DownloadReport />
        <DownloadReservations />
        <DownloadTransactions />
      </Masonry>
    </Page>
  );
}
