import { Alert, Container } from '@mui/material';
import { PATH_DASHBOARD } from 'src/routes/paths';
import Page from 'src/components/Page';
import HeaderBreadcrumbs from 'src/components/HeaderBreadcrumbs';
import { ContactListItem, getContactList } from 'src/api/contacts';
import { Status } from 'src/components/RenderComponent';
import { QueryKey, useGetData } from 'src/hooks/useQueryHook';
import { Column } from 'src/@types/table';
import { getApiErrorMessage } from 'src/utils/axios';
import { fDateTime } from 'src/utils/formatTime';
import { ContactTable } from './components/ContactTable';
import { ContactStatusIcon } from './components/ContactStatusIcon';

const preview = (value: string) => {
  const text = value.trim();
  return text.length > 80 ? `${text.slice(0, 79)}…` : text;
};

const columns: Column<ContactListItem>[] = [
  {
    name: 'Status',
    key: 'read',
    value: (row) => <ContactStatusIcon read={row.read} />,
  },
  {
    name: 'Name',
    key: 'name',
  },
  {
    name: 'School',
    key: 'school',
    value: (row) => row.school?.trim() || 'N/A',
  },
  {
    name: 'Email',
    key: 'email',
  },
  {
    name: 'Message',
    key: 'message',
    value: (row) => preview(row.message),
  },
  {
    name: 'Received',
    key: 'createdAt',
    value: (row) => fDateTime(row.createdAt),
  },
];

export default function ContactList() {
  const { data = [], isLoading, isError, error, status } = useGetData<ContactListItem[]>(
    QueryKey.contactList,
    getContactList,
    { refetchOnMount: true, refetchInterval: 20000 }
  );

  return (
    <Page title="Contact: List">
      <Container>
        <HeaderBreadcrumbs
          heading="Contacts"
          links={[{ name: 'Dashboard', href: PATH_DASHBOARD.root }, { name: 'Contacts' }]}
        />

        {isError && <Alert severity="error">{getApiErrorMessage(error)}</Alert>}

        {!isError && (
          <ContactTable
            status={status as Status}
            isLoading={isLoading}
            columns={columns}
            rows={data}
          />
        )}
      </Container>
    </Page>
  );
}
