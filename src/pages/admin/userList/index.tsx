import { Link as RouterLink } from 'react-router-dom';
import { Button, Container } from '@mui/material';
import { PATH_DASHBOARD } from 'src/routes/paths';
import Page from 'src/components/Page';
import Iconify from 'src/components/Iconify';
import HeaderBreadcrumbs from 'src/components/HeaderBreadcrumbs';
import appIcons from 'src/appIcons';
import { useAccountPermissions } from 'src/hooks/accountPermissions';
import { AccountListItem, getAccountList } from 'src/api/account';
import { Status } from 'src/components/RenderComponent';
import { QueryKey, useGetData } from 'src/hooks/useQueryHook';
import { Column } from 'src/@types/table';
import { UserTable } from './components/UserTable';

const columns: Column<AccountListItem>[] = [
  {
    name: 'First Name',
    key: 'firstName',
  },
  {
    name: 'Last Name',
    key: 'lastName',
  },
  {
    name: 'Username',
    key: 'username',
  },
  {
    name: 'Groups',
    key: 'groups',
    value: (row) => row.groups.join(', '),
  },
];

export default function UserList() {
  const { assignableGroups } = useAccountPermissions();
  const { data = [], isLoading, status } = useGetData<AccountListItem[]>(
    QueryKey.accounts,
    getAccountList
  );

  return (
    <Page title="Admin: List">
      <Container>
        <HeaderBreadcrumbs
          heading="Admin List"
          links={[{ name: 'Dashboard', href: PATH_DASHBOARD.root }, { name: 'Admin' }]}
          action={
            assignableGroups.length > 0 && (
              <Button
                variant="contained"
                component={RouterLink}
                to={PATH_DASHBOARD.user.new}
                startIcon={<Iconify icon={appIcons.plus} />}
              >
                New Admin
              </Button>
            )
          }
        />

        <UserTable
          status={status as Status}
          isLoading={isLoading}
          columns={columns}
          rows={data}
        />
      </Container>
    </Page>
  );
}
