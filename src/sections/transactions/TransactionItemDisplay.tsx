import { Typography, Button, Divider, Stack, Grid } from '@mui/material';
import React, { FC, useEffect, useState } from 'react';
import { BinItem } from 'src/@types/item';
import { Transaction } from 'src/@types/transactions';
import appIcons from 'src/appIcons';
import Iconify from 'src/components/Iconify';
import { DisplayItem } from './DisplayItem';
import { EditItemListDialog } from './EditItemListDialog';

interface TransactionItemDisplayProps {
  items: BinItem[];
  setTransactionInfo: React.Dispatch<React.SetStateAction<Transaction>>;
  toggleEdit: () => void;
  editItems: boolean;
}

export const TransactionItemDisplay: FC<TransactionItemDisplayProps> = (props) => {
  const { items, setTransactionInfo, toggleEdit, editItems } = props;

  const [itemList, setItemList] = useState<BinItem[]>([]);
  const [addItems, setAddItems] = useState<boolean>(false);

  useEffect(() => {
    setItemList(items);
  }, [items]);

  const toggleAddItems = () => {
    setAddItems((oldState) => !oldState);
  };

  const onSave = (checkedItems: BinItem[]) => {
    setTransactionInfo((oldState) => ({
      ...oldState,
      items: [...oldState.items, ...checkedItems],
    }));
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
            <Button
              onClick={toggleEdit}
              size="small"
              startIcon={<Iconify icon={appIcons.editPencil} />}
            >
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
              <DisplayItem
                key={item._id}
                editItems={editItems}
                item={item}
                setTransactionInfo={setTransactionInfo}
              />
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
