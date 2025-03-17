import { Grid, TableRow, Typography } from '@mui/material';
import { FC } from 'react';
import { ModifyType } from 'src/@types/table';
import { User } from 'src/@types/user';
import appIcons from 'src/appIcons';
import Iconify from 'src/components/Iconify';

interface UserMobileRowProps {
  user: User;
  onModify?: (modifyType: ModifyType, row: any) => void;
}

export const UserMobileRow: FC<UserMobileRowProps> = ({ user, onModify }) => {
  return (
    <TableRow
      sx={{
        borderBottom: 'thin solid rgba(0, 0, 0, 0.12)',
      }}
      onClick={() => onModify?.(ModifyType.Edit, user)}
    >
      <Grid
        container
        justifyContent="space-between"
        alignItems="center"
        wrap="nowrap"
        sx={{ p: 3 }}
      >
        <Grid>
          <Typography variant="caption">User Id: {user.userId}</Typography>
          <Typography variant="h6" sx={{ mr: 2 }}>
            {user.firstName} {user.lastName}
          </Typography>
          <Typography variant="subtitle1">{user.email}</Typography>
          <Typography variant="subtitle1">{user.school}</Typography>
          <Typography variant="subtitle2">Grade: {user.grade}</Typography>
        </Grid>
        <Grid>
          <Iconify icon={appIcons.arrow.full.right} width={20} height={20} />
        </Grid>
      </Grid>
    </TableRow>
  );
};
