import { Grid, Divider, Typography, Stack } from '@mui/material';
import React, { FC } from 'react';
import { BinItem } from 'src/@types/item';

interface DisplayItemProps {
  item: BinItem;
  editItems: boolean;
}

export const DisplayItem: FC<DisplayItemProps> = (props) => {
  const { item, editItems } = props;
  return (
    <Stack key={item._id} sx={{ width: '100%' }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="body2" sx={{ width: '50%' }}>
          {item.name}
        </Typography>
        {editItems ? <Grid>test</Grid> : <Typography variant="body2">{item.takeAmount}</Typography>}
      </Stack>
      <Divider sx={{ my: 2, borderStyle: 'dashed' }} flexItem orientation="horizontal" />
    </Stack>
  );
};
