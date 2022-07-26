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
  const { data, status } = useGetData(QueryKey.userInventory, getUserInventory);

  return (
    <Page title="Inventory">
      <RootStyle>
        <Header
          title="Inventory"
          subtitle="Below is a current list of inventory we have in stock."
        />
        <Grid sx={{ mt: 7 }}>
          <InventoryTable isLoading={status === 'loading'} columns={columns} rows={data || []} />
        </Grid>
      </RootStyle>
    </Page>
  );
}
