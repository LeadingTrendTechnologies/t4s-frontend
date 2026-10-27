import { AdminInputItem, Item, Locations } from 'src/@types/item';
import { awsAxiosInstance, axiosInstance } from 'src/utils/axios';

interface CartLocation {
  name: string;
  items: string[];
}

export const getInventory = async ({ onlyInStock = false, location, showAdminFields = false }: { onlyInStock?: boolean, location?: string, showAdminFields?: boolean }): Promise<Item[]> => {
  const params = new URLSearchParams();
  if (onlyInStock) {
    params.set('onlyInStock', 'true');
  }
  if (location) {
    params.set('location', location);
  }
  if (showAdminFields) {
    params.set('showAdminFields', 'true');
  }
  const response = await awsAxiosInstance.get<Item[]>(`/item/list`, { params });
  return response.data;
};

export const deleteItem = async (id: string) => {
  await awsAxiosInstance.delete(`/item/${id}`);
};

export const getItem = async (id: string) => {
  const response = await awsAxiosInstance.get(`/item/${id}`);
  return response.data;
};

export const createItem = async (item: AdminInputItem, locations: Locations): Promise<string> => {
  const response = await awsAxiosInstance.post(`/item`, {
    description: item.description,
    limit: item.limit || 0,
    locations,
    name: item.name,
    retail: item.retail || 0,
    minimum: item.minimum || 0,
  });
  return response.data.itemId as string;
};

export const updateItem = async (item: AdminInputItem, locations: Locations) => {
  await awsAxiosInstance.put(`/item/${item._id}`, {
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

export const downloadCart = async (): Promise<CartLocation[]> => {
  const response = await awsAxiosInstance.get<CartLocation[]>(`/generate/cart`);
  return response.data;
};
