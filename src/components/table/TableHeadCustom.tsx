// @mui
import { Theme } from '@mui/material/styles';
import { Box, SxProps, TableRow, TableCell, TableHead, TableSortLabel } from '@mui/material';

// ----------------------------------------------------------------------

const visuallyHidden = {
  border: 0,
  margin: -1,
  padding: 0,
  width: '1px',
  height: '1px',
  overflow: 'hidden',
  position: 'absolute',
  whiteSpace: 'nowrap',
  clip: 'rect(0 0 0 0)',
} as const;

// ----------------------------------------------------------------------

type Props = {
  order?: 'asc' | 'desc';
  orderBy?: string;
  headLabel: any[];
  rowCount?: number;
  numSelected?: number;
  onSort?: (id: string) => void;
  onSelectAllRows?: (checked: boolean) => void;
  sx?: SxProps<Theme>;
};

export default function TableHeadCustom({ order, orderBy, headLabel, onSort, sx }: Props) {
  return (
    <TableHead sx={sx}>
      <TableRow>
        {headLabel.map((headCell, index) => (
          <TableCell
            key={headCell.key ?? index}
            align={'left'}
            sortDirection={orderBy === headCell.key ? order : false}
            sx={{ width: '10px' }}
          >
            {onSort && headCell.key && !headCell.disableSort ? (
              <TableSortLabel
                hideSortIcon
                active={orderBy === headCell.key}
                direction={orderBy === headCell.key ? order : 'asc'}
                onClick={() => onSort(headCell.key)}
              >
                {headCell.name}

                {orderBy === headCell.key ? (
                  <Box sx={{ ...visuallyHidden }}>
                    {order === 'desc' ? 'sorted descending' : 'sorted ascending'}
                  </Box>
                ) : null}
              </TableSortLabel>
            ) : (
              headCell.name
            )}
          </TableCell>
        ))}
        <TableCell align={'left'} sx={{ width: '10px' }} />
      </TableRow>
    </TableHead>
  );
}
