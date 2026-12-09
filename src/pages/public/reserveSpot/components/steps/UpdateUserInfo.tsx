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
import { Shopper } from '../../../../../@types/shopping';
import { QueryKey, useGetData } from '../../../../../hooks/useQueryHook';
import { getSchoolsNames } from '../../../../../api/schools';
import { FormProvider, RHFTextField } from '../../../../../components/hook-form';
import { useUserInfoInput } from '../../../../../hooks/useUserInfoInput';
import { LoadingButton } from '@mui/lab';
import { updateUser } from '../../../../../api/shopper';
import { ShopperRequestBody } from '../../../../../@types/shopper';
import { useTranslation } from 'react-i18next';

interface UpdateUserInfoProps {
  open: boolean;
  shopper?: Shopper;
  toggleOpen: () => void;
}
export const UpdateUserInfo: FC<UpdateUserInfoProps> = (props) => {
  const { open, shopper, toggleOpen } = props;
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.only('xs'));
  const { t } = useTranslation(['common', 'reservation']);

  const { methods } = useUserInfoInput();

  const { reset, handleSubmit } = methods;

  const { data } = useGetData<string[]>(QueryKey.schools, getSchoolsNames);
  const [schools, setSchools] = useState<string[]>([]);

  const onSubmit = (data: any) => {
    updateUser(data.userId, data as ShopperRequestBody);
    toggleOpen();
  };

  useEffect(() => {
    if (shopper) {
      const { classLoad, ...restShopper } = shopper;
      reset({ ...restShopper, classLoad: classLoad?.toString() ?? '' });
    }
  }, [shopper, methods, reset]);

  useEffect(() => {
    if (data) {
      setSchools(data);
    }
  }, [data]);

  return (
    <Dialog open={open}>
      <FormProvider methods={methods} onSubmit={handleSubmit(onSubmit)}>
        <DialogTitle>{t('reservation:reserveSpot.updateUserInfo.title')}</DialogTitle>
        <DialogContent>
          <Typography variant="subtitle2">
            {t('reservation:reserveSpot.updateUserInfo.subtitle')}
          </Typography>
          <Stack sx={{ mt: 3 }} spacing={3}>
            <Stack direction={isMobile ? 'column' : 'row'} spacing={3}>
              <m.div variants={varFade().inUp} style={{ width: isMobile ? '100%' : '50%' }}>
                <RHFTextField fullWidth name="firstName" label={`${t('common:user.firstName')}*`} />
              </m.div>
              <m.div variants={varFade().inUp} style={{ width: isMobile ? '100%' : '50%' }}>
                <RHFTextField fullWidth name="lastName" label={`${t('common:user.lastName')}*`} />
              </m.div>
            </Stack>
            <m.div variants={varFade().inUp}>
              <RHFTextField fullWidth name="email" label={`${t('common:user.email')}*`} />
            </m.div>
            <m.div variants={varFade().inUp}>
              <RHFTextField select name="school" fullWidth label={`${t('common:school')}*`}>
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
                <MenuItem value="Other">{t('common:other')}</MenuItem>
              </RHFTextField>
            </m.div>
            <m.div variants={varFade().inUp}>
              <RHFTextField
                slotProps={{ htmlInput: { inputMode: 'numeric' } }}
                fullWidth
                type="number"
                name="classLoad"
                label={t('common:classLoad')}
                helperText={t('common:classLoadDescription')}
              />
            </m.div>
          </Stack>
          <Typography sx={{ mt: 2 }} variant="subtitle2">
            {t('reservation:reserveSpot.updateUserInfo.description')}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ justifyContent: isMobile ? 'center' : 'flex-end' }}>
          <Stack direction="row" spacing={3}>
            <Button onClick={toggleOpen} variant="contained">
              {t('reservation:reserveSpot.updateUserInfo.updateLater')}
            </Button>
            <LoadingButton type="submit" variant="contained">
              {t('reservation:reserveSpot.updateUserInfo.looksGood')}
            </LoadingButton>
          </Stack>
        </DialogActions>
      </FormProvider>
    </Dialog>
  );
};
