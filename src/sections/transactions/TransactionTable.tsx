import React from 'react';
import { ResponsiveTable } from 'src/components/table/ResponsiveTable';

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

export const TransactionTable = () => {
  return <ResponsiveTable columns={columns} rows={[]} isLoading={false} />;
};
