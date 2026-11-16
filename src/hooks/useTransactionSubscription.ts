import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Transaction } from 'src/@types/transactions';
import { applyTransactionChange } from 'src/api/applyTransactionChange';
import { getCognitoIdToken, subscribeToTransactions } from 'src/api/transactionSubscription';
import { APPSYNC_GRAPHQL_URL } from 'src/config';
import useAuth from 'src/hooks/useAuth';
import { QueryKey } from 'src/hooks/useQueryHook';

export const useTransactionSubscription = () => {
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (!APPSYNC_GRAPHQL_URL || !isAuthenticated) {
      return undefined;
    }

    const subscription = subscribeToTransactions({
      graphqlUrl: APPSYNC_GRAPHQL_URL,
      getIdToken: getCognitoIdToken,
      onChange: (change) => {
        queryClient.setQueryData<Transaction[] | undefined>([QueryKey.getTransactions], (current) =>
          applyTransactionChange(current, change)
        );
      },
    });

    return () => subscription.close();
  }, [isAuthenticated, queryClient]);
};
