import {
  Card,
  Container,
  Grid,
  InputAdornment,
  Stack,
  StackProps,
  styled,
  TextField,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { useSnackbar } from 'notistack';
import { FC, useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { ModifyType } from 'src/@types/table';
import { Transaction } from 'src/@types/transactions';
import { deleteTransaction } from 'src/api/transactions';
import { ResponsiveTable } from 'src/components/table/ResponsiveTable';
import { ModifyItemProvider } from 'src/contexts/ModifyItemContext';
import { PATH_DASHBOARD } from 'src/routes/paths';
import { Icon } from '@iconify/react';
import { ConfirmDeleteTransaction } from '../../modifyTransaction/components/ConfirmDeleteTransaction';
import RenderComponent, { Status } from 'src/components/RenderComponent';
import { TableWithSearchLoadingScreen } from 'src/components/loadingScreens';
import MobileTransactionRow from '../../modifyTransaction/components/MobileTransactionRow';
import { formatTime } from 'src/utils/formatTime';
import usePermissions from 'src/hooks/usePermissions';
import { isConnectionError } from 'src/utils/axios';

interface TransactionTableProps {
  transactions: Transaction[];
  isLoading: boolean;
  status: Status;
}

const columns = [
  {
    name: 'Time',
    value: (row: Transaction) => formatTime(row.createdAt),
  },
  {
    name: 'Name',
    key: 'fullName',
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

const ContentStyle = styled((props: StackProps) => <Stack spacing={5} {...props} />)(
  ({ theme }) => ({
    zIndex: 10,
    margin: 'auto',
    position: 'relative',
    [theme.breakpoints.up('sm')]: {
      paddingBottom: theme.spacing(15),
    },
  })
);

export const TransactionTable: FC<TransactionTableProps> = ({
  transactions,
  isLoading,
  status,
}) => {
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.only('xs'));
  const { isDirector } = usePermissions();

  const [confirmDelete, setConfirmDelete] = useState<boolean>(false);
  const [transactionId, setTransactionId] = useState<string>('');
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [searchText, setSearchText] = useState<string>('');
  const [data, setData] = useState<Transaction[]>([]);

  useEffect(() => {
    if (transactions) {
      setData(transactions);
    }
  }, [transactions]);

  useEffect(() => {
    if (searchText) {
      setData(
        transactions.filter((row) => {
          const rowValues = Object.values(row);
          for (let index = 0; index < rowValues.length; index++) {
            if (JSON.stringify(rowValues[index]).toLowerCase().includes(searchText.toLowerCase())) {
              return true;
            }
          }

          return false;
        })
      );
    } else {
      setData(transactions);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchText]);

  const onModify = (type: ModifyType, transaction: Transaction) => {
    if (type === ModifyType.Edit) {
      navigate(`${PATH_DASHBOARD.transaction.root}/${transaction._id}`, {
        replace: true,
      });
    } else if (!isDirector) {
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
      .catch((error: unknown) => {
        if (!isConnectionError(error)) {
          enqueueSnackbar('Error when deleting transaction, please try again.', { variant: 'error' });
        }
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
      <Container disableGutters={isMobile}>
        <ContentStyle>
          <Card variant="outlined" sx={{ borderRadius: isMobile ? 0 : '6px' }}>
            <Grid
              container
              sx={{
                mt: 3,
                px: 3,
                pb: 3,
                borderBottom: isMobile ? 'thin solid rgba(0, 0, 0, 0.12)' : '',
              }}
              justifyContent="flex-start"
            >
              <RenderComponent status={status}>
                <RenderComponent.Content>
                  <TextField
                    fullWidth={isMobile}
                    label="Search"
                    sx={{ width: isMobile ? '100%' : '400px', mt: isMobile ? 3 : 0 }}
                    onChange={(e) => setSearchText(e.target.value)}
                    value={searchText}
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          {searchText && (
                            <Icon
                              icon="bi:x-lg"
                              width={20}
                              style={{ marginRight: '0.5rem' }}
                              onClick={() => setSearchText('')}
                            />
                          )}
                          <Icon icon="ant-design:search-outlined" width={25} />
                        </InputAdornment>
                      ),
                    }}
                  />
                </RenderComponent.Content>
                <RenderComponent.Loading>
                  <TableWithSearchLoadingScreen />
                </RenderComponent.Loading>
              </RenderComponent>
            </Grid>
            <ResponsiveTable<Transaction>
              status={status}
              isEditable
              canDelete={!isDirector}
              columns={columns}
              rows={data}
              isLoading={isLoading}
              defaultOrderBy="time"
              onModify={onModify}
              defaultOrder="asc"
              CustomMobileRow={({ row }) => (
                <MobileTransactionRow row={row} onModify={onModify} />
              )}
            />
          </Card>
        </ContentStyle>
      </Container>
    </ModifyItemProvider>
  );
};
