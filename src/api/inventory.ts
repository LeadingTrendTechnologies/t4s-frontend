import axiosInstance from 'src/utils/axios';

export const getUserInventory = async () => {
  const response = await axiosInstance.get('/item/list');
  return response.data;
};

export const getAdminInventory = async () => {
  const response = await axiosInstance.get('/item/admin/list');
  return response.data;
};
