import { Shopper, ShopperResponse } from 'src/@types/shopping';
import { ShopperRequestBody } from 'src/@types/user';
import { awsAxiosInstance, axiosInstance } from 'src/utils/axios';

export const getShopper = async ({ shopperId, checkLastUpdated = false, getShoppingTimer = false, showAdminFields = false }:{ shopperId: string, checkLastUpdated?: boolean, getShoppingTimer?: boolean, showAdminFields?: boolean }): Promise<ShopperResponse> => {
  const params = new URLSearchParams();
  if (checkLastUpdated) {
    params.set('checkLastUpdated', 'true');
  }
  if (getShoppingTimer) {
    params.set('getShoppingTimer', 'true');
  }
  if (showAdminFields) {
    params.set('showAdminFields', 'true');
  }
  const response = await awsAxiosInstance.get<ShopperResponse>(`/shopper/${shopperId}`, { params });
  return response.data;
};

export const getUserWithPastTransactions = async (userId: string) => {
  const response = await axiosInstance.get(`/user/${userId}/transactions`);
  return response.data;
};

export const getShoppers = async (): Promise<Shopper[]> => {
  const response = await awsAxiosInstance.get<Shopper[]>(`/shopper/list`);
  return response.data;
};

export const updateUser = async (userId: string, modifiedUser: ShopperRequestBody) => {
  const response = await awsAxiosInstance.put(`/shopper/${userId}`, modifiedUser);
  return response.data;
};

export const createUser = async (modifiedUser: ShopperRequestBody) => {
  const response = await awsAxiosInstance.post(`/shopper`, modifiedUser);
  return response.data;
};

export const deleteShopper = async (shopperId: string) => {
  const response = await awsAxiosInstance.delete(`/shopper/${shopperId}`);
  return response.data;
};
