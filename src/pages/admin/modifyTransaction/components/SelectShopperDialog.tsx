import {
  Slide,
  Dialog,
  DialogTitle,
  DialogContent,
  TextField,
  Grid,
  Button,
  Autocomplete,
  DialogActions,
} from '@mui/material';
import React, { FC, useEffect, useState } from 'react';
import { TransitionProps } from 'react-transition-group/Transition';
import { Shopper } from 'src/@types/shopping';
import useResponsive from 'src/hooks/useResponsive';

const Transition = React.forwardRef(function Transition(
  props: TransitionProps & {
    children: React.ReactElement;
  },
  ref: React.Ref<unknown>
) {
  return <Slide direction="up" ref={ref} {...props} />;
});

interface DisplayShopper extends Shopper {
  label: string;
}

interface SelectShopperDialogProps {
  openDialog: boolean;
  handleClose: () => void;
  shoppers: Shopper[];
  onShopperChange: (shopper: Shopper) => void;
  selectedShopper: Shopper | null;
  setSelectedShopper: React.Dispatch<React.SetStateAction<Shopper | null>>;
}

export const SelectShopperDialog: FC<SelectShopperDialogProps> = (props) => {
  const { openDialog, handleClose, shoppers, onShopperChange, selectedShopper, setSelectedShopper } = props;
  const isMobile = useResponsive('down', 'sm');

  const [shopperSelected, setShopperSelected] = useState<DisplayShopper | null>(null);
  const [shoppersList, setShoppersList] = useState<DisplayShopper[]>([]);

  useEffect(() => {
    setShopperSelected(
      selectedShopper
        ? {
            ...selectedShopper,
            label: `${selectedShopper?.firstName} ${selectedShopper?.lastName}`,
          }
        : null
    );
  }, [selectedShopper]);

  useEffect(() => {
    setShoppersList(() =>
      shoppers
        ? shoppers
            .map((shopper: Shopper) => ({
              ...shopper,
              label: `${shopper.firstName} ${shopper.lastName}`,
            }))
            .sort((a, b) => a.label.localeCompare(b.label))
        : []
    );
  }, [shoppers]);

  const onCancel = () => {
    setSelectedShopper(null);
    handleClose();
  };

  const onSave = () => {
    if (shopperSelected) {
      const { label, ...restShopper } = shopperSelected;
      onShopperChange(restShopper);
    }
  };

  return (
    <div>
      <Dialog
        open={openDialog}
        onClose={onCancel}
        TransitionComponent={Transition}
        aria-labelledby="form-dialog-title"
      >
        <Grid sx={{ width: isMobile ? '90vw' : '500px' }}>
          <DialogTitle id="form-dialog-title">Select a User</DialogTitle>
          <DialogContent>
            <Autocomplete
              value={shopperSelected}
              onChange={(event: any, newValue: DisplayShopper | null) => {
                if (newValue) {
                  setShopperSelected(newValue);
                }
              }}
              options={shoppersList}
              renderInput={(params) => (
                <TextField {...params} label="User" fullWidth sx={{ mt: 2 }} />
              )}
            />
          </DialogContent>
          <DialogActions sx={{ mt: -2 }}>
            <Button onClick={onCancel} color="primary">
              Cancel
            </Button>
            <Button onClick={onSave} color="primary">
              Save
            </Button>
          </DialogActions>
        </Grid>
      </Dialog>
    </div>
  );
};
