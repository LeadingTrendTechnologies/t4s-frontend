import { Button, Container, Stack } from '@mui/material';
import React, { useEffect, useState } from 'react';
import HeaderBreadcrumbs from 'src/components/HeaderBreadcrumbs';
import Iconify from 'src/components/Iconify';
import Page from 'src/components/Page';
import useSettings from 'src/hooks/useSettings';
import { PATH_DASHBOARD } from 'src/routes/paths';
import { TransactionTable } from 'src/sections/transactions/TransactionTable';
import { Link as RouterLink } from 'react-router-dom';
import { Transaction, TransactionDisplay } from 'src/@types/transactions';
import { getEvents } from 'src/api/calendar';
import { QueryKey, useGetData } from 'src/hooks/useQueryHook';
import { Event } from 'src/@types/calendar';
import { getTransactions } from 'src/api/transactions';
import { formatTime } from 'src/utils/formatTime';
import { socket } from 'src/socket';
import socketIO from 'src/models/socketIO';
import appIcons from 'src/appIcons';
import { Status } from '../../components/RenderComponent';

const TransactionList = () => {
  const { themeStretch } = useSettings();

  const [transactions, setTransactions] = useState<TransactionDisplay[]>([]);
  const [event, setEvent] = useState<Event | null>(null);
  const [status, setStatus] = useState<Status>(Status.loading);

  const {
    data: events,
    isLoading: isLoadingEvents,
    status: eventStatus,
  } = useGetData(QueryKey.events, getEvents);
  const {
    data: transactionsData,
    isLoading: isLoadingTransactions,
    status: transactionStatus,
    refetch: refetchTransactions,
    isFetching: isFetchingTransactions,
  } = useGetData(
    [QueryKey.getTransactions, event?._id || 'needs-event'],
    () => getTransactions(event?._id || 'needs-event'),
    {
      enabled: !isLoadingEvents,
      select: (data: Transaction[]) => {
        if (!data) return [];

        return data.map((transaction: Transaction) => {
          const { createdAt, ...restTransaction } = transaction;
          return {
            ...restTransaction,
            time: formatTime(createdAt),
          };
        });
      },
    }
  );

  useEffect(() => {
    if (events) {
      setEvent(events[0]);
    }
  }, [events]);

  useEffect(() => {
    if (transactionsData) {
      setTransactions(transactionsData);
    }
  }, [transactionsData]);

  useEffect(() => {
    if (
      eventStatus === Status.loading ||
      transactionStatus === Status.loading ||
      isFetchingTransactions
    ) {
      setStatus(Status.loading);
    } else if (eventStatus === Status.success && transactionStatus === Status.success) {
      setStatus(Status.success);
    } else if (eventStatus === Status.error || transactionStatus === Status.error) {
      setStatus(Status.error);
    }
  }, [eventStatus, transactionStatus, isFetchingTransactions]);

  useEffect(() => {
    socket.on('transactionUpdate', (data) => {
      onTransactionChange(data.operationType, data.document);
    });
  }, []);

  const onTransactionChange = (operationType: string, document: any) => {
    if (document) {
      switch (operationType) {
        case socketIO.transaction.create:
          setTransactions((totalTransactions) => {
            const transactionList = [...totalTransactions];
            const { createdAt, ...restTransaction } = document;
            transactionList.unshift({
              ...restTransaction,
              time: formatTime(createdAt),
            });

            return transactionList;
          });
          break;

        case socketIO.transaction.delete:
          setTransactions((totalTransactions) => {
            const transactionList = [...totalTransactions];
            const index = transactionList.findIndex(
              (transaction) => transaction._id === document._id
            );
            transactionList.splice(index, 1);

            return transactionList;
          });
          break;

        case socketIO.transaction.update:
          setTransactions((totalTransactions) => {
            const transactionList = [...totalTransactions];
            const index = transactionList.findIndex(
              (transaction) => transaction._id === document._id
            );
            const { createdAt, ...restTransaction } = document;

            transactionList[index] = { ...restTransaction, time: formatTime(createdAt) };
            return transactionList;
          });
          break;
        default:
          break;
      }
    }
  };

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
          status={status}
          transactions={transactions}
          isLoading={isLoadingEvents || isLoadingTransactions}
        />
      </Container>
    </Page>
  );
};

export default TransactionList;
