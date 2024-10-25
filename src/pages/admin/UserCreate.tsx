import { capitalCase } from 'change-case';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
// @mui
import { Button, Container, Grid } from '@mui/material';
// routes
import { PATH_DASHBOARD } from '../../routes/paths';
// hooks
import useSettings from '../../hooks/useSettings';
// components
import Page from '../../components/Page';
import HeaderBreadcrumbs from '../../components/HeaderBreadcrumbs';
// sections
import UserNewEditForm from '../../sections/@dashboard/user/UserNewEditForm';
import { useEffect, useState } from 'react';
import { User, UserWithTransactions } from 'src/@types/user';
import { getUserWithPastTransactions } from 'src/api/user';

import { UserPastTransactions } from 'src/sections/user/UserPastTransactions';
import { Transaction } from 'src/@types/transactions';
import appIcons from 'src/appIcons';
import Iconify from 'src/components/Iconify';
import useResponsive from 'src/hooks/useResponsive';

// ----------------------------------------------------------------------

export default function UserCreate() {
  const { themeStretch } = useSettings();

  const { pathname } = useLocation();

  const { userId = '' } = useParams();

  const isEdit = pathname.includes('edit');

  const [user, setUser] = useState<User>({
    _id: '',
    userId: '',
    firstName: '',
    lastName: '',
    grade: '',
    classLoad: undefined,
    school: '',
    email: '',
    createdAt: '',
    updatedAt: '',
    __v: '',
  });

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [name, setName] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const isMobile = useResponsive('down', 'sm');

  const navigate = useNavigate();

  useEffect(() => {
    if (userId) {
      setIsLoading(true);
      getUserWithPastTransactions(userId)
        .then((userResponse: UserWithTransactions) => {
          setName(`${userResponse.user.firstName} ${userResponse.user.lastName}`);
          setUser(userResponse.user);
          setTransactions(userResponse.transactions);
        })
        .catch((err: any) => {
          console.log(err);
        })
        .finally(() => {
          setIsLoading(false);
        });
    } else {
      setIsLoading(false);
      setUser({
        _id: '',
        userId: '',
        firstName: '',
        lastName: '',
        grade: '',
        classLoad: undefined,
        school: '',
        email: '',
        createdAt: '',
        updatedAt: '',
        __v: '',
      });
    }
  }, [userId]);

  return (
    <Page title="User: Create a new user">
      <Container maxWidth={themeStretch ? false : 'lg'}>
        <HeaderBreadcrumbs
          heading={!isEdit ? 'Create a new user' : 'Edit user'}
          links={[
            { name: 'Dashboard', href: PATH_DASHBOARD.root },
            { name: 'User', href: PATH_DASHBOARD.user.list },
            { name: !isEdit ? 'New user' : capitalCase(name) },
          ]}
        />
        {isMobile && (
          <Grid
            sx={{
              pb: 3,
            }}
          >
            <Button variant="contained" onClick={() => navigate(PATH_DASHBOARD.user.list)}>
              <Iconify icon={appIcons.arrow.filled.left} width={20} height={20} />
              Back
            </Button>
          </Grid>
        )}
        <UserNewEditForm isEdit={isEdit} currentUser={user} isLoading={isLoading} />
        {isEdit && <UserPastTransactions transactions={transactions} />}
      </Container>
    </Page>
  );
}
