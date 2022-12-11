import * as Yup from 'yup';
import React, { useEffect, useMemo, useState } from 'react';
import { useSnackbar } from 'notistack';
import { useNavigate } from 'react-router-dom';
// form
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
// @mui
import { LoadingButton } from '@mui/lab';
import { Box, Card, Grid, Skeleton, Stack } from '@mui/material';
// routes
import { PATH_DASHBOARD } from '../../../routes/paths';
// @types
import { User, UserRequestBody } from '../../../@types/user';
// components
import { FormProvider, RHFSelect, RHFTextField } from '../../../components/hook-form';
import { QueryKey, useGetData, useMutateData } from 'src/hooks/useQueryHook';
import { getSchools } from 'src/api/schools';
import { createUser, updateUser } from 'src/api/user';
import useResponsive from "../../../hooks/useResponsive";

// ----------------------------------------------------------------------

interface FormValuesProps extends Omit<User, 'classLoad'> {
  classLoad: string;
}

type Props = {
  isEdit: boolean;
  currentUser?: User;
  isLoading: boolean;
};

const NewUserSchema = Yup.object().shape({
  firstName: Yup.string().required('First name is required'),
  lastName: Yup.string().required('Last name is required'),
  email: Yup.string().required('Email is required').email(),
  grade: Yup.string().required('Grade is required'),
  classLoad: Yup.string().required('Class load is required'),
  school: Yup.string().required('School is required'),
});

const grades = [
  'Preschool',
  'Kindergarten',
  '1st',
  '2nd',
  '3rd',
  '4th',
  '5th',
  '6th',
  '7th',
  '8th',
  '9th',
  '10th',
  '11th',
  '12th',
];

export default function UserNewEditForm({ isEdit, currentUser, isLoading }: Props) {
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  const { data } = useGetData(QueryKey.schools, getSchools);
  const isMobile = useResponsive('down', 'sm');

  const { mutateAsync: modifyUser } = useMutateData<UserRequestBody>(updateUser, [QueryKey.users]);
  const { mutateAsync: createUserMutation } = useMutateData<UserRequestBody>(createUser, [
    QueryKey.users,
  ]);

  const [schools, setSchools] = useState([]);

  const defaultValues = useMemo(
    () => ({
      firstName: currentUser?.firstName || '',
      lastName: currentUser?.lastName || '',
      email: currentUser?.email || '',
      _id: currentUser?._id || '',
      userId: currentUser?.userId || '',
      grade: currentUser?.grade || '',
      classLoad: currentUser?.classLoad?.toString() || '',
      school: currentUser?.school || '',
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [currentUser]
  );

  const methods = useForm<FormValuesProps>({
    resolver: yupResolver(NewUserSchema),
    defaultValues,
  });

  const {
    reset,
    handleSubmit,
    formState: { isSubmitting, isDirty },
  } = methods;

  useEffect(() => {
    if (data) {
      setSchools(data);
    }
  }, [data]);

  useEffect(() => {
    if (isEdit && currentUser) {
      reset(defaultValues);
    }
    if (!isEdit) {
      reset(defaultValues);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isEdit, currentUser]);

  const makeApiRequest = async (data: UserRequestBody, id: string) => {
    if (id) {
      await modifyUser({ id, data });
    } else {
      await createUserMutation({ data });
    }
  };

  const onSubmit = async (data: FormValuesProps) => {
    try {
      const { classLoad, ...restData } = data;
      const body: UserRequestBody = {
        firstName: restData.firstName,
        lastName: restData.lastName,
        grade: restData.grade,
        classLoad: +classLoad,
        school: restData.school,
        email: restData.email,
      };

      await makeApiRequest(body, restData.userId);
      enqueueSnackbar(!isEdit ? 'User created successfully!' : 'User updated successfully!');
      navigate(PATH_DASHBOARD.user.list, { replace: true });
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <FormProvider methods={methods} onSubmit={handleSubmit(onSubmit)}>
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Card sx={{ p: 3, pt: 5 }}>
            {isLoading ? (
              <Grid sx={{ mt: -3 }}>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={isMobile ? -1 : 2}>
                  <Skeleton sx={{ width: isMobile ? '100%' : '50%', height: 100 }} />
                  <Skeleton sx={{ width: isMobile ? '100%' : '50%', height: 100 }} />
                </Stack>
                <Skeleton sx={{ width: '100%', height: 100, my:-2 }} />
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={isMobile ? -1 : 2}>
                  <Skeleton sx={{ width: isMobile ? '100%' : '50%', height: 100 }} />
                  <Skeleton sx={{ width: isMobile ? '100%' : '50%', height: 100 }} />
                </Stack>
                <Skeleton sx={{ width: '100%', height: 100, mt:-2 }} />
              </Grid>
            ) : (
              <Grid>
                <Box
                  sx={{
                    display: 'grid',
                    columnGap: 2,
                    rowGap: 3,
                  }}
                >
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                    <RHFTextField name="firstName" label="First Name*" />
                    <RHFTextField name="lastName" label="Last Name*" />
                  </Stack>

                  <RHFTextField name="email" label="Email Address*" />

                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                    <RHFSelect name="grade" label="Grade*">
                      <option value="" />
                      {grades.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                      <option key="Other" value="Other">
                        Other
                      </option>
                    </RHFSelect>

                    <RHFSelect name="school" label="School*">
                      <option value="" />
                      {schools.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </RHFSelect>
                  </Stack>

                  <RHFTextField name="classLoad" label="Class Load*" />
                </Box>

                <Stack alignItems="flex-end" sx={{ mt: 3 }}>
                  <LoadingButton
                    disabled={!isDirty}
                    type="submit"
                    variant="contained"
                    loading={isSubmitting}
                  >
                    {!isEdit ? 'Create User' : 'Save Changes'}
                  </LoadingButton>
                </Stack>
              </Grid>
            )}
          </Card>
        </Grid>
      </Grid>
    </FormProvider>
  );
}
