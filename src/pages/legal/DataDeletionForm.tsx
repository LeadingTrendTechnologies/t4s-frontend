import * as Yup from 'yup';
import { Alert, Snackbar, Stack } from '@mui/material';
import { LoadingButton } from '@mui/lab';
import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';
import { SyntheticEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FormProvider, RHFTextField } from 'src/components/hook-form';
import useIsMountedRef from 'src/hooks/useIsMountedRef';
import { sendContactEmail } from 'src/api/email';
import { getApiErrorMessage } from 'src/utils/axios';

type DeletionValues = {
  name: string;
  email: string;
  details: string;
  afterSubmit?: string;
};

const defaultValues = {
  name: '',
  email: '',
  details: '',
};

export default function DataDeletionForm() {
  const isMountedRef = useIsMountedRef();
  const { t } = useTranslation(['common', 'dataDeletion']);
  const [open, setOpen] = useState(false);

  const schema = Yup.object().shape({
    name: Yup.string().trim().required(t('dataDeletion:validation.name')),
    email: Yup.string()
      .trim()
      .email(t('dataDeletion:validation.emailStructure'))
      .required(t('dataDeletion:validation.email')),
    details: Yup.string().trim().required(t('dataDeletion:validation.details')),
  });

  const methods = useForm<DeletionValues>({
    resolver: yupResolver(schema) as any,
    defaultValues,
  });

  const {
    reset,
    setError,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = methods;

  const onSubmit = async (data: DeletionValues) => {
    await sendContactEmail({
      name: data.name,
      email: data.email,
      school: 'Other',
      phone: '',
      message: `Data deletion request\n\n${data.details}`,
    })
      .then(() => {
        reset();
        setOpen(true);
      })
      .catch((error) => {
        if (isMountedRef.current) {
          setError('afterSubmit', { message: getApiErrorMessage(error) });
        }
      });
  };

  const handleClose = (_event: SyntheticEvent | Event, reason?: string) => {
    if (reason === 'clickaway') {
      return;
    }
    setOpen(false);
  };

  return (
    <FormProvider methods={methods} onSubmit={handleSubmit(onSubmit)}>
      <Stack spacing={3}>
        {!!errors.afterSubmit && <Alert severity="error">{errors.afterSubmit.message}</Alert>}
        <RHFTextField name="name" label={t('common:user.name')} />
        <RHFTextField name="email" label={t('common:user.email')} />
        <RHFTextField
          name="details"
          label={t('dataDeletion:whatToDelete')}
          multiline
          rows={4}
        />
        <LoadingButton size="large" type="submit" variant="contained" loading={isSubmitting}>
          {t('dataDeletion:submit')}
        </LoadingButton>
      </Stack>
      <Snackbar
        open={open}
        autoHideDuration={5000}
        onClose={handleClose}
        message={t('dataDeletion:success')}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      />
    </FormProvider>
  );
}
