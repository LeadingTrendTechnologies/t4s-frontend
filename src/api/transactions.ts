import axiosInstance from 'src/utils/axios';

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
