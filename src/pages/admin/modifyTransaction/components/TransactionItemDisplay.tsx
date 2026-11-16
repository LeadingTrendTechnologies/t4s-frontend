import { Typography, Button, Stack } from '@mui/material';
import React, { FC, useEffect, useState } from 'react';
import { Transaction, TransactionItem } from 'src/@types/transactions';
import appIcons from 'src/appIcons';
import Iconify from 'src/components/Iconify';
import { DisplayItem } from './DisplayItem';
import { EditItemListDialog } from './EditItemListDialog';
import UpdateOptionsSpeedDial from './UpdateOptionsSpeedDial';

interface TransactionItemDisplayProps {
  items: TransactionItem[];
  setTransactionInfo: React.Dispatch<React.SetStateAction<Transaction>>;
  toggleEdit: () => void;
  editItems: boolean;
  onCancel: VoidFunction;
  onSave: VoidFunction;
}

export const TransactionItemDisplay: FC<TransactionItemDisplayProps> = (props) => {
  const {
    items,
    setTransactionInfo,
    toggleEdit,
    editItems,
    onCancel: onCancelChanges,
    onSave: onSaveChanges,
  } = props;

  const [itemList, setItemList] = useState<TransactionItem[]>([]);
  const [addItems, setAddItems] = useState<boolean>(false);

  useEffect(() => {
    if (editItems && items.length === 0) {
      setAddItems(true);
    }
  }, [items, editItems]);

  useEffect(() => {
    setItemList(
      [...items].sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'accent' }))
    );
  }, [items]);

  const toggleAddItems = () => {
    setAddItems((oldState) => !oldState);
  };

  const onSave = (selectedItems: TransactionItem[]) => {
    setTransactionInfo((oldState) => {
      const existingItems = oldState.items ?? [];

      const updatedItems = existingItems.flatMap((item) => {
        const selectedItem = selectedItems.find((selected) => selected.itemId === item.itemId);
        if (!selectedItem) {
          return [item];
        }
        return selectedItem.quantity > 0 ? [{ ...item, quantity: selectedItem.quantity }] : [];
      });

      const newItems = selectedItems.filter(
        (selected) =>
          selected.quantity > 0 && !existingItems.some((item) => item.itemId === selected.itemId)
      );

      return {
        ...oldState,
        items: [...updatedItems, ...newItems],
      };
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
        <Stack
          direction="row"
          sx={{
            justifyContent: "space-between",
            width: '100%',
            mb: 1
          }}>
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
            <Stack
              direction="row"
              sx={{
                justifyContent: "space-between",
                width: '100%',
                mb: 2
              }}>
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
          <UpdateOptionsSpeedDial
            onSaveChanges={onSaveChanges}
            onCancelChanges={onCancelChanges}
            toggleAddItems={toggleAddItems}
          />
        )}
      </Stack>
    </>
  );
};
