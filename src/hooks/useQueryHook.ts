import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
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
  contactList = 'contact-list',
  contact = 'contact',
  contactUnreadCount = 'contact-unread-count',
}

const toQueryKey = (key: unknown) => (Array.isArray(key) ? key : [key]);

const asLoadingStatus = (status: string) => (status === 'pending' ? 'loading' : status);

export const useGetData = <T>(key: any, api: (params?: any) => any, settings?: any) => {
  const query = useQuery<T>({
    queryKey: toQueryKey(key),
    queryFn: () => api(),
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    ...settings,
  });

  return {
    ...query,
    status: asLoadingStatus(query.status),
  };
};

interface MutateDataProps<T extends object> {
  id?: string;
  data?: T;
}

export const useInvalidateQueries = (invalidateKey?: QueryKey[]) => {
  const queryClient = useQueryClient();
  return useCallback(async () => {
    if (invalidateKey) {
      for (const key of invalidateKey) {
        await queryClient.invalidateQueries({ queryKey: [key], refetchType: 'all' });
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

  const mutation = useMutation({
    ...options,
    mutationFn: async (data: MutateDataProps<T>) => {
      if (data.id) {
        return api(data.id, data.data);
      }
      return api(data.data);
    },
    onSuccess: async (...args: unknown[]) => {
      await invalidateQueries();
      await options?.onSuccess?.(...args);
    },
  });

  return {
    ...mutation,
    isLoading: mutation.isPending,
    status: asLoadingStatus(mutation.status),
  };
};
