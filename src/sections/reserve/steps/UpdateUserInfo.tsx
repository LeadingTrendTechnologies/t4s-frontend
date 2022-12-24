import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { m } from 'framer-motion';
import React, { FC, useEffect, useState } from 'react';
import { varFade } from 'src/components/animate';
import { grades } from 'src/models/userFormModels';
import { Shopper } from '../../../@types/shopping';
import { QueryKey, useGetData } from '../../../hooks/useQueryHook';
import { getSchools } from '../../../api/schools';
import { FormProvider, RHFTextField } from '../../../components/hook-form';
import { useUserInfoInput } from '../../../hooks/useUserInfoInput';
import { LoadingButton } from '@mui/lab';
import { updateUser } from '../../../api/user';
import { UserRequestBody } from '../../../@types/user';

interface UpdateUserInfoProps {
  open: boolean;
  user?: Shopper;
  toggleOpen: () => void;
}
export const UpdateUserInfo: FC<UpdateUserInfoProps> = (props) => {
  const { open, user, toggleOpen } = props;
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.only('xs'));

  const { methods } = useUserInfoInput();

  const { reset, handleSubmit } = methods;

  const { data } = useGetData(QueryKey.schools, getSchools);
  const [schools, setSchools] = useState([]);

  const onSubmit = (data: any) => {
    updateUser(data.userId, data as UserRequestBody);
    toggleOpen();
  };

  useEffect(() => {
    if (user) {
      const { classLoad, ...restUser } = user;
      reset({ ...restUser, classLoad: classLoad.toString() });
    }
  }, [user, methods, reset]);

  useEffect(() => {
    if (data) {
      setSchools(data);
    }
  }, [data]);

  return (
    <Dialog open={open}>
      <FormProvider methods={methods} onSubmit={handleSubmit(onSubmit)}>
        <DialogTitle>Keep Us Updated!</DialogTitle>
        <DialogContent>
          <Typography variant="subtitle2">
            We want to make sure we have your latest info!
          </Typography>
          <Stack sx={{ mt: 3 }} spacing={3}>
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
                {schools.map((grade: string) => (
                  <MenuItem key={grade} value={grade}>
                    {grade}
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
                inputProps={{ inputMode: 'numeric' }}
                fullWidth
                type="number"
                name="classLoad"
                label="Class Load"
                helperText="This helps us know how many students we are helping!"
              />
            </m.div>
          </Stack>
          <Typography sx={{ mt: 2 }} variant="subtitle2">
            This is the current info we have for you, once everything looks correct you can continue
            on with making your reservation!
          </Typography>
        </DialogContent>
        <DialogActions sx={{ justifyContent: isMobile ? 'center' : 'flex-end' }}>
          <Stack direction="row" spacing={3}>
            <Button onClick={toggleOpen} variant="contained">
              Update Later
            </Button>
            <LoadingButton type="submit" variant="contained">
              Looks Good!
            </LoadingButton>
          </Stack>
        </DialogActions>
      </FormProvider>
    </Dialog>
  );
};
