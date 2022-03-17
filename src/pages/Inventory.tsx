// @mui
import { styled } from '@mui/material/styles';
import { Divider } from '@mui/material';
// components
import Page from '../components/Page';
// sections
import { AboutHero, AboutWhat, AboutTeam, AboutVision, AboutTestimonials } from '../sections/about';
import InventoryHeader from 'src/sections/inventory/InventoryHeader';
import InventoryTable from 'src/sections/inventory/InventoryTable';
import { Header } from 'src/components/Header';

// ----------------------------------------------------------------------

const RootStyle = styled('div')(({ theme }) => ({
  paddingTop: theme.spacing(8),
  [theme.breakpoints.up('md')]: {
    paddingTop: theme.spacing(11),
  },
}));

// ----------------------------------------------------------------------

export default function Inventory() {
  return (
    <Page title="Inventory">
      <RootStyle>
        <Header
          title="Inventory"
          subtitle="Below is a current list of inventory we have in stock."
        />
        <InventoryTable />
      </RootStyle>
    </Page>
  );
}
