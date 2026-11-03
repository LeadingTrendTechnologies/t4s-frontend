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
import React, { useState, useEffect } from 'react';
import { ResponsiveTable } from 'src/components/table/ResponsiveTable';
import { ModifyType, ResponsiveTableProps } from 'src/@types/table';
import { useNavigate } from 'react-router';
import { PATH_DASHBOARD } from 'src/routes/paths';
import { QueryKey, useMutateData } from 'src/hooks/useQueryHook';
import { deleteShopper } from 'src/api/shopper';
import { useSnackbar } from 'notistack';
import RenderComponent from 'src/components/RenderComponent';
import TableWithSearchLoadingScreen from 'src/components/loadingScreens/TableWithSearchLoadingScreen';
import { ShopperMobileRow } from './ShopperMobileRow';
import { MemoizedConfirmDialog } from 'src/components/ConfirmDialog';
import { Shopper } from 'src/@types/shopping';
import { isConnectionError } from 'src/utils/axios';

const ContentStyle = styled((props: StackProps) => <Stack spacing={5} {...props} />)(
  ({ theme }) => ({
    zIndex: 10,
    margin: 'auto',
    position: 'relative',
  })
);

export const ShopperTable: React.FC<ResponsiveTableProps<Shopper>> = (props) => {
  const theme = useTheme();
  const navigate = useNavigate();
  const isMobile = useMediaQuery(theme.breakpoints.only('xs'));

  const { mutateAsync } = useMutateData<{}>(deleteShopper, [QueryKey.shoppers]);
  const { enqueueSnackbar } = useSnackbar();

  const [data, setData] = useState<Shopper[]>([]);
  const [searchText, setSearchText] = useState<string>('');
  const [deleteItemId, setDeleteItemId] = useState<string>('');
  const [confirmButtonLoading, setConfirmButtonLoading] = useState<boolean>(false);

  useEffect(() => {
    if (props.rows) {
      setData(props.rows);
    }
  }, [props.rows]);

  useEffect(() => {
    if (searchText) {
      setData(
        props.rows.filter((row) => {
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
  }, [searchText]);

  const onModify = async (modifyType: ModifyType, item: Shopper) => {
    if (modifyType === ModifyType.Edit) {
      navigate(PATH_DASHBOARD.shopper.edit(item.shopperId), { replace: true });
    } else {
      setDeleteItemId(item.shopperId);
    }
  };

  const onDelete = () => {
    setConfirmButtonLoading(true);
    mutateAsync({ id: deleteItemId })
      .then(() => {
        enqueueSnackbar('Delete success!');
        setSearchText('');
      })
      .catch((error: unknown) => {
        if (!isConnectionError(error)) {
          enqueueSnackbar('Error when trying to delete teacher. Please try again.', {
            variant: 'error',
          });
        }
      })
      .finally(() => {
        onCancelDelete();
      });
  };

  const onCancelDelete = () => {
    setConfirmButtonLoading(false);
    setDeleteItemId('');
  };

  return (
    <>
      <MemoizedConfirmDialog
        open={!!deleteItemId}
        title="Delete Teacher"
        subtitle="Are you sure you want to delete this teacher?"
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

            <ResponsiveTable<Shopper>
              {...props}
              rows={data}
              onModify={onModify}
              CustomMobileRow={({ row }: { row: Shopper }) => (
                <ShopperMobileRow shopper={row} onModify={onModify} />
              )}
            />
          </Card>
        </ContentStyle>
      </Container>
    </>
  );
};
