import { Grid, TableRow, Typography } from '@mui/material';
import { FC } from 'react';
import { Shopper } from 'src/@types/shopping';
import { ModifyType } from 'src/@types/table';
import appIcons from 'src/appIcons';
import Iconify from 'src/components/Iconify';

interface ShopperMobileRowProps {
  shopper: Shopper;
  onModify?: (modifyType: ModifyType, row: any) => void;
}

export const ShopperMobileRow: FC<ShopperMobileRowProps> = ({ shopper, onModify }) => (
  <TableRow
    sx={{
      borderBottom: 'thin solid rgba(0, 0, 0, 0.12)',
    }}
    onClick={() => onModify?.(ModifyType.Edit, shopper)}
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
        <Typography variant="caption">Teacher Id: {shopper.shopperId}</Typography>
        <Typography variant="h6" sx={{ mr: 2 }}>
          {shopper.firstName} {shopper.lastName}
        </Typography>
        <Typography variant="subtitle1">{shopper.email}</Typography>
        <Typography variant="subtitle1">{shopper.school}</Typography>
        <Typography variant="subtitle2">Grade: {shopper.grade}</Typography>
      </Grid>
      <Grid>
        <Iconify icon={appIcons.arrow.full.right} width={20} height={20} />
      </Grid>
    </Grid>
  </TableRow>
);
