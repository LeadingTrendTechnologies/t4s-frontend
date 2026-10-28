import { awsAxiosInstance } from 'src/utils/axios';

export const getSetting = async <T>(type: string): Promise<T> => {
  const response = await awsAxiosInstance.get(`/setting/${type}`);
  return response.data;
};

export const saveSetting = async <T>(type: string, setting: T) => {
  await awsAxiosInstance.put(`/setting/${type}`, setting);
};
