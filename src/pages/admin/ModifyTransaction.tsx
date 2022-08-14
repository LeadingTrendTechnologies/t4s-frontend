import { Container } from '@mui/material';
import React, { useEffect, useState } from 'react';
import { useLocation, useParams } from 'react-router';
import { Transaction } from 'src/@types/transactions';
import { getTransaction } from 'src/api/transactions';
import { getUsers } from 'src/api/user';
import HeaderBreadcrumbs from 'src/components/HeaderBreadcrumbs';
import Page from 'src/components/Page';
import { useGetData, QueryKey } from 'src/hooks/useQueryHook';
import useSettings from 'src/hooks/useSettings';
import { PATH_DASHBOARD } from 'src/routes/paths';
import { TransactionDetails } from 'src/sections/transactions/TransactionDetails';

export const defaultTransaction: Transaction = {
  _id: '',
  name: '',
  email: '',
  grade: '',
  school: '',
  classLoad: 0,
  totalCount: 0,
  userId: '',
  items: [],
  createdAt: '',
};

const ModifyTransaction = () => {
  const { pathname } = useLocation();
  const { id = '' } = useParams();
  const { themeStretch } = useSettings();

  const isNew = pathname.includes('new');

  const [transaction, setTransaction] = useState<Transaction | undefined>();
  const [isLoading, setIsLoading] = useState<boolean>(!isNew);

  const { data: users } = useGetData(QueryKey.users, getUsers, {
    enabled: isNew,
  });

  useEffect(() => {
    if (!isNew) {
      getTransaction(id).then((response) => {
        setTransaction(response);
        setIsLoading(false);
      });
    } else {
      setTransaction(defaultTransaction);
    }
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
        <TransactionDetails
          isNew={isNew}
          transaction={transaction || defaultTransaction}
          users={users || []}
          isLoading={isLoading}
        />
      </Container>
    </Page>
  );
};

export default ModifyTransaction;
