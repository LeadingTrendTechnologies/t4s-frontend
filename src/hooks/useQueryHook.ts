import { useMutation, useQuery, useQueryClient } from 'react-query';
import { useCallback } from 'react';

export enum QueryKey {
  reservationEmailText = 'reservation-email-text',
  schools = 'schools',
  schoolList = 'school-list',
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
  pastEventTransactions = 'past-event-transactions',
  itemReport = 'item-report',
  shopper = 'shopper',
  reservations = 'reservations',
  shopperReservations = 'shopper-reservations',
  eventAvailableSpots = 'event-available-spots',
  accounts = 'accounts',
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
        // String keys and [key, ...] query keys are matched separately in react-query v3.
        await queryClient.invalidateQueries(key, { refetchInactive: true });
        await queryClient.invalidateQueries([key], { refetchInactive: true });
      }
    }
  }, [queryClient, invalidateKey]);
};

export const useMutateData = <T extends object>(
  api: (param0?: any, param1?: any) => any,
  invalidateKey?: QueryKey[],
  options?: any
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
      ...options,
      onSuccess: async () => {
        await invalidateQueries();
        options?.onSuccess?.();
      },
    }
  );
};
