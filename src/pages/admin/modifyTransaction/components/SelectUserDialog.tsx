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
import { User } from 'src/@types/user';
import useResponsive from 'src/hooks/useResponsive';

const Transition = React.forwardRef(function Transition(
  props: TransitionProps & {
    children: React.ReactElement;
  },
  ref: React.Ref<unknown>
) {
  return <Slide direction="up" ref={ref} {...props} />;
});

interface DisplayUser extends User {
  label: string;
}

interface SelectUserDialogProps {
  openDialog: boolean;
  handleClose: () => void;
  users: User[];
  onUserChange: (user: User) => void;
  selectedUser: User | null;
  setSelectedUser: React.Dispatch<React.SetStateAction<User | null>>;
}

export const SelectUserDialog: FC<SelectUserDialogProps> = (props) => {
  const { openDialog, handleClose, users, onUserChange, selectedUser, setSelectedUser } = props;
  const isMobile = useResponsive('down', 'sm');

  const [userSelected, setUserSelected] = useState<DisplayUser | null>(null);
  const [usersList, setUsersList] = useState<DisplayUser[]>([]);

  useEffect(() => {
    setUserSelected(
      selectedUser
        ? {
            ...selectedUser,
            label: `${selectedUser?.firstName} ${selectedUser?.lastName}`,
          }
        : null
    );
  }, [selectedUser]);

  useEffect(() => {
    setUsersList(() =>
      users
        ? users
            .map((userInfo: User) => ({
              ...userInfo,
              label: `${userInfo.firstName} ${userInfo.lastName}`,
            }))
            .sort((a, b) => a.label.localeCompare(b.label))
        : []
    );
  }, [users]);

  const onCancel = () => {
    setSelectedUser(null);
    handleClose();
  };

  const onSave = () => {
    if (userSelected) {
      const { label, ...restUser } = userSelected;
      onUserChange(restUser);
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
              value={userSelected}
              onChange={(event: any, newValue: DisplayUser | null) => {
                setUserSelected(newValue);
              }}
              options={usersList}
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
