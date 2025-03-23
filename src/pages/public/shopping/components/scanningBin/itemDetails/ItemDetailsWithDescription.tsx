import { Button, Grid, TextField, Typography } from '@mui/material';
import React, { FC } from 'react';
import { BinItem } from 'src/@types/item';
import Iconify from 'src/components/Iconify';
import appIcons from 'src/appIcons';
import { useTranslation } from 'react-i18next';

interface ItemDetailsWithDescriptionProps {
  item: BinItem;
  decreaseAmount: () => void;
  increaseAmount: () => void;
  amount: string;
  onChange: (event: any) => void;
  error: string;
}

export const ItemDetailsWithDescription: FC<ItemDetailsWithDescriptionProps> = (props) => {
  const { item, decreaseAmount, increaseAmount, amount, onChange, error } = props;

  const { t } = useTranslation(['common']);

  return (
    <>
      <Grid
        container
        justifyContent="space-between"
        flexWrap="nowrap"
        direction="row"
        sx={{ px: 3, pt: 3 }}
      >
        <Grid
          sx={{
            pr: 3,
          }}
        >
          <Typography variant="h6">{item.name}</Typography>
          <Typography variant="subtitle2" sx={{ pt: 1 }}>
            {item.description}
          </Typography>
          <Typography
            sx={{
              mt: 1,
            }}
            variant="subtitle1"
          >
            {t('common:limit')}: {item.limit}
          </Typography>
        </Grid>
      </Grid>

      <Grid display="flex" alignItems="center" justifyContent="flex-end" sx={{ pr: 3 }}>
        <Button sx={{ mr: -1, minWidth: 'auto', color: 'black' }}>
          <Iconify
            onClick={decreaseAmount}
            icon={appIcons.minus}
            height={27}
            width={27}
            sx={{
              mb: error ? 6 : 0,
            }}
          />
        </Button>
        <TextField
          size="small"
          variant="standard"
          sx={{ width: '4rem', mx: 2 }}
          value={amount}
          onChange={onChange}
          placeholder="0"
          inputProps={{
            type: 'number',
            min: 0,
            style: { textAlign: 'center' },
          }}
          error={!!error}
          helperText={error}
        />
        <Button sx={{ ml: -1, minWidth: 'auto', color: 'black' }}>
          <Iconify
            onClick={increaseAmount}
            icon={appIcons.plus}
            height={27}
            width={27}
            sx={{
              mb: error ? 6 : 0,
            }}
          />
        </Button>
      </Grid>
    </>
  );
};
