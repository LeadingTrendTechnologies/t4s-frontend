import { Link as RouterLink } from 'react-router-dom';
// @mui
import { Button, Container } from '@mui/material';
// routes
import { PATH_DASHBOARD } from '../../routes/paths';
// components
import Page from '../../components/Page';
import Iconify from '../../components/Iconify';
import HeaderBreadcrumbs from '../../components/HeaderBreadcrumbs';
// sections
import { UserTable } from 'src/sections/user/UserTable';
import { useGetData, QueryKey } from 'src/hooks/useQueryHook';
import { getUsers } from 'src/api/user';

// ----------------------------------------------------------------------

const columns = [
  {
    name: 'ID',
    key: 'userId',
  },
  {
    name: 'First Name',
    key: 'firstName',
  },
  {
    name: 'Last Name',
    key: 'lastName',
  },
  {
    name: 'School',
    key: 'school',
  },
  {
    name: 'Email',
    key: 'email',
  },
  {
    name: 'Grade',
    key: 'grade',
  },
];

// ----------------------------------------------------------------------

export default function UserList() {
  const { data, status } = useGetData(QueryKey.users, getUsers);

  return (
    <Page title="User: List">
      <Container>
        <HeaderBreadcrumbs
          heading="Transaction List"
          links={[
            { name: 'Dashboard', href: PATH_DASHBOARD.root },
            { name: 'User', href: PATH_DASHBOARD.user.root },
            { name: 'List' },
          ]}
          action={
            <Button
              variant="contained"
              component={RouterLink}
              to={PATH_DASHBOARD.user.new}
              startIcon={<Iconify icon={'eva:plus-fill'} />}
            >
              New User
            </Button>
          }
        />

        <UserTable
          isLoading={status === 'loading'}
          columns={columns}
          rows={data || []}
          isEditable={true}
        />
      </Container>
    </Page>
  );
}
