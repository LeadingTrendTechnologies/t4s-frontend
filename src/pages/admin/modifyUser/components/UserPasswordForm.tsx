import * as Yup from 'yup';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { LoadingButton } from '@mui/lab';
import { Box, Card, Stack, Typography } from '@mui/material';
import { useSnackbar } from 'notistack';
import { FormProvider, RHFTextField } from 'src/components/hook-form';
import PasswordRequirements from 'src/components/PasswordRequirements';
import { AccountListItem, setAccountPassword } from 'src/api/account';
import { getApiErrorMessage, isConnectionError } from 'src/utils/axios';
import { passwordPolicySchema } from 'src/utils/password';

type FormValues = {
  password: string;
  confirmPassword: string;
};

const PasswordSchema = Yup.object().shape({
  password: passwordPolicySchema('New password is required'),
  confirmPassword: Yup.string()
    .required('Confirm the new password')
    .oneOf([Yup.ref('password')], 'Passwords must match'),
});

type Props = {
  account: AccountListItem;
};

export default function UserPasswordForm({ account }: Props) {
  const { enqueueSnackbar } = useSnackbar();
  const methods = useForm<FormValues>({
    resolver: yupResolver(PasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });

  const {
    reset,
    handleSubmit,
    formState: { isSubmitting, isDirty },
  } = methods;

  const onSubmit = async (data: FormValues) => {
    try {
      await setAccountPassword(account.cognitoUsername || account.username, data.password);
      enqueueSnackbar('Password updated');
      reset();
    } catch (error) {
      if (!isConnectionError(error)) {
        enqueueSnackbar(getApiErrorMessage(error, 'Error when trying to update the password. Please try again.'), {
          variant: 'error',
        });
      }
    }
  };

  return (
    <FormProvider methods={methods} onSubmit={handleSubmit(onSubmit)}>
      <Card sx={{ p: 3, mt: 3 }}>
        <Typography variant="h6" sx={{ mb: 3 }}>
          Password
        </Typography>
        <Box
          sx={{
            display: 'grid',
            rowGap: 3,
          }}
        >
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <RHFTextField name="password" label="New password*" type="password" />
            <RHFTextField name="confirmPassword" label="Confirm new password*" type="password" />
          </Stack>
          <PasswordRequirements name="password" />
        </Box>
        <Stack
          sx={{
            alignItems: "flex-end",
            mt: 3
          }}>
          <LoadingButton disabled={!isDirty} type="submit" variant="contained" loading={isSubmitting}>
            Update password
          </LoadingButton>
        </Stack>
      </Card>
    </FormProvider>
  );
}
