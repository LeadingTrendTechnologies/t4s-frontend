import { QueryClient, useQuery, useQueryClient } from 'react-query';

export enum QueryKey {
  schools = 'schools',
}

export const useGetData = (key: QueryKey, api: (params?: any) => any) => {
  return useQuery(key, api, {
    refetchOnWindowFocus: false,
    refetchOnMount: false,
  });
};
