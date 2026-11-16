import { Transaction } from 'src/@types/transactions';
import { filterRows } from 'src/utils/filterRows';

export const filterTransactions = (transactions: Transaction[], searchText: string) =>
  filterRows(transactions, searchText);
