import { Link as RouterLink } from 'react-router-dom';
import { Button, Container } from '@mui/material';
import { PATH_DASHBOARD } from 'src/routes/paths';
import Page from 'src/components/Page';
import Iconify from 'src/components/Iconify';
import HeaderBreadcrumbs from 'src/components/HeaderBreadcrumbs';
import { getShoppers } from 'src/api/shopper';
import appIcons from 'src/appIcons';
import { Status } from 'src/components/RenderComponent';
import { ShopperTable } from './components/ShopperTable';
import { QueryKey, useGetData } from 'src/hooks/useQueryHook';
import { Shopper } from 'src/@types/shopping';

const columns = [
  {
    name: 'ID',
    key: 'shopperId',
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

export default function ShopperList() {
  const { data = [], isLoading, status } = useGetData<Shopper[]>(QueryKey.shoppers, getShoppers);

  return (
    <Page title="Shopper: List">
      <Container>
        <HeaderBreadcrumbs
          heading="Shopper List"
          links={[{ name: 'Dashboard', href: PATH_DASHBOARD.root }, { name: 'Shopper' }]}
          action={
            <Button
              variant="contained"
              component={RouterLink}
              to={PATH_DASHBOARD.shopper.new}
              startIcon={<Iconify icon={appIcons.plus} />}
            >
              New Shopper
            </Button>
          }
        />

        <ShopperTable
          status={status as Status}
          isLoading={isLoading}
          columns={columns}
          rows={data}
          isEditable={true}
        />
      </Container>
    </Page>
  );
}
