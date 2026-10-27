import { Transaction, TransactionBody } from 'src/@types/transactions';
import { awsAxiosInstance } from 'src/utils/axios';

export const getTransactions = async ({ includeItems = false }: { includeItems?: boolean } = {}): Promise<Transaction[]> => {
  const params = new URLSearchParams();
  if (includeItems) {
    params.set('includeItems', 'true');
  }
  const response = await awsAxiosInstance.get<Transaction[]>(`/transaction/list`, { params });
  return response.data;
};

export const getTransaction = async (transactionId: string) => {
  const response = await awsAxiosInstance.get<Transaction>(`/transaction/${transactionId}`);
  return response.data;
};

export const deleteTransaction = async (transactionId: string) => {
  await awsAxiosInstance.delete(`/transaction/${transactionId}`);
};

export const createTransaction = async (transactionBody: TransactionBody) => {
  const response = await awsAxiosInstance.post<string>(`/transaction`, transactionBody);
  return response.data;
};

export const updateTransaction = async (
  id: string,
  oldTransaction: Transaction,
  newTransaction: Transaction
) => {
  await awsAxiosInstance.put(`/transaction/${id}`, {
    oldTransaction,
    newTransaction,
  });
};
