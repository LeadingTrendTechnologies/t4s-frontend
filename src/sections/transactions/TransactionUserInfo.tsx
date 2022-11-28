import { LoadingButton } from '@mui/lab';
import { Button, Divider, Stack, Typography } from '@mui/material';
import React, { FC, useState } from 'react';
import { Transaction } from 'src/@types/transactions';
import { User } from 'src/@types/user';
import appIcons from 'src/appIcons';
import Iconify from 'src/components/Iconify';
import useResponsive from 'src/hooks/useResponsive';
import { formatTime } from 'src/utils/formatTime';
import { SelectUserDialog } from './SelectUserDialog';

interface TransactionUserInfosProps {
  isNew: boolean;
  users: User[];
  transactionInfo: Transaction;
  setTransactionInfo: React.Dispatch<React.SetStateAction<Transaction>>;
  showUpdateOptions: boolean;
  disableSaveButton: boolean;
  onSave: () => void;
  onCancel: () => void;
  onDelete: () => void;
  selectedUser: User | null;
  setSelectedUser: React.Dispatch<React.SetStateAction<User | null>>;
  isSaving: boolean;
}

export const TransactionUserInfo: FC<TransactionUserInfosProps> = (props) => {
  const {
    isNew,
    users,
    transactionInfo,
    setTransactionInfo,
    showUpdateOptions,
    onSave,
    onCancel,
    onDelete,
    selectedUser,
    disableSaveButton,
    setSelectedUser,
    isSaving,
  } = props;
  const isMobile = useResponsive('down', 'sm');

  const [addUser, setAddUser] = useState<boolean>(false);

  const toggleOpen = () => {
    setAddUser((oldState) => !oldState);
  };

  const addUserClick = () => {
    if (isNew) {
      toggleOpen();
    } else {
      onDelete();
    }
  };

  const onUserChange = (user: User) => {
    setTransactionInfo((oldState) => {
      return {
        ...oldState,
        name: `${user.firstName} ${user.lastName}`,
        email: user.email,
        school: user.school,
        grade: user.grade,
        userId: user.userId,
        classLoad: user.classLoad || 0,
      };
    });
    toggleOpen();
  };

  return (
    <>
      <SelectUserDialog
        openDialog={addUser}
        handleClose={toggleOpen}
        users={users}
        onUserChange={onUserChange}
        selectedUser={selectedUser}
        setSelectedUser={setSelectedUser}
      />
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
              startIcon={<Iconify icon={isNew ? appIcons.editPencil : appIcons.trash} />}
              onClick={addUserClick}
            >
              {isNew ? 'Select User' : 'Delete Transaction'}
            </Button>
          </Stack>
          {transactionInfo.userId ? (
            <>
              {transactionInfo.createdAt && (
                <Typography variant="subtitle2">
                  <b>Time:</b> {formatTime(new Date(transactionInfo.createdAt))}
                </Typography>
              )}

              <Typography variant="subtitle2" sx={{ mt: 0.5 }}>
                <b>Name:</b> {transactionInfo.name}
              </Typography>
              <Typography variant="body2" sx={{ mt: 0.5 }}>
                <b>Email:</b> {transactionInfo.email}
              </Typography>
              <Typography variant="body2" sx={{ mt: 0.5 }}>
                <b>School:</b> {transactionInfo.school}
              </Typography>

              <Typography variant="body2" sx={{ mt: 0.5 }}>
                <b>Grade:</b> {transactionInfo.grade}
              </Typography>
            </>
          ) : (
            <Typography>No user data</Typography>
          )}
        </Stack>
        <Stack sx={{ width: '50%' }} alignItems="flex-end">
          {showUpdateOptions && !isMobile && (
            <Stack direction="row">
              <Button onClick={onCancel} variant="contained" sx={{ mr: 2 }}>
                Cancel Changes
              </Button>
              <LoadingButton
                loading={isSaving}
                disabled={disableSaveButton}
                onClick={onSave}
                variant="contained"
              >
                Save Changes
              </LoadingButton>
            </Stack>
          )}
        </Stack>
      </Stack>
    </>
  );
};
