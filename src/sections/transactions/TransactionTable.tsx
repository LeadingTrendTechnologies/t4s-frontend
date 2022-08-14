import { useSnackbar } from 'notistack';
import { FC, useState } from 'react';
import { useNavigate } from 'react-router';
import { ModifyType, Row } from 'src/@types/table';
import { TransactionDisplay } from 'src/@types/transactions';
import { deleteTransaction } from 'src/api/transactions';
import { ResponsiveTable } from 'src/components/table/ResponsiveTable';
import { ModifyItemProvider } from 'src/contexts/ModifyItemContext';
import { PATH_DASHBOARD } from 'src/routes/paths';
import { ConfirmDeleteTransaction } from './ConfirmDeleteTransaction';

interface TransactionTableProps {
  transactions: TransactionDisplay[];
  isLoading: boolean;
}

const columns = [
  {
    name: 'Time',
    key: 'time',
  },
  {
    name: 'Name',
    key: 'name',
  },
  {
    name: 'School',
    key: 'school',
  },
  {
    name: 'Grade',
    key: 'grade',
  },
  {
    name: 'Email',
    key: 'email',
  },
  {
    name: 'Total Items',
    key: 'totalCount',
  },
];

export const TransactionTable: FC<TransactionTableProps> = ({ transactions, isLoading }) => {
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();

  const [confirmDelete, setConfirmDelete] = useState<boolean>(false);
  const [transactionId, setTransactionId] = useState<string>('');
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  const onModify = (type: ModifyType, transaction: Row) => {
    if (type === ModifyType.Edit) {
      navigate(`${PATH_DASHBOARD.transaction.root}/${transaction._id}`, {
        replace: true,
      });
    } else {
      setTransactionId(transaction._id);
      onToggleConfirmDialog();
    }
  };

  const onToggleConfirmDialog = () => {
    setConfirmDelete((oldState) => !oldState);
  };

  const onCancel = () => {
    onToggleConfirmDialog();
    setTransactionId('');
  };

  const onDelete = async () => {
    setIsDeleting(true);
    await deleteTransaction(transactionId)
      .then(() => {
        enqueueSnackbar('Transaction successfully deleted!');
        onCancel();
      })
      .catch((error) => {
        enqueueSnackbar('Error when deleting transaction, please try again.', { variant: 'error' });
      })
      .finally(() => {
        setIsDeleting(false);
        onCancel();
        onToggleConfirmDialog();
      });
  };

  return (
    <ModifyItemProvider>
      <ConfirmDeleteTransaction
        open={confirmDelete}
        onCancel={onCancel}
        onDelete={onDelete}
        isDeleting={isDeleting}
      />
      <ResponsiveTable
        isEditable
        columns={columns}
        rows={transactions}
        isLoading={isLoading}
        defaultOrderBy="time"
        onModify={onModify}
        defaultOrder="desc"
      />
    </ModifyItemProvider>
  );
};
