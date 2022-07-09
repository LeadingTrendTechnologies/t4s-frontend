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
import React, { FC } from 'react';
import { BinItem } from 'src/@types/item';
import Iconify from 'src/components/Iconify';
import { ItemDetails } from './itemDetails';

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

  const onSave = () => {
    console.log(items);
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
            icon={'eva:close-outline'}
            height={30}
            width={30}
          />
          <Typography sx={{ ml: 2, flex: 1 }} variant="h5" component="div">
            Select Items
          </Typography>
          <Button size="large" autoFocus color="inherit" onClick={onSave}>
            Save
          </Button>
        </Toolbar>
      </AppBar>
      <Grid
        sx={{
          marginTop: '72px',
        }}
      >
        {items.map((item: BinItem) => (
          <ItemDetails key={item._id} item={item} />
        ))}
      </Grid>
    </Dialog>
  );
};
