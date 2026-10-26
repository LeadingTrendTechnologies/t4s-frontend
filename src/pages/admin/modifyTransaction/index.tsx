import { Button, Container, Grid } from '@mui/material';
import { useEffect, useState } from 'react';
import { useLocation, useParams, useNavigate } from 'react-router';
import { Transaction } from 'src/@types/transactions';
import { getTransaction } from 'src/api/transactions';
import { getShoppers } from 'src/api/shopper';
import appIcons from 'src/appIcons';
import HeaderBreadcrumbs from 'src/components/HeaderBreadcrumbs';
import Iconify from 'src/components/Iconify';
import Page from 'src/components/Page';
import { useGetData, QueryKey } from 'src/hooks/useQueryHook';
import useSettings from 'src/hooks/useSettings';
import { PATH_DASHBOARD } from 'src/routes/paths';
import useResponsive from 'src/hooks/useResponsive';
import { TransactionDetails } from './components/TransactionDetails';
import { Shopper } from 'src/@types/shopping';

export const defaultTransaction: Transaction = {
  _id: '',
  name: '',
  email: '',
  grade: '',
  school: '',
  classLoad: 0,
  totalCount: 0,
  shopperId: '',
  items: [],
  createdAt: '',
};

const ModifyTransaction = () => {
  const { pathname } = useLocation();
  const { id = '' } = useParams();
  const { themeStretch } = useSettings();
  const navigate = useNavigate();
  const isMobile = useResponsive('down', 'sm');

  const isNew = pathname.includes('new');

  const [transaction, setTransaction] = useState<Transaction | undefined>();
  const [isLoading, setIsLoading] = useState<boolean>(!isNew);

  const { data: shoppers = [] } = useGetData<Shopper[]>(QueryKey.shoppers, getShoppers, {
    enabled: isNew,
  });

  useEffect(() => {
    if (!isNew) {
      getTransaction(id).then((response) => {
        const transaction = response;
        transaction.items = response.items.sort((a: any, b: any) => a.name.localeCompare(b.name));
        setTransaction(response);
        setIsLoading(false);
      });
    } else {
      setTransaction(defaultTransaction);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isNew]);

  return (
    <Page title={`Transaction: ${isNew ? 'Create a transaction' : 'Edit transaction'}`}>
      <Container maxWidth={themeStretch ? false : 'lg'}>
        <HeaderBreadcrumbs
          heading={isNew ? 'Create a new transaction' : 'Edit transaction'}
          links={[
            { name: 'Dashboard', href: PATH_DASHBOARD.root },
            { name: 'Transaction', href: PATH_DASHBOARD.transaction.list },
            { name: isNew ? 'New Transaction' : transaction?.name || 'Edit Transaction' },
          ]}
        />
        {isMobile && (
          <Grid
            sx={{
              pb: 3,
            }}
          >
            <Button variant="contained" onClick={() => navigate(PATH_DASHBOARD.transaction.list)}>
              <Iconify icon={appIcons.arrow.filled.left} width={20} height={20} />
              Back
            </Button>
          </Grid>
        )}

        <TransactionDetails
          isNew={isNew}
          transaction={transaction || defaultTransaction}
          shoppers={shoppers}
          isLoading={isLoading}
        />
      </Container>
    </Page>
  );
};

export default ModifyTransaction;
