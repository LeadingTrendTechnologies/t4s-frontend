import { useEffect, useState } from 'react';
import { paramCase } from 'change-case';
import { useParams, useLocation } from 'react-router-dom';
// @mui
import { Container } from '@mui/material';
// redux
import { useDispatch, useSelector } from '../../redux/store';
import { getProducts } from '../../redux/slices/product';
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

// ----------------------------------------------------------------------

export default function ModifyInventory() {
  const { themeStretch } = useSettings();
  const { pathname } = useLocation();
  const { id = '' } = useParams();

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

        <ProductNewEditForm isEdit={!isNew} currentProduct={item} isLoading={isLoading} />
      </Container>
    </Page>
  );
}
