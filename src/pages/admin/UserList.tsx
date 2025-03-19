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
import { getUsers } from 'src/api/user';
import { useEffect, useState } from 'react';
import { User } from 'src/@types/user';
import socketIO from 'src/models/socketIO';
import { socket } from 'src/socket';
import appIcons from '../../appIcons';
import { Status } from '../../components/RenderComponent';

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
  const [data, setData] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [status, setStatus] = useState<Status>(() => Status.loading);

  const onUserChange = (operationType: string, document: any) => {
    if (document) {
      switch (operationType) {
        case socketIO.user.create:
          setData((totalItems) => {
            const userList = [...totalItems];
            userList.push(document);
            return userList;
          });
          break;

        case socketIO.user.delete:
          setData((totalItems) => {
            const userList = [...totalItems];

            const index = userList.findIndex((item) => item._id === document._id);
            userList.splice(index, 1);
            return userList;
          });
          break;

        case socketIO.user.update:
          setData((totalItems) => {
            const userList = [...totalItems];

            const index = userList.findIndex((item) => item._id === document._id);
            userList[index] = document;
            return userList;
          });
          break;
        default:
          break;
      }
    }
  };

  useEffect(() => {
    setStatus(Status.loading);
    setIsLoading(true);
    getUsers()
      .then((res) => {
        setData(res);
        setStatus(Status.success);
      })
      .catch(() => {
        setStatus(Status.error);
      });

    socket.on('userUpdate', (data) => {
      onUserChange(data.operationType, data.document);
    });
  }, []);

  return (
    <Page title="User: List">
      <Container>
        <HeaderBreadcrumbs
          heading="User List"
          links={[{ name: 'Dashboard', href: PATH_DASHBOARD.root }, { name: 'User' }]}
          action={
            <Button
              variant="contained"
              component={RouterLink}
              to={PATH_DASHBOARD.user.new}
              startIcon={<Iconify icon={appIcons.plus} />}
            >
              New User
            </Button>
          }
        />

        <UserTable
          status={status}
          isLoading={isLoading}
          columns={columns}
          rows={data}
          isEditable={true}
        />
      </Container>
    </Page>
  );
}
