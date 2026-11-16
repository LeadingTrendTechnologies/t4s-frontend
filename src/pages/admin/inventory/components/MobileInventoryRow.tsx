import { Grid, TableRow, Typography } from '@mui/material';
import { FC } from 'react';
import { Item } from 'src/@types/item';
import { ModifyType, Row } from 'src/@types/table';
import appIcons from 'src/appIcons';
import Iconify from 'src/components/Iconify';

interface MobileInventoryRowProps {
  row: Item;
  onModify?: (modifyType: ModifyType, row: any) => void;
  isEditable: boolean;
  isAdmin: boolean;
}

export const MobileInventoryRow: FC<MobileInventoryRowProps> = ({
  row,
  onModify,
  isEditable,
  isAdmin,
}) => (
    <TableRow
      sx={{
        borderBottom: 'thin solid rgba(0, 0, 0, 0.12)',
      }}
      onClick={() => isAdmin && onModify?.(ModifyType.Edit, row)}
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
          <Typography variant="caption">Limit: {row.limit}</Typography>
          <Typography component="p" variant="h6" sx={{ mr: 2 }}>
            {row.name}
          </Typography>
          <Typography component="p" variant="subtitle1">
            In Stock: {row.amount}
          </Typography>
          <Typography component="p" variant="subtitle1">
            Location(s): {row.locationKeys?.join(', ')}
          </Typography>
          {row.description ? (
            <Typography component="p" variant="subtitle2">
              {row.description}
            </Typography>
          ) : null}
        </Grid>
        {isEditable && (
          <Grid>
            <Iconify icon={appIcons.arrow.full.right} width={20} height={20} />
          </Grid>
        )}
      </Grid>
    </TableRow>
  );
