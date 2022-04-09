// @mui
import { styled } from '@mui/material/styles';
// components
import Page from '../components/Page';
// sections
import InventoryTable from 'src/sections/inventory/InventoryTable';
import { Header } from 'src/components/Header';
import { QueryKey, useGetData } from 'src/hooks/useQueryHook';
import { getUserInventory } from 'src/api/inventory';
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

const rows = [
  {
    description: 'This is a test description to make everything looks good',
    limit: 6,
    locations: {
      A2: 33,
    },
    name: 'Backpacks',
    minimum: 21,
    amount: 33,
    locationString: 'A2',
  },
  {
    description: '',
    limit: 5,
    locations: {
      A1: 184,
    },
    name: 'test',
    minimum: 20,
    amount: 184,
    locationString: 'A1',
  },
  {
    description: '',
    limit: 5,
    locations: {
      A1: 193,
    },
    name: 'test',
    minimum: 20,
    amount: 193,
    locationString: 'A1',
  },
  {
    description: '',
    limit: 5,
    locations: {
      A1: 194,
    },
    name: 'test',
    minimum: 20,
    amount: 194,
    locationString: 'A1',
  },
  {
    description: '',
    limit: 5,
    locations: {
      A1: 193,
    },
    name: 'test',
    minimum: 20,
    amount: 193,
    locationString: 'A1',
  },
  {
    description: '',
    limit: 5,
    locations: {
      A1: 194,
    },
    name: 'test',
    minimum: 20,
    amount: 194,
    locationString: 'A1',
  },
];

// ----------------------------------------------------------------------

export default function Inventory() {
  const [inventory, setInventory] = useState([]);

  const { data } = useGetData(QueryKey.userInventory, getUserInventory);

  useEffect(() => {
    console.log(data);
    if (data) {
      console.log(data);
      setInventory(data);
    }
  }, [data]);

  return (
    <Page title="Inventory">
      <RootStyle>
        <Header
          title="Inventory"
          subtitle="Below is a current list of inventory we have in stock."
        />
        <InventoryTable columns={columns} rows={inventory} />
      </RootStyle>
    </Page>
  );
}
