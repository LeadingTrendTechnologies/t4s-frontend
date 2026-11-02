import { Transaction, TransactionBody, TransactionItem } from 'src/@types/transactions';
import axiosInstance from 'src/utils/axios';

export const getTransactions = async ({ includeItems = false }: { includeItems?: boolean } = {}): Promise<Transaction[]> => {
  const params = new URLSearchParams();
  if (includeItems) {
    params.set('includeItems', 'true');
  }
  const response = await axiosInstance.get<Transaction[]>(`/transaction/list`, { params });
  return response.data;
};

export const getTransaction = async (transactionId: string) => {
  const response = await axiosInstance.get<Transaction>(`/transaction/${transactionId}`);
  return response.data;
};

export const deleteTransaction = async (transactionId: string) => {
  await axiosInstance.delete(`/transaction/${transactionId}`);
};

export const createTransaction = async (transactionBody: TransactionBody) => {
  const response = await axiosInstance.post<string>(`/transaction`, transactionBody);
  return response.data;
};

export const updateTransaction = async (
  id: string,
  items: TransactionItem[],
) => {
  await axiosInstance.put(`/transaction/${id}`, {
    items,
  });
};
