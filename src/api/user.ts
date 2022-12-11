import { UserRequestBody } from 'src/@types/user';
import axiosInstance from 'src/utils/axios';

export const getUser = async (userId: string) => {
  const response = await axiosInstance.get(`/user/${userId}`);
  return response.data;
};

export const getUserWithPastTransactions = async (userId: string) => {
  const response = await axiosInstance.get(`/user/${userId}/transactions`);
  return response.data;
};

export const getUsers = async () => {
  const response = await axiosInstance.get(`/user/all`);
  return response.data;
};

export const updateUser = async (userId: string, modifiedUser: UserRequestBody) => {
  const response = await axiosInstance.put(`/user/${userId}`, modifiedUser);
  return response.data;
};

export const createUser = async (modifiedUser: UserRequestBody) => {
  const response = await axiosInstance.post(`/user`, modifiedUser);
  return response.data;
};

export const deleteUser = async (userId: string) => {
  const response = await axiosInstance.delete(`/user/${userId}`);
  return response.data;
};
