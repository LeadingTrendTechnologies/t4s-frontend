import { Button, Container } from '@mui/material';
import React, { useEffect, useState } from 'react';
import HeaderBreadcrumbs from 'src/components/HeaderBreadcrumbs';
import Iconify from 'src/components/Iconify';
import Page from 'src/components/Page';
import useSettings from 'src/hooks/useSettings';
import { PATH_DASHBOARD, PATH_PAGE } from 'src/routes/paths';
import { TransactionTable } from 'src/sections/transactions/TransactionTable';
import { Link as RouterLink } from 'react-router-dom';
import { Transaction, TransactionDisplay } from 'src/@types/transactions';
import { getEvents } from 'src/api/calendar';
import { useGetData, QueryKey } from 'src/hooks/useQueryHook';
import { Event } from 'src/@types/calendar';
import { getTransactions } from 'src/api/transactions';
import { formatTime } from 'src/utils/formatTime';

const TransactionList = () => {
  const { themeStretch } = useSettings();

  const { data } = useGetData(QueryKey.events, getEvents);

  const [transactions, setTransactions] = useState<TransactionDisplay[]>([]);
  const [event, setEvent] = useState<Event | null>(null);

  useEffect(() => {
    if (data) {
      setEvent(data[0]);
    }
  }, [data]);

  useEffect(() => {
    if (event) {
      getTransactions(event._id)
        .then((response) => {
          const formattedTransactions = response.map((transaction: Transaction) => {
            const { createdAt, ...restTransaction } = transaction;
            return {
              ...restTransaction,
              time: formatTime(createdAt),
            };
          });
          setTransactions(formattedTransactions);
        })
        .catch((err) => {
          console.error(err);
        });
    }
  }, [event]);

  return (
    <Page title="Transaction: List">
      <Container maxWidth={themeStretch ? false : 'lg'}>
        <HeaderBreadcrumbs
          heading="Transaction List"
          links={[
            { name: 'Dashboard', href: PATH_DASHBOARD.root },
            { name: 'Transaction' },
            { name: 'List' },
          ]}
          action={
            <Button
              variant="contained"
              component={RouterLink}
              to={PATH_DASHBOARD.transaction.new}
              startIcon={<Iconify icon={'eva:plus-fill'} />}
            >
              New Transaction
            </Button>
          }
        />
        <TransactionTable transactions={transactions} />
      </Container>
    </Page>
  );
};

export default TransactionList;
