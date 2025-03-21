import * as Yup from 'yup';
import { m } from 'framer-motion';
// @mui
import { Typography, Stack, MenuItem, Alert, Snackbar } from '@mui/material';
// components
import { MotionViewport, varFade } from '../../components/animate';
import { yupResolver } from '@hookform/resolvers/yup';
import useIsMountedRef from 'src/hooks/useIsMountedRef';
import { FormProvider, RHFTextField } from '../../components/hook-form';
import { useForm } from 'react-hook-form';
import { LoadingButton } from '@mui/lab';
import axios from '../../utils/axios';
import React, { FC, ReactNode, useEffect, useState } from 'react';
import { QueryKey, useGetData } from 'src/hooks/useQueryHook';
import { getSchools } from 'src/api/schools';
import { formatPhoneNumber } from 'src/utils/formatString';
import { useTranslation } from 'react-i18next';

// ----------------------------------------------------------------------
type ContactValuesProps = {
  name: string;
  email: string;
  school: string;
  phone: string;
  message: string;
  afterSubmit?: string;
};

const defaultValues = {
  name: '',
  email: '',
  school: '',
  phone: '',
  message: '',
};

interface ContactFormProps {
  title: string | ReactNode;
}

export const ContactForm: FC<ContactFormProps> = (props) => {
  const isMountedRef = useIsMountedRef();
  const { t } = useTranslation(['common', 'contact']);

  const [open, setOpen] = useState(false);
  const [schools, setSchools] = useState([]);

  const ContactSchema = Yup.object().shape({
    name: Yup.string().trim().required(t('contact:validation.name')),
    email: Yup.string()
      .trim()
      .email(t('contact:validation.emailStructure'))
      .required(t('contact:validation.email')),
    school: Yup.string().required(t('contact:validation.school')),
    phone: Yup.string(),
    message: Yup.string().trim().required(t('contact:validation.message')),
  });

  const methods = useForm<ContactValuesProps>({
    resolver: yupResolver(ContactSchema),
    defaultValues,
  });

  const {
    reset,
    setError,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
  } = methods;

  const onSubmit = async (data: ContactValuesProps) => {
    await axios
      .post('/contact', data)
      .then(() => {
        reset();
        setOpen(true);
      })
      .catch((error) => {
        if (isMountedRef.current) {
          setError('afterSubmit', { ...error, message: error.message });
        }
      });
  };

  const onPhoneChange = (e: any) => {
    setValue('phone', formatPhoneNumber(e.target.value));
  };

  const handleClose = (event: React.SyntheticEvent | Event, reason?: string) => {
    if (reason === 'clickaway') {
      return;
    }

    setOpen(false);
  };

  const { data } = useGetData(QueryKey.schools, getSchools);

  useEffect(() => {
    if (data) {
      setSchools(data);
    }
  }, [data]);

  return (
    <FormProvider methods={methods} onSubmit={handleSubmit(onSubmit)}>
      <Stack component={MotionViewport} spacing={5}>
        <m.div variants={varFade().inUp}>
          {typeof props.title === 'string' ? (
            <Typography variant="h3">{props.title}</Typography>
          ) : (
            props.title
          )}
        </m.div>

        <Stack spacing={3}>
          {!!errors.afterSubmit && <Alert severity="error">{errors.afterSubmit.message}</Alert>}

          <m.div variants={varFade().inUp}>
            <RHFTextField fullWidth name="name" label={t('common:user.name')} />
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
              <MenuItem value="Other">{t('common:other')}</MenuItem>
            </RHFTextField>
          </m.div>

          <m.div variants={varFade().inUp}>
            <RHFTextField
              fullWidth
              name="phone"
              label={t('common:user.phone')}
              onChange={onPhoneChange}
            />
          </m.div>

          <m.div variants={varFade().inUp}>
            <RHFTextField
              fullWidth
              name="message"
              label={t('contact:enterMessage')}
              multiline
              rows={4}
            />
          </m.div>
        </Stack>

        <m.div variants={varFade().inUp}>
          <LoadingButton size="large" type="submit" variant="contained" loading={isSubmitting}>
            {t('contact:submitNow')}
          </LoadingButton>
        </m.div>
      </Stack>
      <Snackbar
        open={open}
        autoHideDuration={5000}
        onClose={handleClose}
        message={t('contact:snackbarSuccess')}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      />
    </FormProvider>
  );
};
