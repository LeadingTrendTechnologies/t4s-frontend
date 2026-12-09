import { Grid, TableRow, Typography } from '@mui/material';
import { FC } from 'react';
import { ModifyType } from 'src/@types/table';
import { School } from 'src/api/schools';
import appIcons from 'src/appIcons';
import Iconify from 'src/components/Iconify';

interface SchoolMobileRowProps {
  school: School;
  onModify?: (modifyType: ModifyType, row: School) => void;
}

const liaison = (value?: string) => value?.trim() || 'N/A';

export const SchoolMobileRow: FC<SchoolMobileRowProps> = ({ school, onModify }) => (
  <TableRow
    sx={{
      borderBottom: 'thin solid rgba(0, 0, 0, 0.12)',
    }}
    onClick={() => onModify?.(ModifyType.Edit, school)}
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
        <Typography variant="h6" sx={{ mr: 2 }}>
          {school.name}
        </Typography>
        <Typography variant="subtitle1">{liaison(school.liaisonEmail)}</Typography>
        <Typography variant="subtitle2">Liaison: {liaison(school.liaisonName)}</Typography>
      </Grid>
      <Grid>
        <Iconify icon={appIcons.arrow.full.right} width={20} height={20} />
      </Grid>
    </Grid>
  </TableRow>
);
