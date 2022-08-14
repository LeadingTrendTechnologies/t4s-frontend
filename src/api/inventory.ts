import { AdminItem, Locations } from 'src/@types/item';
import axiosInstance from 'src/utils/axios';

export const getUserInventory = async () => {
  const response = await axiosInstance.get('/item/list');
  return response.data;
};

export const getAdminInventory = async () => {
  const response = await axiosInstance.get('/item/admin/list');
  return response.data;
};

export const deleteItem = async (id: string) => {
  await axiosInstance.delete(`/item/${id}`);
};

export const getItem = async (id: string) => {
  const response = await axiosInstance.get(`/item/${id}`);
  return response.data;
};

export const createItem = async (item: AdminItem, locations: Locations) => {
  const response = await axiosInstance.post(`/item`, {
    description: item.description,
    limit: item.limit || 0,
    locations,
    name: item.name,
    retail: item.retail || 0,
    minimum: item.minimum || 0,
  });
  return response.data;
};

export const updateItem = async (item: AdminItem, locations: Locations) => {
  await axiosInstance.put(`/item/${item._id}`, {
    description: item.description,
    limit: item.limit || 0,
    locations,
    name: item.name,
    retail: item.retail || 0,
    minimum: item.minimum || 0,
  });
};

export const generateItemReport = async (startDate: string, endDate: string) => {
  const response = await axiosInstance.get(
    `/generate/report?startDate=${startDate}&endDate=${endDate}`,
    {
      responseType: 'blob',
    }
  );
  return response;
};

export const downloadCart = async () => {
  const response = await axiosInstance.get(`/generate/cart`, {
    responseType: 'blob',
  });
  return response;
};
