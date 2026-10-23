import { styled } from '@mui/material/styles';
import Page from '../../../components/Page';
import InventoryTable from 'src/pages/admin/inventory/components/InventoryTable';
import { Header } from 'src/components/Header';
import { QueryKey, useGetData } from 'src/hooks/useQueryHook';
import { getInventory } from 'src/api/inventory';
import { Grid, Stack } from '@mui/material';
import { Status } from '../../../components/RenderComponent';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MotionViewport, varFade } from 'src/components/animate';
import { m } from 'framer-motion';
import { Item } from 'src/@types/item';
import { Column } from 'src/@types/table';

const RootStyle = styled('div')(({ theme }) => ({
  paddingTop: theme.spacing(8),
  [theme.breakpoints.up('md')]: {
    paddingTop: theme.spacing(11),
  },
}));

export default function Inventory() {
  const { t } = useTranslation(['inventory']);

  const columns: Column<Item>[] = [
    {
      name: t('inventory:table.name'),
      key: 'name',
    },
    {
      name: t('inventory:table.inStock'),
      key: 'amount',
    },
    {
      name: t('inventory:table.limit'),
      key: 'limit',
    },
    {
      name: t('inventory:table.location'),
      value: (row) => row?.locationKeys?.join(', '),
    },
    {
      name: t('inventory:table.description'),
      key: 'description',
    },
  ];

  const { data = [], status: inventoryStatus } = useGetData<Item[]>(QueryKey.userInventory, () => getInventory({ onlyInStock: true }));

  const [status, setStatus] = useState<Status>(() => Status.loading);

  useEffect(() => {
    setStatus(inventoryStatus === 'idle' ? Status.success : (inventoryStatus as Status));
  }, [inventoryStatus]);

  return (
    <Page title={t('inventory:title')}>
      <RootStyle>
        <Header title={t('inventory:title')} subtitle={t('inventory:publicDescription')} />
        <Grid sx={{ mt: 7 }}>
          <Stack component={MotionViewport} spacing={5}>
            <m.div variants={varFade().inUp}>
              <InventoryTable<Item>
                status={status}
                isLoading={inventoryStatus === 'loading'}
                columns={columns}
                rows={data}
              />
            </m.div>
          </Stack>
        </Grid>
      </RootStyle>
    </Page>
  );
}
