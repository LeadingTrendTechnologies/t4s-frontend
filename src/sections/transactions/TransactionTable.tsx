import React, { FC } from 'react';
import { Transaction } from 'src/@types/transactions';
import { ResponsiveTable } from 'src/components/table/ResponsiveTable';

interface TransactionTableProps {
  transactions: Transaction[];
}

const columns = [
  {
    name: 'Time',
    key: 'firstName',
  },
  {
    name: 'Name',
    key: 'lastName',
  },
  {
    name: 'School',
    key: 'school',
  },
  {
    name: 'Grade',
    key: 'grade',
  },
  {
    name: 'Email',
    key: 'email',
  },
  {
    name: 'Total Items',
    key: 'email',
  },
];

export const TransactionTable: FC<TransactionTableProps> = ({ transactions }) => {
  return <ResponsiveTable columns={columns} rows={transactions} isLoading={false} />;
};
