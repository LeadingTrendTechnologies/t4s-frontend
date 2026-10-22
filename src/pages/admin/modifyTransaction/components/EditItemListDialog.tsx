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
import { BinItem, Item } from 'src/@types/item';
import { getInventory } from 'src/api/inventory';
import Iconify from 'src/components/Iconify';
import useResponsive from 'src/hooks/useResponsive';
import appIcons from 'src/appIcons';
import { ItemDetails } from 'src/pages/public/shopping/components/scanningBin/itemDetails';

interface EditItemListDialogProps {
  open: boolean;
  handleClose: () => void;
  onSave: (checkedItems: BinItem[]) => void;
  currentList: BinItem[];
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

  const [items, setItems] = useState<BinItem[]>([]);
  const [searchInput, setSearchInput] = useState<string>('');
  const [disableSaveButton, setDisableSaveButton] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    if (open) {
      setIsLoading(true);
      getInventory({ showAdminFields: true })
        .then((response: Item[]) => {
          const filteredList = response.filter((item) => {
            const itemAlreadyExists = currentList.find(
              (currentListItem) => currentListItem._id === item._id
            );
            return !itemAlreadyExists && Object.keys(item.locations!).length > 0;
          });

          const itemList: BinItem[] = filteredList
            .map((item) => ({
              ...item,
              takeAmount: 0,
              bin: Object.keys(item.locations!).sort().join(', '),
            }))
            .sort((a: BinItem, b: BinItem) =>
              a.name.trim().toLowerCase() > b.name.trim().toLowerCase() ? 1 : -1
            );
          setItems(itemList);
        })
        .catch((error: any) => {
          console.error(error);
        })
        .finally(() => {
          setIsLoading(false);
        });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    const itemIndx = items.findIndex((item) => item.takeAmount > 0);
    setDisableSaveButton(itemIndx === -1);
  }, [items]);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchInput(event.target.value);
  };

  const handleSave = () => {
    const checkedItems = items
      .filter((item: BinItem) => item.takeAmount > 0)
      .map((item: BinItem) => ({
        _id: item._id,
        description: item.description,
        limit: item.limit,
        name: item.name,
        takeAmount: item.takeAmount,
        bin: item.bin,
      }));

    onSave(checkedItems);
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
  };

  const updateTakeAmount = (amount: number, _index: number, id: string) => {
    setItems((oldItems) => {
      const itemsArray = [...oldItems];
      const itemIndex = itemsArray.findIndex((item) => item._id === id);
      itemsArray[itemIndex].takeAmount = amount;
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
      TransitionComponent={Transition}
      scroll="body"
      sx={{
        '& .MuiDialog-paper': {
          margin: 0,
        },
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
              Add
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
          <Grid container alignItems="center" flexWrap="nowrap">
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
              Add
            </Button>
          </Grid>
        )}

        {isLoading ? (
          <Grid container justifyContent="center" alignItems="center" sx={{ height: '200px' }}>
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
                  InputProps={{
                    endAdornment: (
                      <Iconify
                        icon={appIcons.close}
                        height={30}
                        width={30}
                        onClick={() => setSearchInput('')}
                      />
                    ),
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
                      key={item._id}
                      item={item}
                      index={index}
                      updateTakeAmount={updateTakeAmount}
                      displayDescription={false}
                      displayLimit={false}
                    />
                  ))
                ) : (
                  <Grid container justifyContent="center" sx={{ mt: 5 }}>
                    <Typography textAlign="center">No Items Available</Typography>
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
