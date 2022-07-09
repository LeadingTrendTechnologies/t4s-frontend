import axiosInstance from 'src/utils/axios';

export const getItemsInCart = (bin: string) => {
  return axiosInstance.get(`/shopping/bin/${bin}`);
};
