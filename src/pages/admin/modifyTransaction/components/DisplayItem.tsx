import { Grid, Divider, Typography, Stack, Tooltip, Button } from '@mui/material';
import React, { FC, useState, useEffect } from 'react';
import { Transaction, TransactionItem } from 'src/@types/transactions';
import appIcons from 'src/appIcons';
import Iconify from 'src/components/Iconify';
import useResponsive from 'src/hooks/useResponsive';
import { UpdateAmount } from './UpdateAmount';

interface DisplayItemProps {
  item: TransactionItem;
  editItems: boolean;
  setTransactionInfo: React.Dispatch<React.SetStateAction<Transaction>>;
}

export const DisplayItem: FC<DisplayItemProps> = (props) => {
  const { item, editItems, setTransactionInfo } = props;

  const [amount, setAmount] = useState<string>('');

  const isMobile = useResponsive('down', 'sm');

  useEffect(() => {
    if (editItems) {
      // Keep an empty input empty while the user is typing, since '' and 0 are equivalent.
      setAmount((oldAmount) => (+oldAmount === item.quantity ? oldAmount : item.quantity.toString()));
    }
  }, [editItems, item.quantity]);

  const updateTakeAmount = (getAmount: (currentAmount: number) => number) => {
    setTransactionInfo((oldState) => ({
      ...oldState,
      items: (oldState.items ?? []).map((currentItem) =>
        currentItem._id === item._id
          ? { ...currentItem, quantity: Math.max(0, getAmount(currentItem.quantity ?? 0)) }
          : currentItem
      ),
    }));
  };

  const increaseAmount = () => {
    updateTakeAmount((currentAmount) => currentAmount + 1);
  };

  const decreaseAmount = () => {
    updateTakeAmount((currentAmount) => currentAmount - 1);
  };

  const onChange = (event: any) => {
    const { value } = event.target;
    setAmount(value);
    updateTakeAmount(() => (value ? +value : 0));
  };

  const onDelete = () => {
    setTransactionInfo((oldState) => {
      const itemIdx = (oldState.items ?? []).findIndex((currentItem) => currentItem._id === item._id);
      const updatedItems = (oldState.items ?? []).slice();
      updatedItems.splice(itemIdx, 1);

      return {
        ...oldState,
        items: updatedItems,
      };
    });
  };

  return (
    <Stack key={item._id} sx={{ width: '100%' }}>
      <Stack
        direction="row"
        sx={{
          justifyContent: "space-between",
          alignItems: "center"
        }}>
        <Stack
          direction="row"
          sx={{
            alignItems: "center",
            pr: 1
          }}>
          {editItems && (
            <Tooltip title="Delete Item">
              <Button
                fullWidth={false}
                sx={{ color: 'black', mr: 1, minWidth: 'auto', ml: isMobile ? -1 : 0 }}
                onClick={onDelete}
              >
                <Iconify color="red" icon={appIcons.trash} height={24} width={24} />
              </Button>
            </Tooltip>
          )}
          <Typography variant="body2">{item.name}</Typography>
        </Stack>

        {editItems ? (
          <Grid sx={{ mr: isMobile ? -2 : 0 }}>
            <UpdateAmount
              increaseAmount={increaseAmount}
              decreaseAmount={decreaseAmount}
              amount={amount}
              onChange={onChange}
            />
          </Grid>
        ) : (
          <Typography variant="body2">{item.quantity}</Typography>
        )}
      </Stack>
      <Divider sx={{ my: 2, borderStyle: 'dashed' }} flexItem orientation="horizontal" />
    </Stack>
  );
};
