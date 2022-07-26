import { Container, Button } from '@mui/material';
import React from 'react';
import HeaderBreadcrumbs from 'src/components/HeaderBreadcrumbs';
import Iconify from 'src/components/Iconify';
import Page from 'src/components/Page';
import useSettings from 'src/hooks/useSettings';
import { PATH_DASHBOARD } from 'src/routes/paths';
import { Link as RouterLink } from 'react-router-dom';
import { getAdminInventory } from 'src/api/inventory';
import { useGetData, QueryKey } from 'src/hooks/useQueryHook';
import InventoryTable from 'src/sections/inventory/InventoryTable';

const columns = [
  {
    name: 'Item Name',
    key: 'name',
  },
  {
    name: 'In Stock',
    key: 'amount',
  },
  {
    name: 'Limit',
    key: 'limit',
  },
  {
    name: 'Location(s)',
    key: 'locationString',
  },
  {
    name: 'Description',
    key: 'description',
  },
];

const InventoryList = () => {
  const { themeStretch } = useSettings();

  const { data, status } = useGetData(QueryKey.adminInventory, getAdminInventory);

  return (
    <Page title="Inventory: List">
      <Container maxWidth={themeStretch ? false : 'lg'}>
        <HeaderBreadcrumbs
          heading="Inventory List"
          links={[
            { name: 'Dashboard', href: PATH_DASHBOARD.root },
            { name: 'Inventory' },
            { name: 'List' },
          ]}
          action={
            <Button
              variant="contained"
              component={RouterLink}
              to={PATH_DASHBOARD.inventory.new}
              startIcon={<Iconify icon={'eva:plus-fill'} />}
            >
              New Item
            </Button>
          }
        />
        <InventoryTable isLoading={status === 'loading'} columns={columns} rows={data || []} />
      </Container>
    </Page>
  );
};

export default InventoryList;
