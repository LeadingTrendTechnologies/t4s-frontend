import { useEffect, useState } from 'react';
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
import ProductNewEditForm from '../../sections/@dashboard/e-commerce/ProductNewEditForm';
import { getItem } from 'src/api/inventory';
import { AdminItem } from 'src/@types/item';
import useResponsive from 'src/hooks/useResponsive';
import Iconify from 'src/components/Iconify';
import appIcons from 'src/appIcons';

// ----------------------------------------------------------------------

export default function ModifyInventory() {
  const { themeStretch } = useSettings();
  const { pathname } = useLocation();
  const { id = '' } = useParams();
  const isMobile = useResponsive('down', 'sm');
  const navigate = useNavigate();

  const isNew = pathname.includes('new');

  const [isLoading, setIsLoading] = useState<boolean>(!isNew);
  const [item, setItem] = useState<AdminItem>({
    _id: '',
    description: '',
    limit: null,
    name: '',
    retail: null,
    locations: {},
    minimum: null,
    need: false,
  });

  useEffect(() => {
    if (!isNew) {
      getItem(id).then((response) => {
        setItem(response);
        setIsLoading(false);
      });
    } else {
      setItem({
        _id: '',
        description: '',
        limit: null,
        name: '',
        retail: null,
        locations: {},
        minimum: null,
        need: false,
      });
    }
  }, [isNew]);

  return (
    <Page title={`Inventory: ${isNew ? 'Create a new item' : 'Edit item'}`}>
      <Container maxWidth={themeStretch ? false : 'lg'}>
        <HeaderBreadcrumbs
          heading={isNew ? 'Create a new item' : 'Edit item'}
          links={[
            { name: 'Dashboard', href: PATH_DASHBOARD.root },
            {
              name: 'Inventory',
              href: PATH_DASHBOARD.inventory.root,
            },
            { name: isNew ? 'New item' : item?.name || 'Edit Item' },
          ]}
        />
        {isMobile && (
          <Grid
            sx={{
              pb: 3,
            }}
          >
            <Button variant="contained" onClick={() => navigate(PATH_DASHBOARD.inventory.list)}>
              <Iconify icon={appIcons.arrow.filled.left} width={20} height={20} />
              Back
            </Button>
          </Grid>
        )}
        <ProductNewEditForm isEdit={!isNew} currentProduct={item} isLoading={isLoading} />
      </Container>
    </Page>
  );
}
