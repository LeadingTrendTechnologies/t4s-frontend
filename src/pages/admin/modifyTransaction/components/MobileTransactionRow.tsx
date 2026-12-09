import { Grid, TableRow, Typography } from '@mui/material';
import { FC } from 'react';
import { formatTime } from 'src/utils/formatTime';
import { ModifyType, Row } from 'src/@types/table';
import appIcons from 'src/appIcons';
import Iconify from 'src/components/Iconify';

interface MobileTransactionRowProps {
  row: Row;
  onModify?: (modifyType: ModifyType, row: any) => void;
}

const MobileTransactionRow: FC<MobileTransactionRowProps> = ({ row, onModify }) => (
    <TableRow
      sx={{
        borderBottom: 'thin solid rgba(0, 0, 0, 0.12)',
      }}
      onClick={() => onModify?.(ModifyType.Edit, row)}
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
          <Typography variant="caption">{formatTime(row.createdAt)}</Typography>
          <Typography variant="h6" sx={{ mr: 2 }}>
            {row.fullName}
          </Typography>
          <Typography variant="subtitle1" style={{ marginBottom: '-4px' }}>
            {row.school}
          </Typography>
          <Typography variant="caption">{row.email}</Typography>
        </Grid>
        <Grid>
          <Iconify icon={appIcons.arrow.full.right} width={20} height={20} />
        </Grid>
      </Grid>
    </TableRow>
  );

export default MobileTransactionRow;
