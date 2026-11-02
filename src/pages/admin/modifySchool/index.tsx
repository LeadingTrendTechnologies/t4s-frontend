import { useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useSnackbar } from 'notistack';
import { Button, Container, Grid, Typography } from '@mui/material';
import { PATH_DASHBOARD } from 'src/routes/paths';
import Page from 'src/components/Page';
import HeaderBreadcrumbs from 'src/components/HeaderBreadcrumbs';
import appIcons from 'src/appIcons';
import Iconify from 'src/components/Iconify';
import { MemoizedConfirmDialog } from 'src/components/ConfirmDialog';
import { QueryKey, useGetData, useMutateData } from 'src/hooks/useQueryHook';
import { deleteSchool, getSchoolList, School } from 'src/api/schools';
import { getApiErrorMessage, isConnectionError } from 'src/utils/axios';
import SchoolForm from './components/SchoolForm';

export default function SchoolEdit() {
  const { id = '' } = useParams();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  const isCreate = pathname === PATH_DASHBOARD.school.new;
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmButtonLoading, setConfirmButtonLoading] = useState(false);
  const { mutateAsync } = useMutateData<Record<string, never>>(deleteSchool, [
    QueryKey.schoolList,
    QueryKey.schools,
  ]);

  const { data: schools = [], isLoading, isSuccess } = useGetData<School[]>(
    QueryKey.schoolList,
    getSchoolList,
    { enabled: !isCreate }
  );

  const school = schools.find((item) => item._id === id);

  const onCancelDelete = () => {
    setConfirmButtonLoading(false);
    setConfirmDelete(false);
  };

  const onDelete = () => {
    if (!school) {
      return;
    }

    setConfirmButtonLoading(true);
    mutateAsync({ id: school._id })
      .then(() => {
        enqueueSnackbar('Delete success!');
        navigate(PATH_DASHBOARD.school.list, { replace: true });
      })
      .catch((error: unknown) => {
        if (!isConnectionError(error)) {
          enqueueSnackbar(
            getApiErrorMessage(error, 'Error when trying to delete school. Please try again.'),
            { variant: 'error' }
          );
        }
      })
      .finally(() => {
        onCancelDelete();
      });
  };

  return (
    <Page title={isCreate ? 'School: Create' : 'School: Edit'}>
      <MemoizedConfirmDialog
        open={confirmDelete}
        title="Delete School"
        subtitle="Are you sure you want to delete this school?"
        onConfirm={onDelete}
        onCancel={onCancelDelete}
        confirmButtonText="Delete"
        confirmButtonLoading={confirmButtonLoading}
      />
      <Container>
        <HeaderBreadcrumbs
          heading={isCreate ? 'Create a new school' : 'Edit school'}
          links={[
            { name: 'Dashboard', href: PATH_DASHBOARD.root },
            { name: 'Schools', href: PATH_DASHBOARD.school.list },
            {
              name: isCreate ? 'New school' : school?.name || id,
            },
          ]}
          action={
            !isCreate &&
            school && (
              <Button
                variant="contained"
                onClick={() => setConfirmDelete(true)}
                startIcon={<Iconify icon={appIcons.trash} />}
              >
                Delete School
              </Button>
            )
          }
        />
        <Grid sx={{ pb: 3 }}>
          <Button variant="contained" onClick={() => navigate(PATH_DASHBOARD.school.list)}>
            <Iconify icon={appIcons.arrow.filled.left} width={20} height={20} />
            Back
          </Button>
        </Grid>

        {isCreate && <SchoolForm isCreate />}
        {!isCreate && isLoading && <Typography>Loading school...</Typography>}
        {!isCreate && isSuccess && !school && <Typography>School not found.</Typography>}
        {!isCreate && school && <SchoolForm school={school} />}
      </Container>
    </Page>
  );
}
