import axiosInstance from 'src/utils/axios';

export type UpdatePasswordBody = {
  oldPassword: string;
  newPassword: string;
};

export type AccountListItem = {
  firstName: string;
  lastName: string;
  username: string;
  cognitoUsername?: string;
  email: string;
  groups: string[];
};

export type UpdateAccountBody = {
  firstName: string;
  lastName: string;
  email: string;
  username: string;
  group: string;
};

export type CreateAccountBody = UpdateAccountBody & {
  username: string;
  password: string;
};

export const updatePassword = async (body: UpdatePasswordBody) => {
  await axiosInstance.put('/account/password', body);
};

export const getAccountList = async (): Promise<AccountListItem[]> => {
  const response = await axiosInstance.get<AccountListItem[]>('/account/list');
  return response.data;
};

export const createAccount = async (body: CreateAccountBody) => {
  const response = await axiosInstance.post('/account', body);
  return response.data;
};

export const setAccountPassword = async (username: string, password: string) => {
  await axiosInstance.put(`/account/${encodeURIComponent(username)}/password`, { password });
};

export const updateAccount = async (username: string, body: UpdateAccountBody) => {
  const response = await axiosInstance.put(
    `/account/${encodeURIComponent(username)}`,
    body
  );
  return response.data;
};

export const deleteAccount = async (username: string) => {
  const response = await axiosInstance.delete(`/account/${encodeURIComponent(username)}`);
  return response.data;
};
