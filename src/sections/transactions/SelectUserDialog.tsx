import {
  Slide,
  Dialog,
  DialogTitle,
  DialogContent,
  TextField,
  MenuItem,
  Grid,
  Button,
} from '@mui/material';
import React, { FC, useState } from 'react';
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

interface SelectUserDialogProps {
  openDialog: boolean;
  handleClose: () => void;
  users: User[];
  onUserChange: (user: User) => void;
  selectedUser: string;
  setSelectedUser: React.Dispatch<React.SetStateAction<string>>;
}

export const SelectUserDialog: FC<SelectUserDialogProps> = (props) => {
  const { openDialog, handleClose, users, onUserChange, selectedUser, setSelectedUser } = props;
  const isMobile = useResponsive('down', 'sm');

  const onSelect = (e: any) => {
    setSelectedUser(e.target.value);
  };

  const onCancel = () => {
    setSelectedUser('');
    handleClose();
  };

  const onSave = () => {
    const user = users.find((user) => user.userId === selectedUser);
    if (user) {
      onUserChange(user);
    }
  };

  return (
    <Dialog open={openDialog} onClose={onCancel} TransitionComponent={Transition}>
      <Grid sx={{ width: isMobile ? '90vw' : '500px' }}>
        <DialogTitle>Select a User</DialogTitle>
        <DialogContent>
          <TextField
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
          </TextField>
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
