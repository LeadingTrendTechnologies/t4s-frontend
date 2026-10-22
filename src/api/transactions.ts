import { Transaction, TransactionBody } from 'src/@types/transactions';
import {axiosInstance} from 'src/utils/axios';

export const getTransactions = async (eventId: string) => {
  const response = await axiosInstance.get(`/transaction/${eventId}/list`);
  return response.data;
};

export const getTransaction = async (transactionId: string) => {
  const response = await axiosInstance.get(`/transaction/${transactionId}`);
  return response.data;
};

export const deleteTransaction = async (transactionId: string) => {
  await axiosInstance.delete(`/transaction/${transactionId}`);
};

export const createTransaction = async (transactionBody: TransactionBody) => {
  const response = await axiosInstance.post(`/transaction`, transactionBody);
  return response.data;
};

export const updateTransaction = async (
  id: string,
  oldTransaction: Transaction,
  newTransaction: Transaction
) => {
  await axiosInstance.put(`/transaction/${id}`, {
    oldTransaction,
    newTransaction,
  });
};
