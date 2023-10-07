import { useMutation, useQuery, useQueryClient } from 'react-query';

export enum QueryKey {
  schools = 'schools',
  userInventory = 'user-Inventory',
  adminInventory = 'admin-Inventory',
  users = 'users',
  events = 'events',
  event = 'event',
  spots = 'spots',
  transaction = 'transaction',
  getTransactions = 'get-transactions',
  pastEvents = 'past-events',
}

export const useGetData = (key: any, api: (params?: any) => any, settings?: any) =>
  useQuery(key, api, {
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    ...settings,
  });

interface MutateDataProps<T extends object> {
  id?: string;
  data?: T;
}

export const useMutateData = <T extends object>(
  api: (param0?: any, param1?: any) => any,
  invalidateKey?: QueryKey[]
) => {
  const queryClient = useQueryClient();

  return useMutation(
    async (data: MutateDataProps<T>) => {
      if (data.id) {
        return api(data.id, data.data);
      }
      return api(data.data);
    },
    {
      onSuccess: () => {
        queryClient.removeQueries(invalidateKey);
        queryClient.invalidateQueries(invalidateKey);
      },
    }
  );
};
