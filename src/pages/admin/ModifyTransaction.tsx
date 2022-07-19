import { Container } from '@mui/material';
import React from 'react';
import { useLocation, useParams } from 'react-router';
import HeaderBreadcrumbs from 'src/components/HeaderBreadcrumbs';
import Page from 'src/components/Page';
import useSettings from 'src/hooks/useSettings';
import { PATH_DASHBOARD } from 'src/routes/paths';
import { TransactionDetails } from 'src/sections/transactions/TransactionDetails';

const ModifyTransaction = () => {
  const { pathname } = useLocation();
  const { id = '' } = useParams();
  const { themeStretch } = useSettings();

  const isNew = pathname.includes('new');

  return (
    <Page title="User: Create a new user">
      <Container maxWidth={themeStretch ? false : 'lg'}>
        <HeaderBreadcrumbs
          heading={isNew ? 'Create a new transaction' : 'Edit transaction'}
          links={[
            { name: 'Dashboard', href: PATH_DASHBOARD.root },
            { name: 'Transaction', href: PATH_DASHBOARD.transaction.list },
            { name: isNew ? 'New Transaction' : 'Edit Transaction' },
          ]}
        />
        <TransactionDetails isNew={isNew} transaction={undefined} />
      </Container>
    </Page>
  );
};

export default ModifyTransaction;
