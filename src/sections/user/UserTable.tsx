import {
  Card,
  Container,
  Grid,
  InputAdornment,
  Skeleton,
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
import { ModifyType, ResponsiveTableProps, Row } from 'src/@types/table';
import { useNavigate } from 'react-router';
import { ROOTS_DASHBOARD, path } from 'src/routes/paths';
import { QueryKey, useMutateData } from 'src/hooks/useQueryHook';
import { deleteUser } from 'src/api/user';
import { useSnackbar } from 'notistack';
import RenderComponent from '../../components/RenderComponent';
import TableWithSearchLoadingScreen from '../../components/loadingScreens/TableWithSearchLoadingScreen';

const ContentStyle = styled((props: StackProps) => <Stack spacing={5} {...props} />)(
  ({ theme }) => ({
    zIndex: 10,
    margin: 'auto',
    position: 'relative',
  })
);

export const UserTable: React.FC<ResponsiveTableProps> = (props) => {
  const theme = useTheme();
  const navigate = useNavigate();
  const isMobile = useMediaQuery(theme.breakpoints.only('xs'));

  const { mutateAsync } = useMutateData<{}>(deleteUser, [QueryKey.users]);
  const { enqueueSnackbar } = useSnackbar();

  const [data, setData] = useState<Row[]>([]);
  const [searchText, setSearchText] = useState<string>('');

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

  const onModify = async (modifyType: ModifyType, item: Row) => {
    if (modifyType === ModifyType.Edit) {
      navigate(path(ROOTS_DASHBOARD, `/user/${item.userId}/edit`), { replace: true });
    } else {
      await mutateAsync({ id: item.userId });
      enqueueSnackbar('Delete success!');
    }
  };

  return (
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

          <ResponsiveTable {...props} rows={data} onModify={onModify} />
        </Card>
      </ContentStyle>
    </Container>
  );
};
