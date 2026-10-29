import { Card, Divider, Grid, Skeleton } from '@mui/material';
import { useSnackbar } from 'notistack';
import { FC, useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { Transaction } from 'src/@types/transactions';
import { createTransaction, deleteTransaction, updateTransaction } from 'src/api/transactions';
import useResponsive from 'src/hooks/useResponsive';
import usePermissions from 'src/hooks/usePermissions';
import { QueryKey, useInvalidateQueries } from 'src/hooks/useQueryHook';
import { defaultTransaction } from '../defaultTransaction';
import { PATH_DASHBOARD } from 'src/routes/paths';
import { ConfirmDeleteTransaction } from './ConfirmDeleteTransaction';
import { TransactionItemDisplay } from './TransactionItemDisplay';
import { TransactionShopperInfo } from './TransactionShopperInfo';
import { Shopper } from 'src/@types/shopping';
import { isConnectionError } from 'src/utils/axios';

interface TransactionDetailsProps {
  isNew: boolean;
  transaction: Transaction;
  shoppers: Shopper[];
  isLoading: boolean;
}

export const TransactionDetails: FC<TransactionDetailsProps> = (props) => {
  const { isNew, transaction, shoppers, isLoading } = props;
  const isMobile = useResponsive('down', 'sm');
  const { isDirector } = usePermissions();
  const { enqueueSnackbar } = useSnackbar();
  const navigate = useNavigate();
  const invalidateQueries = useInvalidateQueries([QueryKey.transaction, QueryKey.getTransactions]);

  const [transactionInfo, setTransactionInfo] = useState<Transaction>(defaultTransaction);
  const [showUpdateOptions, setShowUpdateOptions] = useState<boolean>(false);
  const [confirmDelete, setConfirmDelete] = useState<boolean>(false);
  const [selectedShopper, setSelectedShopper] = useState<Shopper | null>(transaction.shopperDetails ?? null);
  const [editItems, setEditItems] = useState<boolean>(false);
  const [disableSaveButton, setDisableSaveButton] = useState<boolean>(true);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  useEffect(() => {
    onReset();
    setSelectedShopper(transaction.shopperDetails ?? null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transaction]);

  useEffect(() => {
    const hasItemWithAmount: boolean =
      transactionInfo.items?.some((currentItem) => currentItem.quantity > 0) ?? false;

    setDisableSaveButton(
      !hasItemWithAmount ||
        JSON.stringify(transaction.items) === JSON.stringify(transactionInfo.items)
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
    const { items, ...resetTransaction } = transactionInfo;

    const itemsWithAmounts = items?.filter((item) => item.quantity > 0) ?? [];

    if (!itemsWithAmounts.length) {
      requestFailed('Transaction must have at least one item with an amount.');
      return;
    }

    setIsSaving(true);

    if (transactionInfo._id) {
      await updateTransaction(transactionInfo._id, itemsWithAmounts)
        .then(async () => {
          requestComplete('Transaction successfully updated!');
          await invalidateQueries();
        })
        .catch((error: unknown) => {
          if (!isConnectionError(error)) {
            requestFailed('Error when updating transaction, please try again.');
          }
        })
        .finally(() => {
          setIsSaving(false);
        });
    } else {
      const { _id, totalCount, createdAt, ...resetTransactionBody } = resetTransaction;
      await createTransaction({ ...resetTransactionBody, items: itemsWithAmounts.map((item) => ({ ...item, bin: '', description: '' })) ?? [], fullName: transactionInfo.fullName, email: transactionInfo.email, grade: transactionInfo.grade, school: transactionInfo.school, classLoad: transactionInfo.classLoad ?? 0, shopperId: transactionInfo.shopperId })
        .then((res) => {
          requestComplete('Transaction successfully created!');
          navigate(`${PATH_DASHBOARD.transaction.root}/${res}`, {
            replace: true,
          });
        })
        .catch((error: unknown) => {
          if (!isConnectionError(error)) {
            requestFailed('Error when creating transaction, please try again.');
          }
        })
        .finally(() => {
          setIsSaving(false);
        });
    }
  };

  const onCancel = () => {
    onReset();
    setShowUpdateOptions(false);
    setSelectedShopper(isNew ? null : transaction.shopperDetails ?? null);
    setEditItems(false);
    setConfirmDelete(false);
  };

  const onToggleConfirmDialog = () => {
    if (isDirector) return;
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
    if (isDirector) return;
    setIsDeleting(true);
    await deleteTransaction(transaction._id)
      .then(() => {
        requestComplete('Transaction successfully deleted!');
        navigate(PATH_DASHBOARD.transaction.root);
        onCancel();
        onToggleConfirmDialog();
      })
      .catch((error: unknown) => {
        if (!isConnectionError(error)) {
          requestFailed('Error when deleting transaction, please try again.');
        }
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
          <TransactionShopperInfo
            shoppers={shoppers}
            transactionInfo={transactionInfo}
            setTransactionInfo={setTransactionInfo}
            isNew={isNew}
            showUpdateOptions={showUpdateOptions}
            onSave={onSave}
            onCancel={onCancel}
            onDelete={onToggleConfirmDialog}
            selectedShopper={selectedShopper}
            setSelectedShopper={setSelectedShopper}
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
            items={transactionInfo.items ?? []}
            setTransactionInfo={setTransactionInfo}
            toggleEdit={toggleEditItems}
            editItems={editItems}
            onCancel={onCancel}
            onSave={onSave}
          />
        )}
      </Card>
    </>
  );
};
