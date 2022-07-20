import { Button, Card, Divider, Stack, Typography } from '@mui/material';
import React, { FC } from 'react';
import { Transaction } from 'src/@types/transactions';
import { User } from 'src/@types/user';
import Iconify from 'src/components/Iconify';
import useResponsive from 'src/hooks/useResponsive';
import { TransactionItemDisplay } from './TransactionItemDisplay';
import { TransactionUserInfo } from './TransactionUserInfo';

interface TransactionDetailsProps {
  isNew: boolean;
  transaction: Transaction;
  users: User[];
}

export const TransactionDetails: FC<TransactionDetailsProps> = (props) => {
  const { isNew, transaction, users } = props;
  const isMobile = useResponsive('down', 'sm');

  return (
    <Card>
      <TransactionUserInfo users={users} transaction={transaction} isNew={isNew} />
      {!isMobile && <Divider sx={{ mx: 3 }} flexItem orientation="horizontal" />}
      <TransactionItemDisplay items={transaction.items} />
    </Card>
  );
};
