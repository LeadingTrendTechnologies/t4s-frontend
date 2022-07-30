import { Button, Card, Divider, Stack, Typography } from '@mui/material';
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
}

export const TransactionDetails: FC<TransactionDetailsProps> = (props) => {
  const { isNew, transaction, users } = props;
  const isMobile = useResponsive('down', 'sm');
  const { enqueueSnackbar } = useSnackbar();
  const navigate = useNavigate();

  const [transactionInfo, setTransactionInfo] = useState<Transaction>(defaultTransaction);
  const [showUpdateOptions, setShowUpdateOptions] = useState<boolean>(false);
  const [confirmDelete, setConfirmDelete] = useState<boolean>(false);
  const [selectedUser, setSelectedUser] = useState<string>('');
  const [editItems, setEditItems] = useState<boolean>(false);

  useEffect(() => {
    onReset();
  }, [transaction]);

  useEffect(() => {
    const itemWithAmount = transactionInfo.items.find((currentItem) => currentItem.takeAmount > 0);

    if (isNew) {
      setShowUpdateOptions(
        !!itemWithAmount &&
          !!transactionInfo.userId &&
          JSON.stringify(transaction.items) !== JSON.stringify(transactionInfo.items)
      );
    } else {
      setShowUpdateOptions(
        !!itemWithAmount &&
          JSON.stringify(transaction.items) !== JSON.stringify(transactionInfo.items)
      );
    }
  }, [transactionInfo]);

  const onReset = () => {
    setTransactionInfo(JSON.parse(JSON.stringify(transaction)));
  };

  const onSave = async () => {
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
        });
    } else {
      const { _id, totalCount, createdAt, ...resetTransactionBody } = resetTransaction;
      await createTransaction({ ...resetTransactionBody, items: itemsWithAmounts })
        .then(() => {
          requestComplete('Transaction successfully created!');
        })
        .catch((error) => {
          requestFailed('Error when creating transaction, please try again.');
        });
    }
  };

  const onCancel = () => {
    onReset();
    setShowUpdateOptions(false);
    setSelectedUser('');
    toggleEditItems();
  };

  const onToggleConfirmDialog = () => {
    setConfirmDelete((oldState) => !oldState);
  };

  const toggleEditItems = () => {
    setEditItems((oldState) => !oldState);
  };

  const requestComplete = (message: string) => {
    enqueueSnackbar(message);
    navigate(PATH_DASHBOARD.transaction.root);
  };

  const requestFailed = (message: string) => {
    enqueueSnackbar(message, { variant: 'error' });
  };

  const onDelete = async () => {
    await deleteTransaction(transaction._id)
      .then(() => {
        requestComplete('Transaction successfully deleted!');
        onCancel();
        onToggleConfirmDialog();
      })
      .catch((error) => {
        requestFailed('Error when deleting transaction, please try again.');
      });
  };

  return (
    <>
      <ConfirmDeleteTransaction open={confirmDelete} onCancel={onCancel} onDelete={onDelete} />
      <Card>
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
        />
        {!isMobile && <Divider sx={{ mx: 3 }} flexItem orientation="horizontal" />}
        <TransactionItemDisplay
          items={transactionInfo.items}
          setTransactionInfo={setTransactionInfo}
          toggleEdit={toggleEditItems}
          editItems={editItems}
        />
        {showUpdateOptions && isMobile && (
          <Stack direction="row" justifyContent="center" sx={{ mb: 3 }}>
            <Button onClick={onCancel} variant="contained" sx={{ mr: 2 }}>
              Cancel Changes
            </Button>
            <Button onClick={onSave} variant="contained">
              Save Changes
            </Button>
          </Stack>
        )}
      </Card>
    </>
  );
};
