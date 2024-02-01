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
  Checkbox,
  CircularProgress,
} from '@mui/material';
import { TransitionProps } from '@mui/material/transitions';
import React, { FC, useEffect, useMemo, useState } from 'react';
import { AddItem, BinItem, Item } from 'src/@types/item';
import { getAdminInventory } from 'src/api/inventory';
import Iconify from 'src/components/Iconify';
import useResponsive from 'src/hooks/useResponsive';
import appIcons from '../../appIcons';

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

  const [items, setItems] = useState<AddItem[]>([]);
  const [searchInput, setSearchInput] = useState<string>('');
  const [disableSaveButton, setDisableSaveButton] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    if (open) {
      setIsLoading(true);
      getAdminInventory()
        .then((response: Item[]) => {
          const filteredList = response.filter((item) => {
            const itemAlreadyExists = currentList.find(
              (currentListItem) => currentListItem._id === item._id
            );
            return !itemAlreadyExists && Object.keys(item.locations).length > 0;
          });

          const itemList: AddItem[] = filteredList
            .map((item) => ({
              ...item,
              isChecked: false,
            }))
            .sort((a: AddItem, b: AddItem) =>
              a.name.toLowerCase() > b.name.toLowerCase() ? 1 : -1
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
  }, [open]);

  useEffect(() => {
    const itemIndx = items.findIndex((item) => item.isChecked);
    setDisableSaveButton(itemIndx === -1);
  }, [items]);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchInput(event.target.value);
  };

  const handleSave = () => {
    const checkedItems = items
      .filter((item) => item.isChecked)
      .map((item) => {
        const locationsArray = Object.entries(item.locations).sort((a, b) => b[1] - a[1]);
        return {
          _id: item._id,
          description: item.description,
          limit: item.limit,
          name: item.name,
          takeAmount: 0,
          bin: locationsArray[0][0],
        };
      });

    onSave(checkedItems);
  };

  const handleOnCheck = (id: string, value: boolean) => {
    setItems((prevItems) => {
      const idx = prevItems.findIndex((item) => item._id === id);
      let newItems = [...prevItems];
      newItems[idx].isChecked = value;
      return newItems;
    });
  };

  const itemList = useMemo(() => items.filter((item) =>!searchInput || item.name.toLowerCase().includes(searchInput.toLowerCase())), [items, searchInput]);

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
              Save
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
              Save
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
                  itemList
                    .map((item) => (
                      <Grid container alignItems="center" key={item._id}>
                        <Checkbox
                          checked={item.isChecked}
                          onChange={() => handleOnCheck(item._id, !item.isChecked)}
                          id={item._id}
                        />
                        <Typography>{item.name}</Typography>
                      </Grid>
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
