import { Button, Container } from '@mui/material';
import React, { useEffect, useState } from 'react';
import HeaderBreadcrumbs from 'src/components/HeaderBreadcrumbs';
import Iconify from 'src/components/Iconify';
import Page from 'src/components/Page';
import useSettings from 'src/hooks/useSettings';
import { PATH_DASHBOARD } from 'src/routes/paths';
import { Link as RouterLink } from 'react-router-dom';
import { getAdminInventory } from 'src/api/inventory';
import InventoryTable from 'src/pages/admin/inventory/components/InventoryTable';
import { socket } from 'src/socket';
import socketIO from 'src/models/socketIO';
import appIcons from 'src/appIcons';
import { Status } from 'src/components/RenderComponent';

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

  const [items, setItems] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [status, setStatus] = useState<Status>(() => Status.loading);

  const onInventoryChange = (operationType: string, document: any) => {
    if (document) {
      switch (operationType) {
        case socketIO.item.create:
          setItems((totalItems) => {
            const itemList = [...totalItems];
            itemList.push(document);
            return itemList;
          });
          break;

        case socketIO.item.delete:
          setItems((totalItems) => {
            const itemList = [...totalItems];

            const index = itemList.findIndex((item) => item._id === document._id);
            itemList.splice(index, 1);
            return itemList;
          });
          break;

        case socketIO.item.update:
          setItems((totalItems) => {
            const itemList = [...totalItems];

            const index = itemList.findIndex((item) => item._id === document._id);
            itemList[index] = document;
            return itemList;
          });
          break;
        default:
          break;
      }
    }
  };

  useEffect(() => {
    setStatus(Status.loading);
    getAdminInventory()
      .then((response) => {
        setItems(response);
        setIsLoading(false);
        setStatus(Status.success);
      })
      .catch((error) => {
        setStatus(Status.error);
      });

    socket.on('itemUpdate', (data) => {
      onInventoryChange(data.operationType, data.document);
    });
  }, []);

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
          status={status}
          isEditable
          isAdmin
          isLoading={isLoading}
          columns={columns}
          rows={items}
          storageKey="inventory-search"
        />
      </Container>
    </Page>
  );
};

export default InventoryList;
