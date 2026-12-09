import { yupResolver } from '@hookform/resolvers/yup';
import { LoadingButton } from '@mui/lab';
import { Stack, Typography } from '@mui/material';
import { m } from 'framer-motion';
import React, { FC, useContext } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { MotionViewport, varFade } from 'src/components/animate';
import { FormProvider, RHFTextField } from 'src/components/hook-form';
import { ShoppingContext } from 'src/contexts/ShoppingContext';
import * as Yup from 'yup';

interface InputBinManuallyProps {
  setData: React.Dispatch<React.SetStateAction<string | null>>;
}

interface BinValuesProps {
  bin: string;
}

const defaultValues = {
  bin: '',
};

export const InputBinManually: FC<InputBinManuallyProps> = (props) => {
  const { setData } = props;

  const { t } = useTranslation(['common', 'shopping']);

  const BinSchema = Yup.object().shape({
    bin: Yup.string().trim().required(t('shopping:scanBin.rackRequired')),
  });

  const { toggleScanner } = useContext(ShoppingContext);

  const methods = useForm<BinValuesProps>({
    resolver: yupResolver(BinSchema),
    defaultValues,
  });

  const {
    reset,
    handleSubmit,
    formState: { isSubmitting },
  } = methods;

  const onSubmit = async (data: BinValuesProps) => {
    setData(data.bin.trim().toUpperCase());
  };

  const onCancel = () => {
    toggleScanner(false);
    reset();
  };

  return (
    <FormProvider methods={methods} onSubmit={handleSubmit(onSubmit)}>
      <Typography align="center" variant="h4" sx={{ pt: 5, pb: 3 }}>
        {t('shopping:scanBin.unableToLoadScanner')}
      </Typography>
      <Stack component={MotionViewport} spacing={5} sx={{ width: '100%' }}>
        <m.div variants={varFade().inUp}>
          <RHFTextField
            fullWidth
            name="bin"
            label={t('shopping:rackId')}
            slotProps={{ htmlInput: { style: { textTransform: 'uppercase' } } }}
          />
        </m.div>
        <Stack direction="row" component={MotionViewport} sx={{
          justifyContent: "center"
        }}>
          <m.div variants={varFade().inUp}>
            <LoadingButton
              size="large"
              type="button"
              variant="contained"
              onClick={onCancel}
              sx={{ mr: 5 }}
            >
              {t('common:cancel')}
            </LoadingButton>
            <LoadingButton size="large" type="submit" variant="contained" loading={isSubmitting}>
              {t('shopping:scanBin.getItems')}
            </LoadingButton>
          </m.div>
        </Stack>
      </Stack>
    </FormProvider>
  );
};
