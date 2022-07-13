import { LoadingButton } from '@mui/lab';
import { Grid, MenuItem, Stack, styled } from '@mui/material';
import { m } from 'framer-motion';
import { useSnackbar } from 'notistack';
import React, { useState, useEffect, useContext } from 'react';
import { getSchools } from 'src/api/schools';
import { varFade } from 'src/components/animate';
import { FormProvider, RHFTextField } from 'src/components/hook-form';
import { ShoppingContext } from 'src/contexts/ShoppingContext';
import { QueryKey, useGetData } from 'src/hooks/useQueryHook';
import { useUserInfoInput } from 'src/hooks/useUserInfoInput';
import { grades } from 'src/models/userFormModels';

const ContainerGrid = styled(Grid)(({ theme }) => ({
  width: '100%',
}));

export const ShopperInfoForm = () => {
  const { setShopper } = useContext(ShoppingContext);

  const { methods } = useUserInfoInput();
  const { data } = useGetData(QueryKey.schools, getSchools);
  const { enqueueSnackbar } = useSnackbar();

  const [schools, setSchools] = useState([]);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (data) {
      setSchools(data);
    }
  }, [data]);

  const onSave = () => {
    setIsSaving(true);
    const { classLoad: classLoadNumber, ...values } = methods.getValues();

    setShopper({
      ...values,
      classLoad: classLoadNumber === '' ? 0 : +classLoadNumber,
    });
    enqueueSnackbar(`Welcome ${values.firstName}!`);
    setIsSaving(false);
  };

  return (
    <ContainerGrid>
      <FormProvider methods={methods} onSubmit={methods.handleSubmit(onSave)}>
        <Stack spacing={3}>
          <m.div variants={varFade().inUp}>
            <RHFTextField fullWidth name="firstName" label="First Name" />
          </m.div>
          <m.div variants={varFade().inUp}>
            <RHFTextField fullWidth name="lastName" label="Last Name" />
          </m.div>
          <m.div variants={varFade().inUp}>
            <RHFTextField fullWidth name="email" label="Email" />
          </m.div>
          <m.div variants={varFade().inUp}>
            <RHFTextField select name="school" fullWidth label="School">
              {schools.map((school: string) => (
                <MenuItem key={school} value={school}>
                  {school}
                </MenuItem>
              ))}
            </RHFTextField>
          </m.div>
          <m.div variants={varFade().inUp}>
            <RHFTextField select name="grade" fullWidth label="Grade">
              {grades.map((grade: string) => (
                <MenuItem key={grade} value={grade}>
                  {grade}
                </MenuItem>
              ))}
              <MenuItem value="Other">Other</MenuItem>
            </RHFTextField>
          </m.div>
          <m.div variants={varFade().inUp}>
            <RHFTextField
              inputProps={{ inputMode: 'numeric' }}
              fullWidth
              type="number"
              name="classLoad"
              label="Class Load"
            />
          </m.div>
          <m.div variants={varFade().inUp}>
            <LoadingButton
              fullWidth
              size="large"
              type="submit"
              variant="contained"
              loading={isSaving}
            >
              Start Shopping
            </LoadingButton>
          </m.div>
        </Stack>
      </FormProvider>
    </ContainerGrid>
  );
};
