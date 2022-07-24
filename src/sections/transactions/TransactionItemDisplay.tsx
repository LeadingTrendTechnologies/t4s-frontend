import { Typography, Button, Divider, Stack, Grid } from '@mui/material';
import React, { FC, useEffect, useState } from 'react';
import { BinItem } from 'src/@types/item';
import Iconify from 'src/components/Iconify';
import { DisplayItem } from './DisplayItem';
import { EditItemListDialog } from './EditItemListDialog';

interface TransactionItemDisplayProps {
  items: BinItem[];
}

export const TransactionItemDisplay: FC<TransactionItemDisplayProps> = (props) => {
  const { items } = props;

  const [itemList, setItemList] = useState<BinItem[]>([]);
  const [editItems, setEditItems] = useState<boolean>(false);
  const [addItems, setAddItems] = useState<boolean>(false);

  useEffect(() => {
    setItemList(items);
  }, [items]);

  const toggleEdit = () => {
    setEditItems((oldState) => !oldState);
  };

  const toggleAddItems = () => {
    setAddItems((oldState) => !oldState);
  };

  const onSave = (checkedItems: BinItem[]) => {
    setItemList((prevItemList) => {
      return [...prevItemList, ...checkedItems];
    });
    toggleAddItems();
  };

  return (
    <>
      <EditItemListDialog
        open={addItems}
        handleClose={toggleAddItems}
        onSave={onSave}
        currentList={itemList}
      />

      <Stack sx={{ px: 3, pt: 2, pb: 3 }}>
        <Stack direction="row" justifyContent="space-between" sx={{ width: '100%', mb: 1 }}>
          <Typography variant="h6" sx={{ color: 'text.disabled' }}>
            Items:
          </Typography>
          {!editItems && (
            <Button onClick={toggleEdit} size="small" startIcon={<Iconify icon="eva:edit-fill" />}>
              {itemList.length ? 'Edit' : 'Add'} Items
            </Button>
          )}
        </Stack>
        {itemList.length ? (
          <Stack>
            <Stack direction="row" justifyContent="space-between" sx={{ width: '100%', mb: 2 }}>
              <Typography variant="body1">Name</Typography>
              <Typography variant="body1">Amount</Typography>
            </Stack>
            {itemList.map((item) => (
              <DisplayItem key={item._id} editItems={editItems} item={item} />
            ))}
          </Stack>
        ) : (
          <Typography sx={{ pb: 3 }}>No Items In Transaction</Typography>
        )}
        {editItems && (
          <Grid container justifyContent="center">
            <Button onClick={toggleAddItems} variant="contained" color="secondary">
              Add Items
            </Button>
          </Grid>
        )}
      </Stack>
    </>
  );
};
