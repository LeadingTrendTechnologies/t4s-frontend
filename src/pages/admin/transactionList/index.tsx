import { Button, Container, Stack } from '@mui/material';
import HeaderBreadcrumbs from 'src/components/HeaderBreadcrumbs';
import Iconify from 'src/components/Iconify';
import Page from 'src/components/Page';
import useSettings from 'src/hooks/useSettings';
import { PATH_DASHBOARD } from 'src/routes/paths';
import { Link as RouterLink } from 'react-router-dom';
import { Transaction } from 'src/@types/transactions';
import { QueryKey, useGetData } from 'src/hooks/useQueryHook';
import { useTransactionSubscription } from 'src/hooks/useTransactionSubscription';
import { getTransactions } from 'src/api/transactions';
import appIcons from 'src/appIcons';
import { Status } from '../../../components/RenderComponent';
import { TransactionTable } from './components/TransactionTable';

const TransactionList = () => {
  const { themeStretch } = useSettings();
  useTransactionSubscription();

  const {
    data: transactions = [],
    isLoading,
    status,
    refetch: refetchTransactions,
  } = useGetData<Transaction[]>(QueryKey.getTransactions, getTransactions, {
    refetchOnWindowFocus: true,
  });

  return (
    <Page title="Transaction: List">
      <Container maxWidth={themeStretch ? false : 'lg'}>
        <HeaderBreadcrumbs
          heading="Transaction List"
          links={[{ name: 'Dashboard', href: PATH_DASHBOARD.root }, { name: 'Transaction' }]}
          action={
            <Stack direction="row" spacing={3}>
              <Button
                variant="contained"
                component={RouterLink}
                to={PATH_DASHBOARD.transaction.new}
                startIcon={<Iconify icon={appIcons.plus} />}
              >
                New Transaction
              </Button>
              <Button
                variant="outlined"
                startIcon={<Iconify icon="subway:round-arrow-1" />}
                onClick={() => refetchTransactions()}
              >
                Refresh
              </Button>
            </Stack>
          }
        />
        <TransactionTable
          status={status as Status}
          transactions={transactions}
          isLoading={isLoading}
        />
      </Container>
    </Page>
  );
};

export default TransactionList;
