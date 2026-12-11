import {
  Dialog,
  AppBar,
  Toolbar,
  Typography,
  Button,
  Grid,
  Slide,
  IconButton,
} from '@mui/material';
import { TransitionProps } from '@mui/material/transitions';
import React, { FC, useContext, useEffect, useState } from 'react';
import { BinItem } from 'src/@types/item';
import Iconify from 'src/components/Iconify';
import { ShoppingContext } from 'src/contexts/ShoppingContext';
import { ItemDetails } from './itemDetails';
import appIcons from 'src/appIcons';
import { useTranslation } from 'react-i18next';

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
  const { t } = useTranslation(['common', 'shopping']);

  const { updateCart } = useContext(ShoppingContext);

  const [itemsList, setItemsList] = useState<BinItem[]>([]);
  const [disableSave, setDisableSave] = useState<boolean>(false);

  useEffect(() => {
    if (items) {
      setItemsList(items);
    }
  }, [items]);

  useEffect(() => {
    setDisableSave(itemsList.some((item) => item.quantity > item.limit));
  }, [itemsList]);

  const onSave = () => {
    updateCart(itemsList);
    onClose();
  };

  const updateTakeAmount = (amount: number, index: number, _id: string) => {
    setItemsList((oldItems) =>
      oldItems.map((item, itemIndex) =>
        itemIndex === index ? { ...item, quantity: amount } : item
      )
    );
  };

  return (
    <Dialog
      fullScreen
      fullWidth
      open={open}
      sx={{
        '& .MuiDialog-paper': {
          margin: 0,
        },
      }}
      slots={{
        transition: Transition
      }}
    >
      <AppBar sx={{ py: 1 }}>
        <Toolbar>
          <IconButton onClick={onClose} id="close-bin-search" color="inherit">
            <Iconify sx={{ mx: 1 }} icon={appIcons.close} height={30} width={30} />
          </IconButton>
          <Typography sx={{ ml: 2, flex: 1 }} variant="h5" component="div">
            {t('shopping:scanBin.selectItems.title')}
          </Typography>
          <Button disabled={disableSave} size="large" autoFocus color="inherit" onClick={onSave}>
            {t('common:save')}
          </Button>
        </Toolbar>
      </AppBar>
      <Grid
        sx={{
          marginTop: '72px',
          overflowX: 'hidden',
        }}
      >
        {itemsList.map((item: BinItem, index: number) => (
          <ItemDetails
            key={`${item._id}-${index}`}
            item={item}
            updateTakeAmount={updateTakeAmount}
            index={index}
          />
        ))}
      </Grid>
    </Dialog>
  );
};
