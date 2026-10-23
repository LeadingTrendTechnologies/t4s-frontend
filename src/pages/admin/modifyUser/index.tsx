import { capitalCase } from 'change-case';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { Button, Container, Grid } from '@mui/material';
import { PATH_DASHBOARD } from 'src/routes/paths';
import useSettings from 'src/hooks/useSettings';
import Page from 'src/components/Page';
import HeaderBreadcrumbs from 'src/components/HeaderBreadcrumbs';
import { useEffect, useState } from 'react';
import { User, UserWithTransactions } from 'src/@types/user';
import { getUserWithPastTransactions } from 'src/api/shopper';
import { UserPastTransactions } from 'src/pages/admin/modifyUser/components/UserPastTransactions';
import { Transaction } from 'src/@types/transactions';
import appIcons from 'src/appIcons';
import Iconify from 'src/components/Iconify';
import UserNewEditForm from './components/UserNewEditForm';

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
    <Page title="Shopper: Create a new shopper">
      <Container maxWidth={themeStretch ? false : 'lg'}>
        <HeaderBreadcrumbs
          heading={!isEdit ? 'Create a new shopper' : 'Edit shopper'}
          links={[
            { name: 'Dashboard', href: PATH_DASHBOARD.root },
            { name: 'Shopper', href: PATH_DASHBOARD.shopper.list },
            { name: !isEdit ? 'New shopper' : capitalCase(name) },
          ]}
        />
        <Grid
          sx={{
            pb: 3,
          }}
        >
          <Button variant="contained" onClick={() => navigate(PATH_DASHBOARD.shopper.list)}>
            <Iconify icon={appIcons.arrow.filled.left} width={20} height={20} />
            Back
          </Button>
        </Grid>
        <UserNewEditForm isEdit={isEdit} currentUser={user} isLoading={isLoading} />
        {isEdit && <UserPastTransactions transactions={transactions} />}
      </Container>
    </Page>
  );
}
