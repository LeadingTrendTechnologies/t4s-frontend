import { useMutation, useQuery, useQueryClient } from 'react-query';
import { useCallback } from 'react';

export enum QueryKey {
  reservationEmailText = 'reservation-email-text',
  schools = 'schools',
  userInventory = 'user-Inventory',
  adminInventory = 'admin-Inventory',
  shoppers = 'shoppers',
  events = 'events',
  adminEvents = 'admin-events',
  event = 'event',
  spots = 'spots',
  transaction = 'transaction',
  getTransactions = 'get-transactions',
  pastEvents = 'past-events',
  shopper = 'shopper',
  reservations = 'reservations',
}

export const useGetData = <T>(key: any, api: (params?: any) => any, settings?: any) =>
  useQuery<T>(key, api, {
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    ...settings,
  });

interface MutateDataProps<T extends object> {
  id?: string;
  data?: T;
}

export const useInvalidateQueries = (invalidateKey?: QueryKey[]) => {
  const queryClient = useQueryClient();
  return useCallback(async () => {
    if (invalidateKey) {
      for (const key of invalidateKey) {
        await queryClient.invalidateQueries(key);
        await queryClient.invalidateQueries(key, { refetchInactive: true });
      }
    }
  }, [queryClient, invalidateKey]);
};

export const useMutateData = <T extends object>(
  api: (param0?: any, param1?: any) => any,
  invalidateKey?: QueryKey[]
) => {
  const invalidateQueries = useInvalidateQueries(invalidateKey);

  return useMutation(
    async (data: MutateDataProps<T>) => {
      if (data.id) {
        return api(data.id, data.data);
      }
      return api(data.data);
    },
    {
      onSuccess: async () => {
        await invalidateQueries();
      },
    }
  );
};
