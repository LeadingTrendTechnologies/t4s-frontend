import { Button, Container } from '@mui/material';
import React from 'react';
import HeaderBreadcrumbs from 'src/components/HeaderBreadcrumbs';
import Iconify from 'src/components/Iconify';
import Page from 'src/components/Page';
import useSettings from 'src/hooks/useSettings';
import { PATH_DASHBOARD } from 'src/routes/paths';
import { TransactionTable } from 'src/sections/transactions/TransactionTable';
import { Link as RouterLink } from 'react-router-dom';

const TransactionList = () => {
  const { themeStretch } = useSettings();

  return (
    <Page title="Transaction: List">
      <Container maxWidth={themeStretch ? false : 'lg'}>
        <HeaderBreadcrumbs
          heading="User List"
          links={[
            { name: 'Dashboard', href: PATH_DASHBOARD.root },
            { name: 'Transaction' },
            { name: 'List' },
          ]}
          action={
            <Button
              variant="contained"
              component={RouterLink}
              to={PATH_DASHBOARD.user.new}
              startIcon={<Iconify icon={'eva:plus-fill'} />}
            >
              New User
            </Button>
          }
        />
        <TransactionTable />
      </Container>
    </Page>
  );
};

export default TransactionList;
