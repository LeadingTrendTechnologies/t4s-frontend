import {
  Dialog,
  DialogTitle,
  Slide,
  Grid,
  DialogContent,
  AppBar,
  Button,
  Toolbar,
  Typography,
  TextField,
  Divider,
  styled,
  CircularProgress,
} from '@mui/material';
import { TransitionProps } from '@mui/material/transitions';
import React, { FC, useEffect, useMemo, useState } from 'react';
import { Item } from 'src/@types/item';
import { getInventory } from 'src/api/inventory';
import Iconify from 'src/components/Iconify';
import useResponsive from 'src/hooks/useResponsive';
import appIcons from 'src/appIcons';
import { ItemDetails } from 'src/pages/public/shopping/components/scanningBin/itemDetails';
import { TransactionItem } from 'src/@types/transactions';
import { QueryKey, useGetData } from 'src/hooks/useQueryHook';

interface EditItemListDialogProps {
  open: boolean;
  handleClose: () => void;
  onSave: (checkedItems: TransactionItem[]) => void;
  currentList: TransactionItem[];
}

const ResponsiveGrid = styled(Grid)(({ theme }) => ({
  [theme.breakpoints.down('sm')]: {
    position: 'fixed',
    width: '100%',
    backgroundColor: 'white',
    zIndex: '2',
  },
}));

const ResponsiveDialogContent = styled(DialogContent)(({ theme }) => ({
  height: '500px',
  [theme.breakpoints.down('sm')]: {
    height: 'auto',
    position: 'absolute',
    marginTop: '88px',
    width: '100%',
  },
}));

const Transition = React.forwardRef(function Transition(
  props: TransitionProps & {
    children: React.ReactElement;
  },
  ref: React.Ref<unknown>
) {
  return <Slide direction="up" ref={ref} {...props} />;
});

export const EditItemListDialog: FC<EditItemListDialogProps> = (props) => {
  const { open, handleClose, onSave, currentList } = props;
  const isMobile = useResponsive('down', 'sm');

  const [items, setItems] = useState<TransactionItem[]>([]);
  const [initialItems, setInitialItems] = useState<TransactionItem[]>([]);
  const [searchInput, setSearchInput] = useState<string>('');

  const [listVersion, setListVersion] = useState<number>(0);

  const { data: inventory, isLoading } = useGetData<Item[]>(
    QueryKey.adminInventory,
    () => getInventory({ showAdminFields: true }),
    { enabled: open }
  );

  useEffect(() => {
    if (!open || !inventory) {
      return;
    }

    const itemList: TransactionItem[] = inventory
      .map((item) => ({
        item,
        currentItem: currentList.find((currentListItem) => currentListItem.itemId === item._id),
      }))
      .filter(
        ({ item, currentItem }) => !!currentItem || Object.keys(item.locations ?? {}).length > 0
      )
      .map(({ item, currentItem }) => ({
        itemId: item._id,
        name: item.name,
        quantity: currentItem?.quantity ?? 0,
        _id: item._id,
        limit: item.limit,
      }))
      .sort((a: TransactionItem, b: TransactionItem) =>
        a.name.trim().toLowerCase() > b.name.trim().toLowerCase() ? 1 : -1
      );
    setItems(itemList);
    setInitialItems(itemList);
    setListVersion((oldVersion) => oldVersion + 1);
  }, [open, inventory, currentList]);

  const disableSaveButton = useMemo(
    () => items.every((item, index) => item.quantity === initialItems[index]?.quantity),
    [items, initialItems]
  );

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchInput(event.target.value);
  };

  const handleSave = () => {
    onSave(items.map((item: TransactionItem) => ({ ...item })));
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
  };

  const updateTakeAmount = (amount: number, _index: number, id: string) => {
    setItems((oldItems) => {
      const itemsArray = [...oldItems];
      const itemIndex = itemsArray.findIndex((item) => item._id === id);
      itemsArray[itemIndex] = { ...itemsArray[itemIndex], quantity: amount };
      return itemsArray;
    });
  };

  const itemList = useMemo(
    () =>
      items.filter(
        (item) => !searchInput || item.name.trim().toLowerCase().includes(searchInput.toLowerCase())
      ),
    [items, searchInput]
  );

  return (
    <Dialog
      fullScreen={isMobile}
      open={open}
      onClose={handleClose}
      scroll="body"
      sx={{
        '& .MuiDialog-paper': {
          margin: 0,
        },
      }}
      slots={{
        transition: Transition
      }}
    >
      {isMobile && (
        <AppBar sx={{ py: 1 }}>
          <Toolbar>
            <Iconify
              onClick={handleClose}
              sx={{ mx: 1 }}
              icon={appIcons.close}
              height={30}
              width={30}
            />
            <Typography sx={{ ml: 2, flex: 1 }} variant="h5" component="div">
              Select Items
            </Typography>
            <Button
              disabled={disableSaveButton}
              onClick={handleSave}
              size="large"
              autoFocus
              color="inherit"
            >
              Update
            </Button>
          </Toolbar>
        </AppBar>
      )}

      <Grid
        sx={{
          marginTop: isMobile ? '72px' : '0',
          width: isMobile ? '100%' : '600px',
        }}
      >
        {!isMobile && (
          <Grid
            container
            sx={{
              alignItems: "center",
              flexWrap: "nowrap"
            }}>
            <Grid container>
              <Iconify
                sx={{ ml: 3, marginTop: '24px' }}
                icon={appIcons.close}
                height={30}
                width={30}
                onClick={handleClose}
              />
              <DialogTitle>Select Items</DialogTitle>
            </Grid>
            <Button
              disabled={disableSaveButton}
              onClick={handleSave}
              sx={{ mr: 2, marginTop: '24px' }}
              size="large"
              autoFocus
              color="primary"
            >
              Update
            </Button>
          </Grid>
        )}

        {isLoading ? (
          <Grid
            container
            sx={{
              justifyContent: "center",
              alignItems: "center",
              height: '200px'
            }}>
            <CircularProgress />
          </Grid>
        ) : (
          <>
            <ResponsiveGrid>
              <Grid sx={{ p: 2 }}>
                <TextField
                  fullWidth
                  label="Search Item"
                  value={searchInput}
                  onChange={handleChange}
                  slotProps={{
                    input: {
                      endAdornment: (
                        <Iconify
                          icon={appIcons.close}
                          height={30}
                          width={30}
                          onClick={() => setSearchInput('')}
                        />
                      ),
                    }
                  }}
                />
              </Grid>
              <Divider sx={{ borderStyle: 'solid' }} flexItem orientation="horizontal" />
            </ResponsiveGrid>

            <ResponsiveDialogContent sx={{ pt: 2 }}>
              <Grid>
                {!!items.length ? (
                  itemList.map((item, index) => (
                    <ItemDetails
                      key={`${listVersion}-${item._id}`}
                      item={{ ...item, bin: '', description: '' }}
                      index={index}
                      updateTakeAmount={updateTakeAmount}
                      displayDescription={false}
                      displayLimit={false}
                    />
                  ))
                ) : (
                  <Grid
                    container
                    sx={{
                      justifyContent: "center",
                      mt: 5
                    }}>
                    <Typography sx={{
                      textAlign: "center"
                    }}>No Items Available</Typography>
                  </Grid>
                )}
              </Grid>
            </ResponsiveDialogContent>
          </>
        )}
      </Grid>
    </Dialog>
  );
};
