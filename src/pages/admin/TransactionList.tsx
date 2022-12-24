import { Button, Container } from '@mui/material';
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

  const { data } = useGetData(QueryKey.events, getEvents);

  const [transactions, setTransactions] = useState<TransactionDisplay[]>([]);
  const [event, setEvent] = useState<Event | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [status, setStatus] = useState<Status>(Status.loading);

  useEffect(() => {
    if (data) {
      setEvent(data[0]);
    }
  }, [data]);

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
            transactionList.push({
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

  useEffect(() => {
    setStatus(Status.loading);
    setIsLoading(true);
    getTransactions(event?._id || 'needs-event')
      .then((response) => {
        const formattedTransactions = response.map((transaction: Transaction) => {
          const { createdAt, ...restTransaction } = transaction;
          return {
            ...restTransaction,
            time: formatTime(createdAt),
          };
        });
        setTransactions(formattedTransactions);
        setStatus(Status.success);
      })
      .catch((err) => {
        setStatus(Status.error);
        console.error(err);
      });
  }, [event]);

  return (
    <Page title="Transaction: List">
      <Container maxWidth={themeStretch ? false : 'lg'}>
        <HeaderBreadcrumbs
          heading="Transaction List"
          links={[{ name: 'Dashboard', href: PATH_DASHBOARD.root }, { name: 'Transaction' }]}
          action={
            <Button
              variant="contained"
              component={RouterLink}
              to={PATH_DASHBOARD.transaction.new}
              startIcon={<Iconify icon={appIcons.plus} />}
            >
              New Transaction
            </Button>
          }
        />
        <TransactionTable status={status} transactions={transactions} isLoading={isLoading} />
      </Container>
    </Page>
  );
};

export default TransactionList;
