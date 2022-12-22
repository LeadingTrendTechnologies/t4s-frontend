import {
  Dialog,
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  Button,
  Grid,
  Slide,
} from '@mui/material';
import { TransitionProps } from '@mui/material/transitions';
import React, { FC, useContext, useEffect, useState } from 'react';
import { BinItem } from 'src/@types/item';
import Iconify from 'src/components/Iconify';
import { ShoppingContext } from 'src/contexts/ShoppingContext';
import { ItemDetails } from './itemDetails';
import appIcons from "../../../appIcons";

interface ItemDisplayProps {
  open: boolean;
  onClose: () => void;
  items: BinItem[];
}

const Transition = React.forwardRef(function Transition(
  props: TransitionProps & {
    children: React.ReactElement<any, any>;
  },
  ref: React.Ref<unknown>
) {
  return <Slide direction="up" ref={ref} {...props} />;
});

export const ItemDisplay: FC<ItemDisplayProps> = (props) => {
  const { open, onClose, items } = props;

  const { updateCart } = useContext(ShoppingContext);

  const [itemsList, setItemsList] = useState<BinItem[]>([]);
  const [disableSave, setDisableSave] = useState<boolean>(false);

  useEffect(() => {
    if (items) {
      setItemsList(items);
    }
  }, [items]);

  useEffect(() => {
    setDisableSave(
      itemsList.some((item) => {
        return item.takeAmount > item.limit;
      })
    );
  }, [itemsList]);

  const onSave = () => {
    updateCart(itemsList.filter((item) => item.takeAmount > 0));
    onClose();
  };

  const updateTakeAmount = (amount: number, index: number) => {
    setItemsList((oldItems) => {
      const itemsArray = [...oldItems];
      itemsArray[index].takeAmount = amount;
      return itemsArray;
    });
  };

  return (
    <Dialog
      fullScreen
      fullWidth
      open={open}
      TransitionComponent={Transition}
      sx={{
        '& .MuiDialog-paper': {
          margin: 0,
        },
      }}
    >
      <AppBar sx={{ py: 1 }}>
        <Toolbar>
          <Iconify
            onClick={onClose}
            sx={{ mx: 1 }}
            icon={appIcons.close}
            height={30}
            width={30}
          />
          <Typography sx={{ ml: 2, flex: 1 }} variant="h5" component="div">
            Select Items
          </Typography>
          <Button disabled={disableSave} size="large" autoFocus color="inherit" onClick={onSave}>
            Save
          </Button>
        </Toolbar>
      </AppBar>
      <Grid
        sx={{
          marginTop: '72px',
        }}
      >
        {itemsList.map((item: BinItem, index: number) => (
          <ItemDetails
            key={item._id}
            item={item}
            updateTakeAmount={updateTakeAmount}
            index={index}
          />
        ))}
      </Grid>
    </Dialog>
  );
};
