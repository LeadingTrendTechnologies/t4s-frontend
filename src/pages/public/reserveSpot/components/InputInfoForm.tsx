import { Alert, MenuItem, Stack, Typography, useMediaQuery, useTheme } from '@mui/material';
import { m } from 'framer-motion';
import React, { FC, useEffect, useState } from 'react';
import { getSchoolsNames } from 'src/api/schools';
import { varFade } from 'src/components/animate';
import { FormProvider, RHFTextField } from 'src/components/hook-form';
import { useGetData, QueryKey } from 'src/hooks/useQueryHook';
import { useUserInfoInput } from 'src/hooks/useUserInfoInput';
import { grades } from 'src/models/userFormModels';
import { useWatch } from 'react-hook-form';
import { Shopper } from 'src/@types/shopping';

interface InputInfoFormProps {
  setGotInfoSuccessfully: React.Dispatch<React.SetStateAction<boolean>>;
  setMessage: React.Dispatch<React.SetStateAction<string>>;
  message: string;
  setUser: React.Dispatch<React.SetStateAction<Shopper | null>>;
}

export const InputInfoForm: FC<InputInfoFormProps> = ({
  setGotInfoSuccessfully,
  setMessage,
  message,
  setUser,
}) => {
  const { methods } = useUserInfoInput();
  const { data } = useGetData<string[]>(QueryKey.schools, getSchoolsNames);

  const watcher = useWatch({ control: methods.control });

  const [schools, setSchools] = useState<string[]>([]);

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.only('xs'));

  useEffect(() => {
    if (data) {
      setSchools(data);
    }
  }, [data]);

  useEffect(() => {
    const data = watcher;
    if (
      data.classLoad &&
      data.email &&
      data.firstName &&
      data.grade &&
      data.lastName &&
      data.school
    ) {
      setGotInfoSuccessfully(true);
      const { classLoad, _id, shopperId: _shopperId, ...restData } = data;
      setUser({
        ...restData,
        classLoad: +classLoad,
        _id: '',
        shopperId: '',
      } as Shopper);
      setMessage(`Welcome ${watcher.firstName}!`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [watcher]);

  return (
    <FormProvider style={{ width: '100%' }} methods={methods}>
      <Typography sx={{ mb: 2 }}>Let us know about your self below.</Typography>

      <Stack spacing={3}>
        <Stack direction={isMobile ? 'column' : 'row'} spacing={3}>
          <m.div variants={varFade().inUp} style={{ width: isMobile ? '100%' : '50%' }}>
            <RHFTextField fullWidth name="firstName" label="First Name*" />
          </m.div>
          <m.div variants={varFade().inUp} style={{ width: isMobile ? '100%' : '50%' }}>
            <RHFTextField fullWidth name="lastName" label="Last Name*" />
          </m.div>
        </Stack>
        <m.div variants={varFade().inUp}>
          <RHFTextField fullWidth name="email" label="Email*" />
        </m.div>
        <m.div variants={varFade().inUp}>
          <RHFTextField select name="school" fullWidth label="School*">
            {schools.map((school: string) => (
              <MenuItem key={school} value={school}>
                {school}
              </MenuItem>
            ))}
          </RHFTextField>
        </m.div>
        <m.div variants={varFade().inUp}>
          <RHFTextField select name="grade" fullWidth label="Grade*">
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
            slotProps={{ htmlInput: { inputMode: 'numeric' } }}
            fullWidth
            type="number"
            name="classLoad"
            label="Class Load"
            helperText='This helps us know how many students we are helping!'
          />
        </m.div>
      </Stack>
      {message && (
        <Alert sx={{ mt: 2 }} severity="success">
          {message}
        </Alert>
      )}
    </FormProvider>
  );
};
