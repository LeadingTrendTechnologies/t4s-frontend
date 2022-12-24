// @mui
import { styled } from '@mui/material/styles';
// components
import Page from '../components/Page';
// sections
import InventoryTable from 'src/sections/inventory/InventoryTable';
import { Header } from 'src/components/Header';
import { QueryKey, useGetData } from 'src/hooks/useQueryHook';
import { getUserInventory } from 'src/api/inventory';
import { Grid } from '@mui/material';
import { Status } from '../components/RenderComponent';
import { useEffect, useState } from 'react';

// ----------------------------------------------------------------------

const RootStyle = styled('div')(({ theme }) => ({
  paddingTop: theme.spacing(8),
  [theme.breakpoints.up('md')]: {
    paddingTop: theme.spacing(11),
  },
}));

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

// ----------------------------------------------------------------------

export default function Inventory() {
  const { data, status: inventoryStatus } = useGetData(QueryKey.userInventory, getUserInventory);

  const [status, setStatus] = useState<Status>(() => Status.loading);

  useEffect(() => {
    setStatus(inventoryStatus === 'idle' ? Status.success : (inventoryStatus as Status));
  }, [inventoryStatus]);

  return (
    <Page title="Inventory">
      <RootStyle>
        <Header
          title="Inventory"
          subtitle="Below is a current list of inventory we have in stock."
        />
        <Grid sx={{ mt: 7 }}>
          <InventoryTable
            status={status}
            isLoading={inventoryStatus === 'loading'}
            columns={columns}
            rows={data || []}
          />
        </Grid>
      </RootStyle>
    </Page>
  );
}
