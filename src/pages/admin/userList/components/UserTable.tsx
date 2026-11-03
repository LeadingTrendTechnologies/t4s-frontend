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
import { Icon } from '@iconify/react';
import { useEffect, useState } from 'react';
import { ResponsiveTable } from 'src/components/table/ResponsiveTable';
import { ModifyType, ResponsiveTableProps } from 'src/@types/table';
import { useNavigate } from 'react-router';
import { PATH_DASHBOARD } from 'src/routes/paths';
import { QueryKey, useMutateData } from 'src/hooks/useQueryHook';
import { AccountListItem, deleteAccount } from 'src/api/account';
import { useSnackbar } from 'notistack';
import RenderComponent from 'src/components/RenderComponent';
import TableWithSearchLoadingScreen from 'src/components/loadingScreens/TableWithSearchLoadingScreen';
import { MemoizedConfirmDialog } from 'src/components/ConfirmDialog';
import { getApiErrorMessage, isConnectionError } from 'src/utils/axios';
import { ModifyItemProvider } from 'src/contexts/ModifyItemContext';
import { useAccountPermissions } from 'src/hooks/accountPermissions';
import { UserMobileRow } from './UserMobileRow';

const ContentStyle = styled((props: StackProps) => <Stack spacing={5} {...props} />)(() => ({
  zIndex: 10,
  margin: 'auto',
  position: 'relative',
}));

export function UserTable(props: ResponsiveTableProps<AccountListItem>) {
  const theme = useTheme();
  const navigate = useNavigate();
  const isMobile = useMediaQuery(theme.breakpoints.only('xs'));
  const { enqueueSnackbar } = useSnackbar();
  const { canEditAccount, canDeleteAccount } = useAccountPermissions();
  const { mutateAsync } = useMutateData<Record<string, never>>(deleteAccount, [QueryKey.accounts]);

  const [data, setData] = useState<AccountListItem[]>([]);
  const [searchText, setSearchText] = useState('');
  const [deleteUsername, setDeleteUsername] = useState('');
  const [confirmButtonLoading, setConfirmButtonLoading] = useState(false);

  useEffect(() => {
    if (!searchText) {
      setData(props.rows);
      return;
    }

    const query = searchText.toLowerCase();
    setData(
      props.rows.filter((row) =>
        Object.values(row).some((value) => JSON.stringify(value).toLowerCase().includes(query))
      )
    );
  }, [searchText, props.rows]);

  const onModify = (modifyType: ModifyType, item: AccountListItem) => {
    if (modifyType === ModifyType.Edit) {
      navigate(PATH_DASHBOARD.user.edit(item.username));
      return;
    }
    setDeleteUsername(item.cognitoUsername || item.username);
  };

  const onCancelDelete = () => {
    setConfirmButtonLoading(false);
    setDeleteUsername('');
  };

  const onDelete = () => {
    setConfirmButtonLoading(true);
    mutateAsync({ id: deleteUsername })
      .then(() => {
        enqueueSnackbar('Delete success!');
        setSearchText('');
      })
      .catch((error: unknown) => {
        if (!isConnectionError(error)) {
          enqueueSnackbar(getApiErrorMessage(error, 'Error when trying to delete admin. Please try again.'), {
            variant: 'error',
          });
        }
      })
      .finally(() => {
        onCancelDelete();
      });
  };

  return (
    <ModifyItemProvider>
      <MemoizedConfirmDialog
        open={!!deleteUsername}
        title="Delete Admin"
        subtitle="Are you sure you want to delete this admin?"
        onConfirm={onDelete}
        onCancel={onCancelDelete}
        confirmButtonText="Delete"
        confirmButtonLoading={confirmButtonLoading}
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
              <RenderComponent status={props.status}>
                <RenderComponent.Content>
                  <TextField
                    fullWidth={isMobile}
                    label="Search"
                    sx={{ width: isMobile ? '100%' : '400px' }}
                    onChange={(event) => setSearchText(event.target.value)}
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

            <ResponsiveTable<AccountListItem>
              {...props}
              rows={data}
              isEditable
              onModify={onModify}
              defaultOrderBy='username'
              rowActions={(row) => ({
                canEdit: canEditAccount(row),
                canDelete: canDeleteAccount(row),
              })}
              CustomMobileRow={({ row }) => (
                <UserMobileRow
                  user={row}
                  onModify={canEditAccount(row) ? onModify : undefined}
                />
              )}
            />
          </Card>
        </ContentStyle>
      </Container>
    </ModifyItemProvider>
  );
}
