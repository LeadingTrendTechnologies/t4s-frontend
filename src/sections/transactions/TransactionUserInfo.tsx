import { Button, Divider, Stack, Typography } from '@mui/material';
import React, { FC } from 'react';
import { Transaction } from 'src/@types/transactions';
import { User } from 'src/@types/user';
import Iconify from 'src/components/Iconify';
import useResponsive from 'src/hooks/useResponsive';
import { formatTime } from 'src/utils/formatTime';

interface TransactionUserInfosProps {
  isNew: boolean;
  transaction: Transaction;
  users: User[];
}

export const TransactionUserInfo: FC<TransactionUserInfosProps> = (props) => {
  const { isNew, transaction, users } = props;
  const isMobile = useResponsive('down', 'sm');

  return (
    <Stack
      spacing={{ md: 5 }}
      direction={{ xs: 'column', md: 'row' }}
      divider={
        <Divider
          flexItem
          orientation={isMobile ? 'horizontal' : 'vertical'}
          sx={{ borderStyle: isMobile ? 'solid' : 'dashed', pt: isMobile ? 2 : 0 }}
        />
      }
      sx={{ p: 3, pb: 2 }}
    >
      <Stack sx={{ width: isMobile ? '100%' : '50%' }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
          <Typography variant="h6" sx={{ color: 'text.disabled' }}>
            User:
          </Typography>

          <Button
            size="small"
            startIcon={<Iconify icon={isNew ? 'eva:edit-fill' : 'eva:trash-2-outline'} />}
          >
            {isNew ? 'Select User' : 'Delete Transaction'}
          </Button>
        </Stack>
        {transaction._id ? (
          <>
            <Typography variant="subtitle2">
              <b>Time:</b> {formatTime(new Date(transaction.createdAt))}
            </Typography>
            <Typography variant="subtitle2" sx={{ mt: 0.5 }}>
              <b>Name:</b> {transaction.name}
            </Typography>
            <Typography variant="body2" sx={{ mt: 0.5 }}>
              <b>Email:</b> {transaction.email}
            </Typography>
            <Typography variant="body2" sx={{ mt: 0.5 }}>
              <b>School:</b> {transaction.school}
            </Typography>

            <Typography variant="body2" sx={{ mt: 0.5 }}>
              <b>Grade:</b> {transaction.grade}
            </Typography>
          </>
        ) : (
          <Typography>No user data</Typography>
        )}
      </Stack>
      <Stack sx={{ width: '50%' }}></Stack>
    </Stack>
  );
};
