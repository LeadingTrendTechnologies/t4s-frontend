import { Button, Card, Divider, Stack, Typography } from '@mui/material';
import React, { FC } from 'react';
import { Transaction } from 'src/@types/transactions';
import { getUsers } from 'src/api/user';
import Iconify from 'src/components/Iconify';
import { QueryKey, useGetData } from 'src/hooks/useQueryHook';
import useResponsive from 'src/hooks/useResponsive';

interface TransactionDetailsProps {
  isNew: boolean;
  transaction: Transaction | undefined;
}

export const TransactionDetails: FC<TransactionDetailsProps> = (props) => {
  const { isNew, transaction } = props;
  const upMd = useResponsive('up', 'md');
  const isMobile = useResponsive('down', 'sm');

  const { data, status } = useGetData(QueryKey.users, getUsers, {
    enabled: isNew,
  });

  console.log(data);

  return (
    <Card>
      <Stack
        spacing={{ xs: 2, md: 5 }}
        direction={{ xs: 'column', md: 'row' }}
        divider={
          <Divider
            flexItem
            orientation={upMd ? 'vertical' : 'horizontal'}
            sx={{ borderStyle: 'dashed' }}
          />
        }
        sx={{ p: 3 }}
      >
        <Stack sx={{ width: isMobile ? '100%' : '50%' }}>
          <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
            <Typography variant="h6" sx={{ color: 'text.disabled' }}>
              User:
            </Typography>

            {isNew && (
              <Button size="small" startIcon={<Iconify icon="eva:edit-fill" />}>
                Select User
              </Button>
            )}
          </Stack>
          {transaction?._id ? (
            <Typography>User Info</Typography>
          ) : (
            <Typography>No user data</Typography>
          )}
        </Stack>
        <Stack sx={{ width: '50%' }}></Stack>
      </Stack>
      {!isMobile && <Divider sx={{ mx: 3 }} flexItem orientation="horizontal" />}
      test
    </Card>
  );
};
