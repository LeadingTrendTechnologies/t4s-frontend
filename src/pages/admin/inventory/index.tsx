import { Button, Container } from '@mui/material';
import React from 'react';
import HeaderBreadcrumbs from 'src/components/HeaderBreadcrumbs';
import Iconify from 'src/components/Iconify';
import Page from 'src/components/Page';
import useSettings from 'src/hooks/useSettings';
import { PATH_DASHBOARD } from 'src/routes/paths';
import { Link as RouterLink } from 'react-router-dom';
import { getInventory } from 'src/api/inventory';
import InventoryTable from 'src/pages/admin/inventory/components/InventoryTable';
import appIcons from 'src/appIcons';
import { Status } from 'src/components/RenderComponent';
import { Column } from 'src/@types/table';
import { Item } from 'src/@types/item';
import { QueryKey, useGetData } from 'src/hooks/useQueryHook';

const columns: Column<Item>[] = [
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
    key: 'locationKeys',
    value: (row) => row?.locationKeys?.join(', '),
  },
  {
    name: 'Description',
    key: 'description',
    disableSort: true,
  },
];

const InventoryList = () => {
  const { themeStretch } = useSettings();

  const { data: items = [], isLoading, status } = useGetData<Item[]>(QueryKey.adminInventory, () => getInventory({ onlyInStock: false }));

  return (
    <Page title="Inventory: List">
      <Container maxWidth={themeStretch ? false : 'lg'}>
        <HeaderBreadcrumbs
          heading="Inventory List"
          links={[{ name: 'Dashboard', href: PATH_DASHBOARD.root }, { name: 'Inventory' }]}
          action={
            <Button
              variant="contained"
              component={RouterLink}
              to={PATH_DASHBOARD.inventory.new}
              startIcon={<Iconify icon={appIcons.plus} />}
            >
              New Item
            </Button>
          }
        />  
        <InventoryTable
          rows={items}
          columns={columns}
          status={status as Status}
          isEditable
          isAdmin
          isLoading={isLoading}
          storageKey="inventory-search"
        />
      </Container>
    </Page>
  );
};

export default InventoryList;
