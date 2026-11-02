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
import { deleteSchool, School } from 'src/api/schools';
import { useSnackbar } from 'notistack';
import RenderComponent from 'src/components/RenderComponent';
import TableWithSearchLoadingScreen from 'src/components/loadingScreens/TableWithSearchLoadingScreen';
import { MemoizedConfirmDialog } from 'src/components/ConfirmDialog';
import { getApiErrorMessage, isConnectionError } from 'src/utils/axios';
import { ModifyItemProvider } from 'src/contexts/ModifyItemContext';
import { SchoolMobileRow } from './SchoolMobileRow';

const ContentStyle = styled((props: StackProps) => <Stack spacing={5} {...props} />)(() => ({
  zIndex: 10,
  margin: 'auto',
  position: 'relative',
}));

export function SchoolTable(props: ResponsiveTableProps<School>) {
  const theme = useTheme();
  const navigate = useNavigate();
  const isMobile = useMediaQuery(theme.breakpoints.only('xs'));
  const { enqueueSnackbar } = useSnackbar();
  const { mutateAsync } = useMutateData<Record<string, never>>(deleteSchool, [
    QueryKey.schoolList,
    QueryKey.schools,
  ]);

  const [data, setData] = useState<School[]>([]);
  const [searchText, setSearchText] = useState('');
  const [deleteId, setDeleteId] = useState('');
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

  const onModify = (modifyType: ModifyType, item: School) => {
    if (modifyType === ModifyType.Edit) {
      navigate(PATH_DASHBOARD.school.edit(item._id));
      return;
    }
    setDeleteId(item._id);
  };

  const onCancelDelete = () => {
    setConfirmButtonLoading(false);
    setDeleteId('');
  };

  const onDelete = () => {
    setConfirmButtonLoading(true);
    mutateAsync({ id: deleteId })
      .then(() => {
        enqueueSnackbar('Delete success!');
        setSearchText('');
      })
      .catch((error: unknown) => {
        if (!isConnectionError(error)) {
          enqueueSnackbar(
            getApiErrorMessage(error, 'Error when trying to delete school. Please try again.'),
            {
              variant: 'error',
            }
          );
        }
      })
      .finally(() => {
        onCancelDelete();
      });
  };

  return (
    <ModifyItemProvider>
      <MemoizedConfirmDialog
        open={!!deleteId}
        title="Delete School"
        subtitle="Are you sure you want to delete this school?"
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

            <ResponsiveTable<School>
              {...props}
              rows={data}
              isEditable
              onModify={onModify}
              defaultOrderBy="name"
              CustomMobileRow={({ row }) => <SchoolMobileRow school={row} onModify={onModify} />}
            />
          </Card>
        </ContentStyle>
      </Container>
    </ModifyItemProvider>
  );
}
