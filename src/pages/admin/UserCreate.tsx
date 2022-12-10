import { capitalCase } from 'change-case';
import { useParams, useLocation } from 'react-router-dom';
// @mui
import { Container } from '@mui/material';
// routes
import { PATH_DASHBOARD } from '../../routes/paths';
// hooks
import useSettings from '../../hooks/useSettings';
// _mock_
import { _userList } from '../../_mock';
// components
import Page from '../../components/Page';
import HeaderBreadcrumbs from '../../components/HeaderBreadcrumbs';
// sections
import UserNewEditForm from '../../sections/@dashboard/user/UserNewEditForm';
import { useEffect, useState } from 'react';
import { User } from 'src/@types/user';
import { getUser } from 'src/api/user';

import { UserPastTransactions } from 'src/sections/user/UserPastTransactions';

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

  const [name, setName] = useState<string>('');

  useEffect(() => {
    if (userId) {
      getUser(userId)
        .then((userResponse: User) => {
          setName(`${userResponse.firstName} ${userResponse.lastName}`);
          setUser(userResponse);
        })
        .catch((err: any) => {
          console.log(err);
        });
    } else {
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

        <UserNewEditForm isEdit={isEdit} currentUser={user} />
        {isEdit && <UserPastTransactions />}
      </Container>
    </Page>
  );
}
