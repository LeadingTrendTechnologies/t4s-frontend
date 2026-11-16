import * as Yup from 'yup';
import { useEffect, useMemo } from 'react';
import { useSnackbar } from 'notistack';
import { useNavigate } from 'react-router';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { LoadingButton } from '@mui/lab';
import { Box, Card, Grid, Stack } from '@mui/material';
import { PATH_DASHBOARD } from 'src/routes/paths';
import { FormProvider, RHFTextField } from 'src/components/hook-form';
import { QueryKey, useMutateData } from 'src/hooks/useQueryHook';
import { createSchool, School, SchoolBody, updateSchool } from 'src/api/schools';
import { getApiErrorMessage, isConnectionError } from 'src/utils/axios';

type FormValues = {
  name: string;
  liaisonName: string;
  liaisonEmail: string;
};

type Props = {
  isCreate?: boolean;
  school?: School;
};

const schoolSchema = Yup.object().shape({
  name: Yup.string().trim().required('Name is required'),
  liaisonName: Yup.string().trim(),
  liaisonEmail: Yup.string()
    .trim()
    .test('email', 'Email must be a valid email', (value) => {
      if (!value) {
        return true;
      }
      return Yup.string().email().isValidSync(value);
    }),
});

export default function SchoolForm({ isCreate = false, school }: Props) {
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  const { mutateAsync: saveSchool } = useMutateData<SchoolBody>(updateSchool, [
    QueryKey.schoolList,
    QueryKey.schools,
  ]);
  const { mutateAsync: addSchool } = useMutateData<SchoolBody>(createSchool, [
    QueryKey.schoolList,
    QueryKey.schools,
  ]);

  const defaultValues = useMemo(
    () => ({
      name: school?.name ?? '',
      liaisonName: school?.liaisonName ?? '',
      liaisonEmail: school?.liaisonEmail ?? '',
    }),
    [school]
  );

  const methods = useForm<FormValues>({
    resolver: yupResolver(schoolSchema) as any,
    defaultValues,
  });

  const {
    reset,
    handleSubmit,
    formState: { isSubmitting, isDirty },
  } = methods;

  useEffect(() => {
    reset(defaultValues);
  }, [defaultValues, reset]);

  const onSubmit = async (data: FormValues) => {
    const body: SchoolBody = {
      name: data.name.trim(),
      liaisonName: data.liaisonName.trim(),
      liaisonEmail: data.liaisonEmail.trim(),
    };

    try {
      if (isCreate) {
        await addSchool({ data: body });
        enqueueSnackbar('School created successfully!');
      } else if (school) {
        await saveSchool({ id: school._id, data: body });
        enqueueSnackbar('School updated successfully!');
      }
      navigate(PATH_DASHBOARD.school.list, { replace: true });
    } catch (error) {
      if (!isConnectionError(error)) {
        enqueueSnackbar(
          getApiErrorMessage(
            error,
            isCreate
              ? 'Error when trying to create school. Please try again.'
              : 'Error when trying to update school. Please try again.'
          ),
          { variant: 'error' }
        );
      }
    }
  };

  return (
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
              <RHFTextField name="name" label="Name*" />
              <RHFTextField name="liaisonName" label="Liaison name" />
              <RHFTextField name="liaisonEmail" label="Liaison email" />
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
                {isCreate ? 'Create School' : 'Save Changes'}
              </LoadingButton>
            </Stack>
          </Card>
        </Grid>
      </Grid>
    </FormProvider>
  );
}
