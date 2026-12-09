import { LoadingButton } from '@mui/lab';
import { Grid, MenuItem, Stack, styled } from '@mui/material';
import { m } from 'framer-motion';
import { useSnackbar } from 'notistack';
import { useState, useEffect, useContext } from 'react';
import { useTranslation } from 'react-i18next';
import { getSchoolsNames } from 'src/api/schools';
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
  const { t } = useTranslation(['common', 'shopping']);

  const { setShopper } = useContext(ShoppingContext);

  const { methods } = useUserInfoInput();
  const { data } = useGetData<string[]>(QueryKey.schools, getSchoolsNames);
  const { enqueueSnackbar } = useSnackbar();

  const [schools, setSchools] = useState<string[]>([]);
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
    enqueueSnackbar(`${t('common:welcomeUser', { user: values.firstName })}!`);
    setIsSaving(false);
  };

  return (
    <ContainerGrid>
      <FormProvider methods={methods} onSubmit={methods.handleSubmit(onSave)}>
        <Stack spacing={3}>
          <m.div variants={varFade().inUp}>
            <RHFTextField fullWidth name="firstName" label={t('common:user.firstName')} />
          </m.div>
          <m.div variants={varFade().inUp}>
            <RHFTextField fullWidth name="lastName" label={t('common:user.lastName')} />
          </m.div>
          <m.div variants={varFade().inUp}>
            <RHFTextField fullWidth name="email" label={t('common:user.email')} />
          </m.div>
          <m.div variants={varFade().inUp}>
            <RHFTextField select name="school" fullWidth label={t('common:school')}>
              {schools.map((school: string) => (
                <MenuItem key={school} value={school}>
                  {school}
                </MenuItem>
              ))}
            </RHFTextField>
          </m.div>
          <m.div variants={varFade().inUp}>
            <RHFTextField select name="grade" fullWidth label={t('common:grade')}>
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
              {t('shopping:userInfo.inputInfo.startShopping')}
            </LoadingButton>
          </m.div>
        </Stack>
      </FormProvider>
    </ContainerGrid>
  );
};
