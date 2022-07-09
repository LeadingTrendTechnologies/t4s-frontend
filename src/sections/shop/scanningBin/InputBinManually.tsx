import { yupResolver } from '@hookform/resolvers/yup';
import { LoadingButton } from '@mui/lab';
import { Grid, Stack, Typography } from '@mui/material';
import { m } from 'framer-motion';
import React, { FC, useContext } from 'react';
import { useForm } from 'react-hook-form';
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

const BinSchema = Yup.object().shape({
  bin: Yup.string().trim().required('Rack ID is required'),
});

export const InputBinManually: FC<InputBinManuallyProps> = (props) => {
  const { setData } = props;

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
    setData(data.bin);
  };

  const onCancel = () => {
    toggleScanner(false);
    reset();
  };

  return (
    <FormProvider methods={methods} onSubmit={handleSubmit(onSubmit)}>
      <Typography align="center" variant="h4" sx={{ pt: 5, pb: 3 }}>
        Unable to load scanner, please input the rack ID manually
      </Typography>
      <Stack component={MotionViewport} spacing={5} sx={{ width: '100%' }}>
        <m.div variants={varFade().inUp}>
          <RHFTextField
            fullWidth
            name="bin"
            label="Rack ID"
            inputProps={{ style: { textTransform: 'uppercase' } }}
          />
        </m.div>
        <Stack direction="row" justifyContent="center" component={MotionViewport}>
          <m.div variants={varFade().inUp}>
            <LoadingButton
              size="large"
              type="button"
              variant="contained"
              onClick={onCancel}
              sx={{ mr: 5 }}
            >
              Cancel
            </LoadingButton>
            <LoadingButton size="large" type="submit" variant="contained" loading={isSubmitting}>
              Get Items
            </LoadingButton>
          </m.div>
        </Stack>
      </Stack>
    </FormProvider>
  );
};
