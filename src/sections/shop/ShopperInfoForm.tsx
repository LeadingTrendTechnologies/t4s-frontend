import { LoadingButton } from '@mui/lab';
import { Grid, MenuItem, Stack, styled } from '@mui/material';
import { m } from 'framer-motion';
import { useSnackbar } from 'notistack';
import React, { useState, useEffect } from 'react';
import { getSchools } from 'src/api/schools';
import { varFade } from 'src/components/animate';
import { FormProvider, RHFTextField } from 'src/components/hook-form';
import useLocalStorage from 'src/hooks/useLocalStorage';
import { QueryKey, useGetData } from 'src/hooks/useQueryHook';
import { useUserInfoInput } from 'src/hooks/useUserInfoInput';
import { grades } from 'src/models/userFormModels';

interface ShopperInfoFormProps {
  setShowInput: React.Dispatch<React.SetStateAction<boolean>>;
}

const ContainerGrid = styled(Grid)(({ theme }) => ({
  width: '100%',
}));

export const ShopperInfoForm: React.FC<ShopperInfoFormProps> = (props) => {
  const { methods } = useUserInfoInput();
  const [userDetails, setUserDetails] = useLocalStorage('userDetails');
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
    let values = methods.getValues();
    if (values.classLoad) {
      values.classLoad = +values.classLoad;
    }
    setUserDetails(values);
    enqueueSnackbar(`Welcome ${values.firstName}!`);
    props.setShowInput(false);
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
              {schools.map((school: string) => {
                return (
                  <MenuItem key={school} value={school}>
                    {school}
                  </MenuItem>
                );
              })}
            </RHFTextField>
          </m.div>
          <m.div variants={varFade().inUp}>
            <RHFTextField select name="grade" fullWidth label="Grade">
              {grades.map((grade: string) => {
                return (
                  <MenuItem key={grade} value={grade}>
                    {grade}
                  </MenuItem>
                );
              })}
              <MenuItem value="Other">Other</MenuItem>
            </RHFTextField>
          </m.div>
          <m.div variants={varFade().inUp}>
            <RHFTextField
              inputProps={{ inputMode: 'numeric' }}
              type="number"
              fullWidth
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
              Submit Now
            </LoadingButton>
          </m.div>
        </Stack>
      </FormProvider>
    </ContainerGrid>
  );
};
