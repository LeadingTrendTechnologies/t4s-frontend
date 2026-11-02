import { styled } from '@mui/material/styles';
import {
  Container,
  StackProps,
  Stack,
  Card,
  TextField,
  Grid,
  InputAdornment,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import { ResponsiveTable } from 'src/components/table/ResponsiveTable';
import { Icon } from '@iconify/react';
import { useEffect, useState } from 'react';
import { Row, ResponsiveTableProps, ModifyType } from 'src/@types/table';
import { MemoizedConfirmDialog } from 'src/components/ConfirmDialog';
import { deleteItem, downloadCart } from 'src/api/inventory';
import { useSnackbar } from 'notistack';
import { useNavigate } from 'react-router';
import { PATH_DASHBOARD } from 'src/routes/paths';
import { ModifyItemProvider } from 'src/contexts/ModifyItemContext';
import { LoadingButton } from '@mui/lab';
// import download from 'downloadjs';
import RenderComponent from '../../../../components/RenderComponent';
import TableWithSearchLoadingScreen from '../../../../components/loadingScreens/TableWithSearchLoadingScreen';
import { MobileInventoryRow } from './MobileInventoryRow';
import { useTranslation } from 'react-i18next';
import { QueryKey, useInvalidateQueries } from 'src/hooks/useQueryHook';
import { Item } from 'src/@types/item';
import { isConnectionError } from 'src/utils/axios';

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

interface InventoryTableProps extends ResponsiveTableProps<Item> {
  isAdmin?: boolean;
}

function InventoryTable(props: InventoryTableProps) {
  const { isAdmin = false, ...restProps } = props;
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.only('xs'));
  const { enqueueSnackbar } = useSnackbar();
  const navigate = useNavigate();
  const { t } = useTranslation(['common', 'inventory']);
  const invalidateQueries = useInvalidateQueries([QueryKey.adminInventory, QueryKey.userInventory]);

  const [data, setData] = useState<Item[]>([]);
  const [searchText, setSearchText] = useState<string>(
    props.storageKey ? sessionStorage.getItem(props.storageKey) ?? '' : ''
  );
  const [confirmDelete, setConfirmDelete] = useState<boolean>(false);
  const [downloadingCart, setDownloadingCart] = useState<boolean>(false);
  const [deletedItem, setDeletedItem] = useState<Item>();
  const [confirmButtonLoading, setConfirmButtonLoading] = useState<boolean>(false);

  useEffect(() => {
    if (searchText) {
      setData(
        props.rows.filter((row: Item) => {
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
      setData(props.rows);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchText, props.rows]);

  const onModify = (modifyType: ModifyType, row: Item) => {
    if (modifyType === ModifyType.Delete) {
      setDeletedItem(row);
      toggleConfirmDialog();
    } else {
      if (props.storageKey) {
        sessionStorage.setItem(props.storageKey, searchText);
      }
      navigate(`${PATH_DASHBOARD.inventory.root}/${row._id}`, { replace: true });
    }
  };

  const onDelete = async () => {
    if (deletedItem) {
      setConfirmButtonLoading(true);
      await deleteItem(deletedItem._id)
        .then(async () => {
          await invalidateQueries();
          enqueueSnackbar(t('inventory:itemDeletedSuccess'));
        })
        .catch((error: unknown) => {
          if (!isConnectionError(error)) {
            enqueueSnackbar(t('inventory:itemDeletedError'), { variant: 'error' });
          }
        })
        .finally(() => {
          onCancel();
        });
    }
  };

  const onCancel = () => {
    setConfirmButtonLoading(false);
    setDeletedItem(undefined);
    toggleConfirmDialog();
  };

  const toggleConfirmDialog = () => {
    setConfirmDelete((oldState) => !oldState);
  };

  const onDownloadCart = () => {
    setDownloadingCart(true);
    downloadCart()
      .then((res) => {
        // const content = res.headers['content-type'];
        // download(res.data, 'Cart.pdf', content);
        enqueueSnackbar(t('common:downloadComplete'));
      })
      .catch((error: unknown) => {
        if (!isConnectionError(error)) {
          enqueueSnackbar(t('common:downloadError'), { variant: 'error' });
        }
      })
      .finally(() => {
        setDownloadingCart(false);
      });
  };

  const onClear = () => {
    if (props.storageKey) {
      sessionStorage.setItem(props.storageKey, '');
    }
    setSearchText('');
  };

  return (
    <ModifyItemProvider>
      <MemoizedConfirmDialog
        open={confirmDelete}
        title={t('inventory:deleteItemTitle')}
        subtitle={t('inventory:deleteItemSubtitle')}
        onConfirm={onDelete}
        onCancel={onCancel}
        confirmButtonText={t('common:delete')}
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
              <RenderComponent status={restProps.status}>
                <RenderComponent.Content>
                  <Grid
                    container
                    justifyContent="space-between"
                    direction={isMobile ? 'column-reverse' : 'row'}
                  >
                    <TextField
                      fullWidth={isMobile}
                      label={t('common:search')}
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
                                onClick={onClear}
                              />
                            )}
                            <Icon icon="ant-design:search-outlined" width={25} />
                          </InputAdornment>
                        ),
                      }}
                    />

                    <LoadingButton
                      loading={downloadingCart}
                      onClick={onDownloadCart}
                      variant="contained"
                    >
                      {t('inventory:downloadCart')}
                    </LoadingButton>
                  </Grid>
                </RenderComponent.Content>
                <RenderComponent.Loading>
                  <TableWithSearchLoadingScreen />
                </RenderComponent.Loading>
              </RenderComponent>
            </Grid>

            <ResponsiveTable
              {...restProps}
              rows={data}
              onModify={onModify}
              CustomMobileRow={({ row }: { row: Item }) => (
                <MobileInventoryRow
                  row={row}
                  onModify={onModify}
                  isAdmin={isAdmin}
                  isEditable={!!restProps.isEditable}
                />
              )}
            />
          </Card>
        </ContentStyle>
      </Container>
    </ModifyItemProvider>
  );
}

export default InventoryTable;
