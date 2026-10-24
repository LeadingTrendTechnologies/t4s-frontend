import { ShopperResponse } from 'src/@types/shopping';
import { UserRequestBody } from 'src/@types/user';
import { awsAxiosInstance, axiosInstance } from 'src/utils/axios';

export const getShopper = async ({ shopperId, checkLastUpdated = false, getShoppingTimer = false }:{ shopperId: string, checkLastUpdated?: boolean, getShoppingTimer?: boolean }): Promise<ShopperResponse> => {
  let url = `/shopper/${shopperId}`;
  if (checkLastUpdated) {
    url += `?checkLastUpdated=${checkLastUpdated}`;
  }
  if (getShoppingTimer) {
    url += `&getShoppingTimer=${getShoppingTimer}`;
  }
  const response = await awsAxiosInstance.get(url);
  return response.data;
};

export const getUserWithPastTransactions = async (userId: string) => {
  const response = await axiosInstance.get(`/user/${userId}/transactions`);
  return response.data;
};

export const getShoppers = async () => {
  const response = await awsAxiosInstance.get(`/shopper/list`);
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
