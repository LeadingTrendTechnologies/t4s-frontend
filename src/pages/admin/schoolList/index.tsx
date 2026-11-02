import { Link as RouterLink } from 'react-router-dom';
import { Button, Container } from '@mui/material';
import { PATH_DASHBOARD } from 'src/routes/paths';
import Page from 'src/components/Page';
import Iconify from 'src/components/Iconify';
import HeaderBreadcrumbs from 'src/components/HeaderBreadcrumbs';
import appIcons from 'src/appIcons';
import { getSchoolList, School } from 'src/api/schools';
import { Status } from 'src/components/RenderComponent';
import { QueryKey, useGetData } from 'src/hooks/useQueryHook';
import { Column } from 'src/@types/table';
import { SchoolTable } from './components/SchoolTable';

const liaison = (value?: string) => value?.trim() || 'N/A';

const columns: Column<School>[] = [
  {
    name: 'Name',
    key: 'name',
  },
  {
    name: 'Liaison name',
    key: 'liaisonName',
    value: (row) => liaison(row.liaisonName),
  },
  {
    name: 'Liaison email',
    key: 'liaisonEmail',
    value: (row) => liaison(row.liaisonEmail),
  },
];

export default function SchoolList() {
  const { data = [], isLoading, status } = useGetData<School[]>(QueryKey.schoolList, getSchoolList);

  return (
    <Page title="School: List">
      <Container>
        <HeaderBreadcrumbs
          heading="School List"
          links={[{ name: 'Dashboard', href: PATH_DASHBOARD.root }, { name: 'Schools' }]}
          action={
            <Button
              variant="contained"
              component={RouterLink}
              to={PATH_DASHBOARD.school.new}
              startIcon={<Iconify icon={appIcons.plus} />}
            >
              New School
            </Button>
          }
        />

        <SchoolTable
          status={status as Status}
          isLoading={isLoading}
          columns={columns}
          rows={data}
        />
      </Container>
    </Page>
  );
}
