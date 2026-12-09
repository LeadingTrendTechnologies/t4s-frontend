import * as Yup from 'yup';
import { useEffect, useMemo, useState } from 'react';
import { useSnackbar } from 'notistack';
import { useNavigate } from 'react-router';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { LoadingButton } from '@mui/lab';
import { Box, Button, Card, Grid, Skeleton, Stack } from '@mui/material';
import { PATH_DASHBOARD } from 'src/routes/paths';
import { Shopper, ShopperRequestBody } from 'src/@types/shopper';
import { FormProvider, RHFSelect, RHFTextField } from 'src/components/hook-form';
import { QueryKey, useGetData, useMutateData } from 'src/hooks/useQueryHook';
import { getSchoolsNames } from 'src/api/schools';
import { createUser, deleteShopper, updateUser } from 'src/api/shopper';
import useResponsive from 'src/hooks/useResponsive';
import appIcons from 'src/appIcons';
import Iconify from 'src/components/Iconify';
import { MemoizedConfirmDialog } from 'src/components/ConfirmDialog';
import { isConnectionError } from 'src/utils/axios';

interface FormValuesProps extends Omit<Shopper, 'classLoad'> {
  classLoad: string;
}

type Props = {
  isEdit: boolean;
  currentShopper?: Shopper;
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

export default function UserNewEditForm({ isEdit, currentShopper, isLoading }: Props) {
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  const { data } = useGetData<string[]>(QueryKey.schools, getSchoolsNames);
  const isMobile = useResponsive('down', 'sm');

  const { mutateAsync: modifyUser } = useMutateData<ShopperRequestBody>(updateUser, [
    QueryKey.shoppers,
    QueryKey.shopper,
  ]);
  const { mutateAsync: createUserMutation } = useMutateData<ShopperRequestBody>(createUser, [
    QueryKey.shoppers,
  ]);
  const { mutateAsync: deleteUserMutation } = useMutateData<any>(deleteShopper, [QueryKey.shoppers]);

  const [schools, setSchools] = useState<string[]>([]);
  const [confirmDelete, setConfirmDelete] = useState<boolean>(false);
  const [confirmButtonLoading, setConfirmButtonLoading] = useState<boolean>(false);

  const defaultValues = useMemo(
    () => ({
      firstName: currentShopper?.firstName || '',
      lastName: currentShopper?.lastName || '',
      email: currentShopper?.email || '',
      _id: currentShopper?._id || '',
      shopperId: currentShopper?.shopperId || '',
      grade: currentShopper?.grade || '',
      classLoad: currentShopper?.classLoad?.toString() || '',
      school: currentShopper?.school || '',
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [currentShopper]
  );

  const methods = useForm<FormValuesProps>({
    resolver: yupResolver(NewUserSchema) as any,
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
    if (isEdit && currentShopper) {
      reset(defaultValues);
    }
    if (!isEdit) {
      reset(defaultValues);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isEdit, currentShopper]);

  const makeApiRequest = async (data: ShopperRequestBody, id: string) => {
    if (id) {
      await modifyUser({ id, data });
    } else {
      await createUserMutation({ data });
    }
  };

  const onSubmit = async (data: FormValuesProps) => {
    try {
      const { classLoad, ...restData } = data;
      const body: ShopperRequestBody = {
        firstName: restData.firstName,
        lastName: restData.lastName,
        grade: restData.grade,
        classLoad: +classLoad,
        school: restData.school,
        email: restData.email,
      };

      await makeApiRequest(body, isEdit ? currentShopper?.shopperId ?? '' : '');
      enqueueSnackbar(!isEdit ? 'Teacher created successfully!' : 'Teacher updated successfully!');
      navigate(PATH_DASHBOARD.shopper.list, { replace: true });
    } catch (error) {
      console.log(error);
    }
  };

  const onDelete = () => {
    setConfirmButtonLoading(true);
    deleteUserMutation({ id: currentShopper?.shopperId ?? '' })
      .then(() => {
        enqueueSnackbar('Delete success!');
        navigate(PATH_DASHBOARD.shopper.list);
      })
      .catch((error: unknown) => {
        if (!isConnectionError(error)) {
          enqueueSnackbar('Error when trying to delete teacher. Please try again.', {
            variant: 'error',
          });
        }
      })
      .finally(() => {
        onCancelDelete();
      });
  };

  const onCancelDelete = () => {
    setConfirmButtonLoading(false);
    setConfirmDelete(false);
  };

  return (
    <>
      <MemoizedConfirmDialog
        open={confirmDelete}
        title="Delete Teacher"
        subtitle="Are you sure you want to delete this teacher?"
        onConfirm={onDelete}
        onCancel={onCancelDelete}
        confirmButtonText="Delete"
        confirmButtonLoading={confirmButtonLoading}
      />
      <FormProvider methods={methods} onSubmit={handleSubmit(onSubmit)}>
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 8 }}>
            {isEdit && (
              <Grid
                container
                sx={{
                  justifyContent: "end",
                  pb: 3,
                  mt: -7.5
                }}>
                <Button
                  variant="contained"
                  color="secondary"
                  onClick={() => setConfirmDelete(true)}
                >
                  <Iconify
                    icon={appIcons.trash}
                    width={20}
                    height={20}
                    style={{ marginRight: '0.25rem' }}
                  />
                  Delete
                </Button>
              </Grid>
            )}
            <Card sx={{ p: 3, pt: 5 }}>
              {isLoading ? (
                <Grid sx={{ mt: -3 }}>
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={isMobile ? -1 : 2}>
                    <Skeleton sx={{ width: isMobile ? '100%' : '50%', height: 100 }} />
                    <Skeleton sx={{ width: isMobile ? '100%' : '50%', height: 100 }} />
                  </Stack>
                  <Skeleton sx={{ width: '100%', height: 100, my: -2 }} />
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={isMobile ? -1 : 2}>
                    <Skeleton sx={{ width: isMobile ? '100%' : '50%', height: 100 }} />
                    <Skeleton sx={{ width: isMobile ? '100%' : '50%', height: 100 }} />
                  </Stack>
                  <Skeleton sx={{ width: '100%', height: 100, mt: -2 }} />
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
                      {!isEdit ? 'Create Teacher' : 'Save Changes'}
                    </LoadingButton>
                  </Stack>
                </Grid>
              )}
            </Card>
          </Grid>
        </Grid>
      </FormProvider>
    </>
  );
}
