import { capitalCase } from 'change-case';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { Button, Container, Grid } from '@mui/material';
import { PATH_DASHBOARD } from 'src/routes/paths';
import useSettings from 'src/hooks/useSettings';
import Page from 'src/components/Page';
import HeaderBreadcrumbs from 'src/components/HeaderBreadcrumbs';
import { ShopperPastTransactions } from 'src/pages/admin/modifyShopper/components/ShopperPastTransactions';
import appIcons from 'src/appIcons';
import Iconify from 'src/components/Iconify';
import UserNewEditForm from './components/ShopperNewEditForm';
import { QueryKey, useGetData } from 'src/hooks/useQueryHook';
import { ShopperResponse } from 'src/@types/shopping';
import { getShopper } from 'src/api/shopper';

export default function ShopperCreate() {
  const { themeStretch } = useSettings();

  const { pathname } = useLocation();

  const { userId = '' } = useParams();

  const isEdit = pathname.includes('edit');

  const navigate = useNavigate();

  const { data, isLoading } = useGetData<ShopperResponse>([QueryKey.shopper, userId], () => getShopper({ shopperId: userId, showAdminFields: true }), {
    enabled: !!userId,
    defaultData: {
      shopper: {
        _id: '',
        shopperId: '',
        firstName: '',
        lastName: '',
        grade: '',
        classLoad: undefined,
        school: '',
        email: '',
      },
      transactions: [],
    },
  });

  return (
    <Page title="Teacher: Create a new teacher">
      <Container maxWidth={themeStretch ? false : 'lg'}>
        <HeaderBreadcrumbs
          heading={!isEdit ? 'Create a new teacher' : 'Edit teacher'}
          links={[
            { name: 'Dashboard', href: PATH_DASHBOARD.root },
            { name: 'Teachers', href: PATH_DASHBOARD.shopper.list },
            { name: !isEdit ? 'New teacher' : capitalCase(data?.shopper?.firstName ?? '') + ' ' + capitalCase(data?.shopper?.lastName ?? '') },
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
        <UserNewEditForm isEdit={isEdit} currentShopper={isEdit ? data?.shopper : undefined} isLoading={isLoading} />
        {isEdit && <ShopperPastTransactions transactions={data?.transactions ?? []} />}
      </Container>
    </Page>
  );
}
