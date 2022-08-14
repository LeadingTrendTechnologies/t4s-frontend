import { LoadingButton } from '@mui/lab';
import { Button, Card, Divider, Grid, Skeleton, Stack, Typography } from '@mui/material';
import { useSnackbar } from 'notistack';
import React, { FC, useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { Transaction } from 'src/@types/transactions';
import { User } from 'src/@types/user';
import { createTransaction, deleteTransaction, updateTransaction } from 'src/api/transactions';
import useResponsive from 'src/hooks/useResponsive';
import { defaultTransaction } from 'src/pages/admin/ModifyTransaction';
import { PATH_DASHBOARD } from 'src/routes/paths';
import { ConfirmDeleteTransaction } from './ConfirmDeleteTransaction';
import { TransactionItemDisplay } from './TransactionItemDisplay';
import { TransactionUserInfo } from './TransactionUserInfo';

interface TransactionDetailsProps {
  isNew: boolean;
  transaction: Transaction;
  users: User[];
  isLoading: boolean;
}

export const TransactionDetails: FC<TransactionDetailsProps> = (props) => {
  const { isNew, transaction, users, isLoading } = props;
  const isMobile = useResponsive('down', 'sm');
  const { enqueueSnackbar } = useSnackbar();
  const navigate = useNavigate();

  const [transactionInfo, setTransactionInfo] = useState<Transaction>(defaultTransaction);
  const [showUpdateOptions, setShowUpdateOptions] = useState<boolean>(false);
  const [confirmDelete, setConfirmDelete] = useState<boolean>(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [editItems, setEditItems] = useState<boolean>(false);
  const [disableSaveButton, setDisableSaveButton] = useState<boolean>(true);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  useEffect(() => {
    onReset();
  }, [transaction]);

  useEffect(() => {
    const itemWithAmount: boolean = transactionInfo.items.every(
      (currentItem) => currentItem.takeAmount && currentItem.takeAmount > 0
    );

    if (isNew) {
      setDisableSaveButton(
        !itemWithAmount ||
          JSON.stringify(transaction.items) === JSON.stringify(transactionInfo.items)
      );
    } else {
      setDisableSaveButton(
        !itemWithAmount ||
          JSON.stringify(transaction.items) === JSON.stringify(transactionInfo.items)
      );
    }
  }, [transactionInfo]);

  useEffect(() => {
    if (editItems) {
      setShowUpdateOptions(true);
    }
  }, [editItems]);

  const onReset = () => {
    setTransactionInfo(JSON.parse(JSON.stringify(transaction)));
  };

  const onSave = async () => {
    setIsSaving(true);
    const { items, ...resetTransaction } = transactionInfo;

    const itemsWithAmounts = items.filter((item) => item.takeAmount > 0);

    if (transactionInfo._id) {
      await updateTransaction(transactionInfo._id, transaction, {
        ...resetTransaction,
        items: itemsWithAmounts,
      })
        .then(() => {
          requestComplete('Transaction successfully updated!');
        })
        .catch((error) => {
          requestFailed('Error when updating transaction, please try again.');
        })
        .finally(() => {
          setIsSaving(false);
        });
    } else {
      const { _id, totalCount, createdAt, ...resetTransactionBody } = resetTransaction;
      await createTransaction({ ...resetTransactionBody, items: itemsWithAmounts })
        .then((res) => {
          requestComplete('Transaction successfully created!');
          navigate(`${PATH_DASHBOARD.transaction.root}/${res}`, {
            replace: true,
          });
        })
        .catch((error) => {
          requestFailed('Error when creating transaction, please try again.');
        })
        .finally(() => {
          setIsSaving(false);
        });
    }
  };

  const onCancel = () => {
    onReset();
    setShowUpdateOptions(false);
    setSelectedUser(null);
    setEditItems(false);
    setConfirmDelete(false);
  };

  const onToggleConfirmDialog = () => {
    setConfirmDelete((oldState) => !oldState);
  };

  const toggleEditItems = () => {
    setEditItems((oldState) => !oldState);
  };

  const requestComplete = (message: string) => {
    enqueueSnackbar(message);
    setShowUpdateOptions(false);
    setEditItems(false);
    setConfirmDelete(false);
  };

  const requestFailed = (message: string) => {
    enqueueSnackbar(message, { variant: 'error' });
  };

  const onDelete = async () => {
    setIsDeleting(true);
    await deleteTransaction(transaction._id)
      .then(() => {
        requestComplete('Transaction successfully deleted!');
        navigate(PATH_DASHBOARD.transaction.root);
        onCancel();
        onToggleConfirmDialog();
      })
      .catch((error) => {
        requestFailed('Error when deleting transaction, please try again.');
      })
      .finally(() => {
        setIsDeleting(false);
      });
  };

  return (
    <>
      <ConfirmDeleteTransaction
        open={confirmDelete}
        onCancel={onCancel}
        onDelete={onDelete}
        isDeleting={isDeleting}
      />
      <Card>
        {isLoading ? (
          <Grid sx={{ px: 3, mt: -4 }}>
            <Skeleton sx={{ width: isMobile ? '100%' : '50%', height: 300 }} />
          </Grid>
        ) : (
          <TransactionUserInfo
            users={users}
            transactionInfo={transactionInfo}
            setTransactionInfo={setTransactionInfo}
            isNew={isNew}
            showUpdateOptions={showUpdateOptions}
            onSave={onSave}
            onCancel={onCancel}
            onDelete={onToggleConfirmDialog}
            selectedUser={selectedUser}
            setSelectedUser={setSelectedUser}
            disableSaveButton={disableSaveButton}
            isSaving={isSaving}
          />
        )}

        {!isMobile && <Divider sx={{ mx: 3 }} flexItem orientation="horizontal" />}

        {isLoading ? (
          <Grid sx={{ px: 3, mt: -24, mb: -13 }}>
            <Skeleton sx={{ width: '100%', height: 800 }} />
          </Grid>
        ) : (
          <TransactionItemDisplay
            items={transactionInfo.items}
            setTransactionInfo={setTransactionInfo}
            toggleEdit={toggleEditItems}
            editItems={editItems}
          />
        )}

        {showUpdateOptions && isMobile && (
          <Stack direction="row" justifyContent="center" sx={{ mb: 3 }}>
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
      </Card>
    </>
  );
};
