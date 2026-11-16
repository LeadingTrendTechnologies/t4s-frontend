import { Grid, TableRow, Typography } from '@mui/material';
import { FC } from 'react';
import { ModifyType } from 'src/@types/table';
import { AccountListItem } from 'src/api/account';
import appIcons from 'src/appIcons';
import Iconify from 'src/components/Iconify';

interface UserMobileRowProps {
  user: AccountListItem;
  onModify?: (modifyType: ModifyType, row: AccountListItem) => void;
}

export const UserMobileRow: FC<UserMobileRowProps> = ({ user, onModify }) => (
  <TableRow
    sx={{
      borderBottom: 'thin solid rgba(0, 0, 0, 0.12)',
    }}
    onClick={onModify ? () => onModify(ModifyType.Edit, user) : undefined}
  >
    <Grid
      container
      wrap="nowrap"
      sx={{
        justifyContent: "space-between",
        alignItems: "center",
        p: 3
      }}>
      <Grid>
        <Typography variant="caption">Username: {user.username}</Typography>
        <Typography variant="h6" sx={{ mr: 2 }}>
          {user.firstName} {user.lastName}
        </Typography>
        <Typography variant="subtitle1">{user.email}</Typography>
        <Typography variant="subtitle2">Groups: {user.groups.join(', ')}</Typography>
      </Grid>
      {onModify && (
        <Grid>
          <Iconify icon={appIcons.arrow.full.right} width={20} height={20} />
        </Grid>
      )}
    </Grid>
  </TableRow>
);
