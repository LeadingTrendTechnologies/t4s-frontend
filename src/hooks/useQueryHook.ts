import { useQuery } from 'react-query';

export enum QueryKey {
  schools = 'schools',
  userInventory = 'user-Inventory',
  adminInventory = 'admin-Inventory',
}

export const useGetData = (key: QueryKey, api: (params?: any) => any) =>
  useQuery(key, api, {
    refetchOnWindowFocus: false,
    refetchOnMount: false,
  });
