import axiosInstance from 'src/utils/axios';

export const getSetting = async <T>(type: string): Promise<T> => {
  const response = await axiosInstance.get(`/setting/${type}`);
  return response.data;
};

export const saveSetting = async <T>(type: string, setting: T) => {
  await axiosInstance.put(`/setting/${type}`, setting);
};
