import * as Yup from 'yup';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { LoadingButton } from '@mui/lab';
import { Card, CardContent, Grid, Stack, Typography } from '@mui/material';
import { useSnackbar } from 'notistack';
import { updatePassword } from 'src/api/account';
import PasswordRequirements from 'src/components/PasswordRequirements';
import { FormProvider, RHFPasswordField } from 'src/components/hook-form';
import { getApiErrorMessage, isConnectionError } from 'src/utils/axios';
import { passwordPolicySchema } from 'src/utils/password';

type FormValues = {
  oldPassword: string;
  newPassword: string;
  confirmNewPassword: string;
};

const ChangePasswordSchema = Yup.object().shape({
  oldPassword: Yup.string().required('Current password is required'),
  newPassword: passwordPolicySchema('New password is required').test(
    'different',
    'New password must be different from the current password',
    function different(value) {
      return value !== this.parent.oldPassword;
    }
  ),
  confirmNewPassword: Yup.string()
    .required('Confirm your new password')
    .oneOf([Yup.ref('newPassword')], 'Passwords must match'),
});

const defaultValues: FormValues = {
  oldPassword: '',
  newPassword: '',
  confirmNewPassword: '',
};

export const ChangePassword = () => {
  const { enqueueSnackbar } = useSnackbar();

  const methods = useForm<FormValues>({
    resolver: yupResolver(ChangePasswordSchema),
    defaultValues,
  });

  const {
    reset,
    handleSubmit,
    formState: { isSubmitting },
  } = methods;

  const onSubmit = async (data: FormValues) => {
    try {
      await updatePassword({
        oldPassword: data.oldPassword,
        newPassword: data.newPassword,
      });
      enqueueSnackbar('Password updated');
      reset();
    } catch (error: unknown) {
      if (!isConnectionError(error)) {
        enqueueSnackbar(
          getApiErrorMessage(error, 'Error when updating password. Please try again.'),
          {
            variant: 'error',
          }
        );
      }
    }
  };

  return (
    <Card>
      <CardContent>
        <Grid sx={{ pb: 3 }}>
          <Typography variant="h4">Change Password</Typography>
          <Typography variant="body1">
            Update the password for the account you are signed in with.
          </Typography>
        </Grid>
        <FormProvider methods={methods} onSubmit={handleSubmit(onSubmit)}>
          <Stack spacing={3} sx={{ maxWidth: 480 }}>
            <RHFPasswordField
              name="oldPassword"
              label="Current password"
              autoComplete="current-password"
            />
            <RHFPasswordField name="newPassword" label="New password" />
            <RHFPasswordField name="confirmNewPassword" label="Confirm new password" />
            <PasswordRequirements name="newPassword" confirmName="confirmNewPassword" />
            <LoadingButton
              type="submit"
              variant="contained"
              loading={isSubmitting}
              sx={{ alignSelf: 'flex-start' }}
            >
              Save
            </LoadingButton>
          </Stack>
        </FormProvider>
      </CardContent>
    </Card>
  );
};
