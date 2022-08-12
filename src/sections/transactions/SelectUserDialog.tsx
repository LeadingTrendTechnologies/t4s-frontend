import {
  Slide,
  Dialog,
  DialogTitle,
  DialogContent,
  TextField,
  MenuItem,
  Grid,
  Button,
  Autocomplete,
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

  const [inputValue, setInputValue] = useState('');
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
    console.log(
      users.map((userInfo: User) => {
        return {
          ...userInfo,
          label: `${userInfo.firstName} ${userInfo.lastName}`,
        };
      })
    );
    setUsersList(() => {
      return users
        ? users.map((userInfo: User) => {
            return {
              ...userInfo,
              label: `${userInfo.firstName} ${userInfo.lastName}`,
            };
          })
        : [];
    });
  }, [users]);

  const onCancel = () => {
    setSelectedUser(null);
    handleClose();
  };

  const onSave = () => {
    const user = users.find((user) => user.userId === selectedUser?.userId);
    if (user) {
      onUserChange(user);
    }
  };

  return (
    <Dialog open={openDialog} onClose={onCancel} TransitionComponent={Transition}>
      <Grid sx={{ width: isMobile ? '90vw' : '500px' }}>
        <DialogTitle>Select a User</DialogTitle>
        <DialogContent>
          {/* <TextField
            onChange={onSelect}
            value={selectedUser}
            select
            fullWidth
            label="Select a user"
            sx={{ mt: 2 }}
          >
            {users.map((user: User) => (
              <MenuItem key={user.userId} value={user.userId}>
                {user.firstName} {user.lastName} - {user.school}
              </MenuItem>
            ))}
          </TextField> */}
          <Autocomplete
            value={userSelected}
            onChange={(event: any, newValue: User | null) => {
              setSelectedUser(newValue);
            }}
            inputValue={inputValue}
            onInputChange={(event, newInputValue) => {
              setInputValue(newInputValue);
            }}
            disablePortal
            options={usersList}
            sx={{ width: 300, zIndex: 1300 }}
            renderInput={(params) => <TextField {...params} label="Select a user" />}
          />
          <Grid container justifyContent="center" sx={{ mt: 2 }}>
            <Button onClick={onCancel} sx={{ mr: 4 }} variant="contained">
              Cancel
            </Button>
            <Button onClick={onSave} variant="contained">
              Save
            </Button>
          </Grid>
        </DialogContent>
      </Grid>
    </Dialog>
  );
};
