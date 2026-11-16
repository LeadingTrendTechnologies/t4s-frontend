import * as Yup from 'yup';
import { useEffect, useMemo, useState } from 'react';
import { useSnackbar } from 'notistack';
import { useNavigate } from 'react-router';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { LoadingButton } from '@mui/lab';
import { Box, Card, Grid, Stack } from '@mui/material';
import { PATH_DASHBOARD } from 'src/routes/paths';
import PasswordRequirements from 'src/components/PasswordRequirements';
import { FormProvider, RHFSelect, RHFTextField } from 'src/components/hook-form';
import { QueryKey, useMutateData } from 'src/hooks/useQueryHook';
import {
  AccountListItem,
  CreateAccountBody,
  UpdateAccountBody,
  createAccount,
  updateAccount,
} from 'src/api/account';
import { getApiErrorMessage, isConnectionError } from 'src/utils/axios';
import { passwordPolicySchema } from 'src/utils/password';
import { MemoizedConfirmDialog } from 'src/components/ConfirmDialog';
import UserPasswordForm from './UserPasswordForm';

type FormValues = {
  username: string;
  password: string;
  confirmPassword: string;
  firstName: string;
  lastName: string;
  email: string;
  group: string;
};

type Props = {
  isCreate?: boolean;
  account?: AccountListItem;
  groupOptions: string[];
};

const userSchema = (isCreate: boolean) =>
  Yup.object().shape({
    username: Yup.string().trim().required('Username is required'),
    password: isCreate ? passwordPolicySchema('Password is required') : Yup.string(),
    confirmPassword: Yup.string().test('match', 'Passwords must match', function match(value) {
      const password = this.parent.password ?? '';
      if (!isCreate && !password) {
        return value
          ? this.createError({ message: 'Enter the new password to confirm it' })
          : true;
      }
      if (!value) {
        return this.createError({
          message: isCreate ? 'Confirm your password' : 'Confirm the new password',
        });
      }
      return value === password;
    }),
    firstName: Yup.string().trim().required('First name is required'),
    lastName: Yup.string().trim().required('Last name is required'),
    email: Yup.string().trim().required('Email is required').email('Email must be a valid email'),
    group: Yup.string().required('Group is required'),
  });

export default function UserEditForm({ isCreate = false, account, groupOptions }: Props) {
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  const { mutateAsync: updateUser } = useMutateData<UpdateAccountBody>(updateAccount, [
    QueryKey.accounts,
  ]);
  const { mutateAsync: createUser } = useMutateData<CreateAccountBody>(createAccount, [
    QueryKey.accounts,
  ]);

  const defaultGroup =
    account?.groups.find((group) => groupOptions.includes(group)) ?? groupOptions[0] ?? '';

  const defaultValues = useMemo(
    () => ({
      username: account?.username ?? '',
      password: '',
      confirmPassword: '',
      firstName: account?.firstName ?? '',
      lastName: account?.lastName ?? '',
      email: account?.email ?? '',
      group: defaultGroup,
    }),
    [account, defaultGroup]
  );

  const methods = useForm<FormValues>({
    resolver: yupResolver(userSchema(isCreate)) as any,
    defaultValues,
  });

  const {
    reset,
    handleSubmit,
    watch,
    formState: { isSubmitting, isDirty },
  } = methods;

  const [pendingUpdate, setPendingUpdate] = useState<FormValues | null>(null);
  const [confirming, setConfirming] = useState(false);

  const selectedGroup = watch('group');
  const groupChanged = (group: string) =>
    !!account && (account.groups.length !== 1 || account.groups[0] !== group);
  const groupNeedsSave = groupChanged(selectedGroup);

  useEffect(() => {
    reset(defaultValues);
  }, [defaultValues, reset]);

  const saveUser = async (data: FormValues) => {
    try {
      if (isCreate) {
        await createUser({
          data: {
            username: data.username.trim(),
            password: data.password,
            firstName: data.firstName.trim(),
            lastName: data.lastName.trim(),
            email: data.email.trim(),
            group: data.group,
          },
        });
        enqueueSnackbar('Admin created successfully!');
      } else if (account) {
        await updateUser({
          id: account.cognitoUsername || account.username,
          data: {
            firstName: data.firstName.trim(),
            lastName: data.lastName.trim(),
            email: data.email.trim(),
            username: data.username.trim(),
            group: data.group,
          },
        });
        enqueueSnackbar('Admin updated successfully!');
      }
      navigate(PATH_DASHBOARD.user.list, { replace: true });
    } catch (error) {
      if (!isConnectionError(error)) {
        enqueueSnackbar(
          getApiErrorMessage(
            error,
            isCreate
              ? 'Error when trying to create admin. Please try again.'
              : 'Error when trying to update admin. Please try again.'
          ),
          { variant: 'error' }
        );
      }
    }
  };

  const onSubmit = async (data: FormValues) => {
    if (!isCreate && groupChanged(data.group)) {
      setPendingUpdate(data);
      return;
    }
    await saveUser(data);
  };

  const onConfirmGroupChange = async () => {
    if (!pendingUpdate) return;
    setConfirming(true);
    try {
      await saveUser(pendingUpdate);
    } finally {
      setConfirming(false);
      setPendingUpdate(null);
    }
  };

  const currentGroups = account?.groups.join(', ') ?? '';

  return (
    <>
      <MemoizedConfirmDialog
        open={!!pendingUpdate}
        title="Change group"
        subtitle={`Are you sure you want to change this admin's group from ${currentGroups} to ${pendingUpdate?.group}?`}
        confirmButtonText="Update"
        confirmButtonLoading={confirming}
        onCancel={() => setPendingUpdate(null)}
        onConfirm={onConfirmGroupChange}
      />
      <FormProvider methods={methods} onSubmit={handleSubmit(onSubmit)}>
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 8 }}>
            <Card sx={{ p: 3 }}>
              <Box
                sx={{
                  display: 'grid',
                  rowGap: 3,
                }}
              >
                <RHFTextField
                  name="username"
                  label={isCreate ? 'Username*' : 'Username'}
                  disabled={!isCreate}
                />

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                  <RHFTextField name="firstName" label="First Name*" />
                  <RHFTextField name="lastName" label="Last Name*" />
                </Stack>

                <RHFTextField name="email" label="Email Address*" />

                <RHFSelect name="group" label="Group*">
                  {groupOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </RHFSelect>
              </Box>

              {!isCreate && (
                <Stack
                  sx={{
                    alignItems: "flex-end",
                    mt: 3
                  }}>
                  <LoadingButton
                    disabled={!isDirty && !groupNeedsSave}
                    type="submit"
                    variant="contained"
                    loading={isSubmitting}
                  >
                    Save Changes
                  </LoadingButton>
                </Stack>
              )}
            </Card>
            {isCreate && (
              <Card sx={{ p: 3, mt: 3 }}>
                <Box
                  sx={{
                    display: 'grid',
                    rowGap: 3,
                  }}
                >
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                    <RHFTextField name="password" label="Password*" type="password" />
                    <RHFTextField name="confirmPassword" label="Confirm password*" type="password" />
                  </Stack>
                  <PasswordRequirements name="password" />
                </Box>
                <Stack
                  sx={{
                    alignItems: "flex-end",
                    mt: 3
                  }}>
                  <LoadingButton
                    disabled={!isDirty}
                    type="submit"
                    variant="contained"
                    loading={isSubmitting}
                  >
                    Create Admin
                  </LoadingButton>
                </Stack>
              </Card>
            )}
          </Grid>
        </Grid>
      </FormProvider>
      {!isCreate && account && (
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 8 }}>
            <UserPasswordForm account={account} />
          </Grid>
        </Grid>
      )}
    </>
  );
}
