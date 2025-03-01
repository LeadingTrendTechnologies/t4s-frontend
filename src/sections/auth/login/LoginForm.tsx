import * as Yup from 'yup';
import { useState } from 'react';
// form
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
// @mui
import { Stack, Alert, IconButton, InputAdornment, Typography, Grid, Link } from '@mui/material';
import { LoadingButton } from '@mui/lab';
// hooks
import useAuth from '../../../hooks/useAuth';
import useIsMountedRef from '../../../hooks/useIsMountedRef';
// components
import Iconify from '../../../components/Iconify';
import { FormProvider, RHFTextField } from '../../../components/hook-form';
import appIcons from '../../../appIcons';
import { PATH_PAGE } from 'src/routes/paths';
import { Link as RouterLink } from 'react-router-dom';

// ----------------------------------------------------------------------

type FormValuesProps = {
  username: string;
  password: string;
  afterSubmit?: string;
};

const LoginSchema = Yup.object().shape({
  username: Yup.string().required('Email is required'),
  password: Yup.string().required('Password is required'),
});

const defaultValues = {
  username: '',
  password: '',
};

export default function LoginForm() {
  const { login } = useAuth();

  const isMountedRef = useIsMountedRef();

  const [showPassword, setShowPassword] = useState(false);

  const methods = useForm<FormValuesProps>({
    resolver: yupResolver(LoginSchema),
    defaultValues,
  });

  const {
    reset,
    setError,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = methods;

  const onSubmit = async (data: FormValuesProps) => {
    try {
      await login(data.username, data.password);
      reset();
    } catch (error) {
      console.error(error);

      if (isMountedRef.current) {
        setError('afterSubmit', { ...error, message: error.message });
      }
    }
  };

  return (
    <FormProvider methods={methods} onSubmit={handleSubmit(onSubmit)}>
      <Stack spacing={3} sx={{ marginBottom: '2rem' }}>
        {!!errors.afterSubmit && <Alert severity="error">{errors.afterSubmit.message}</Alert>}

        <RHFTextField
          name="username"
          label="Username"
          inputProps={{
            autoCapitalize: 'none',
          }}
        />

        <RHFTextField
          name="password"
          label="Password"
          type={showPassword ? 'text' : 'password'}
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                  <Iconify icon={showPassword ? appIcons.eye : appIcons.eyeOff} />
                </IconButton>
              </InputAdornment>
            ),
            autoCapitalize: 'none',
          }}
        />
      </Stack>
      <Grid sx={{ mt: -3, mb: 3 }}>
        <Typography variant="body2">
          <b>This is an admin sign in only, teachers do not have a sign in.</b>
        </Typography>
        <Typography variant="body2" sx={{ my: 1 }}>
          If you are teacher trying to create a reservation. Please visit the{' '}
          <Link component={RouterLink} to={PATH_PAGE.reservation} color="primary">
            <b>Reservation Page</b>
          </Link>
        </Typography>
      </Grid>

      <LoadingButton
        fullWidth
        size="large"
        type="submit"
        variant="contained"
        loading={isSubmitting}
      >
        Login
      </LoadingButton>
    </FormProvider>
  );
}
