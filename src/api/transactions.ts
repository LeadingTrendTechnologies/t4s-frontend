import axiosInstance from 'src/utils/axios';

export const getTransactions = async (eventId: string) => {
  const response = await axiosInstance.get(`/transaction/${eventId}/list`);
  return response.data;
};
