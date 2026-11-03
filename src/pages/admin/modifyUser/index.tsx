import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { Button, Container, Grid, Typography } from '@mui/material';
import { PATH_DASHBOARD } from 'src/routes/paths';
import Page from 'src/components/Page';
import HeaderBreadcrumbs from 'src/components/HeaderBreadcrumbs';
import appIcons from 'src/appIcons';
import Iconify from 'src/components/Iconify';
import { QueryKey, useGetData } from 'src/hooks/useQueryHook';
import { AccountListItem, getAccountList } from 'src/api/account';
import { useAccountPermissions } from 'src/hooks/accountPermissions';
import UserEditForm from './components/UserEditForm';

export default function UserEdit() {
  const { username = '' } = useParams();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const isCreate = pathname === PATH_DASHBOARD.user.new;
  const { canEditAccount, assignableGroups } = useAccountPermissions();

  const { data: accounts = [], isLoading, isSuccess } = useGetData<AccountListItem[]>(
    QueryKey.accounts,
    getAccountList,
    { enabled: !isCreate }
  );

  const account = accounts.find((item) => item.username.toLowerCase() === username.toLowerCase());
  const canEdit = !!account && canEditAccount(account);
  const groupOptions = (
    account == null ? assignableGroups : [...new Set([...account.groups, ...assignableGroups])]
  ).filter((group) => group !== 'Owner');

  return (
    <Page title={isCreate ? 'Admin: Create' : 'Admin: Edit'}>
      <Container>
        <HeaderBreadcrumbs
          heading={isCreate ? 'Create a new admin' : 'Edit admin'}
          links={[
            { name: 'Dashboard', href: PATH_DASHBOARD.root },
            { name: 'Admin', href: PATH_DASHBOARD.user.list },
            {
              name: isCreate
                ? 'New admin'
                : account
                  ? `${account.firstName} ${account.lastName}`
                  : username,
            },
          ]}
        />
        <Grid sx={{ pb: 3 }}>
          <Button variant="contained" onClick={() => navigate(PATH_DASHBOARD.user.list)}>
            <Iconify icon={appIcons.arrow.filled.left} width={20} height={20} />
            Back
          </Button>
        </Grid>

        {isCreate && <UserEditForm isCreate groupOptions={groupOptions} />}
        {!isCreate && isLoading && <Typography>Loading admin...</Typography>}
        {!isCreate && isSuccess && !account && <Typography>Account not found.</Typography>}
        {!isCreate && isSuccess && account && !canEdit && (
          <Typography>You cannot edit this account.</Typography>
        )}
        {!isCreate && account && canEdit && (
          <UserEditForm account={account} groupOptions={groupOptions} />
        )}
      </Container>
    </Page>
  );
}
