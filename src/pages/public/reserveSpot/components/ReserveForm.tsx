import * as Yup from 'yup';
import React, { FC, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { LoadingButton } from '@mui/lab';
import {
  Typography,
  MenuItem,
  Stack,
  useMediaQuery,
  useTheme,
  Card,
  Grid,
  Button,
} from '@mui/material';
import { m } from 'framer-motion';
import { MotionViewport, varFade } from 'src/components/animate';
import { FormProvider, RHFTextField } from 'src/components/hook-form';
import { getSchools } from 'src/api/schools';
import { useGetData, QueryKey } from 'src/hooks/useQueryHook';
import { grades } from 'src/models/userFormModels';

type ReserveValuesProps = {
  firstName: string;
  lastName: string;
  grade: string;
  classLoad: string;
  school: string;
  email: string;
  timeSlot: string;
  eventId: string | undefined;
  spotId: string | undefined;
};

const ReserveSchema = Yup.object().shape({
  firstName: Yup.string().trim().required('First name is required'),
  lastName: Yup.string().trim().required('Last name is required'),
  email: Yup.string().trim().email().required('Email is required'),
  grade: Yup.string().required('Grade is required'),
  school: Yup.string().required('School is required'),
  classLoad: Yup.string().trim().required('Class load is required'),
  timeSlot: Yup.string().required('Time is required'),
});

interface ReserveFormProps {
  eventId: string | undefined;
  spots: string[];
  spotId: string | undefined;
}

export const ReserveForm: FC<ReserveFormProps> = (props) => {
  const { eventId, spots, spotId } = props;

  const [schools, setSchools] = useState([]);

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.only('xs'));

  const defaultValues = {
    firstName: '',
    lastName: '',
    grade: '',
    classLoad: '',
    school: '',
    email: '',
  };

  const methods = useForm<ReserveValuesProps>({
    resolver: yupResolver(ReserveSchema),
    defaultValues,
  });

  const {
    reset,
    setError,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
  } = methods;

  const { data: schoolData } = useGetData(QueryKey.schools, getSchools);

  useEffect(() => {
    if (schoolData) {
      setSchools(schoolData);
    }
  }, [schoolData]);

  const onSubmit = (data: ReserveValuesProps) => {
    console.log(data);
  };

  return (
    <Card>
      <Grid sx={{ p: 3 }}>
        <Typography sx={{ pb: 3 }} variant="h5">
          Make sure to reserve a spot before they are all gone!
        </Typography>
        <FormProvider methods={methods} onSubmit={handleSubmit(onSubmit)}>
          <Stack component={MotionViewport} spacing={5}>
            <Stack spacing={3}>
              {/* {!!errors.afterSubmit && <Alert severity="error">{errors.afterSubmit.message}</Alert>} */}

              <Stack direction={isMobile ? 'column' : 'row'} spacing={3}>
                <m.div variants={varFade().inUp} style={{ width: isMobile ? '100%' : '50%' }}>
                  <RHFTextField fullWidth name="firstName" label="First Name" />
                </m.div>
                <m.div variants={varFade().inUp} style={{ width: isMobile ? '100%' : '50%' }}>
                  <RHFTextField fullWidth name="lastName" label="Last Name" />
                </m.div>
              </Stack>
              <m.div variants={varFade().inUp}>
                <RHFTextField fullWidth name="email" label="Email" />
              </m.div>

              <Stack direction={isMobile ? 'column' : 'row'} spacing={3}>
                <m.div variants={varFade().inUp} style={{ width: isMobile ? '100%' : '50%' }}>
                  <RHFTextField select name="grade" fullWidth label="Grade">
                    {grades.map((grade: string) => (
                      <MenuItem key={grade} value={grade}>
                        {grade}
                      </MenuItem>
                    ))}
                  </RHFTextField>
                </m.div>

                <m.div variants={varFade().inUp} style={{ width: isMobile ? '100%' : '50%' }}>
                  <RHFTextField select name="school" fullWidth label="School">
                    {schools.map((school: string) => {
                      return (
                        <MenuItem key={school} value={school}>
                          {school}
                        </MenuItem>
                      );
                    })}
                  </RHFTextField>
                </m.div>
              </Stack>

              <Stack direction={isMobile ? 'column' : 'row'} spacing={3}>
                <m.div variants={varFade().inUp} style={{ width: isMobile ? '100%' : '50%' }}>
                  <RHFTextField fullWidth name="classLoad" label="Class Load" />
                </m.div>

                <m.div variants={varFade().inUp} style={{ width: isMobile ? '100%' : '50%' }}>
                  <RHFTextField select name="timeSlot" fullWidth label="Select a Time">
                    {spots.map((spot: string) => {
                      return (
                        <MenuItem key={spot} value={spot}>
                          {spot}
                        </MenuItem>
                      );
                    })}
                  </RHFTextField>
                </m.div>
              </Stack>
            </Stack>

            <m.div variants={varFade().inUp}>
              <Button variant="contained" size="large" sx={{ mr: 3 }}>
                Cancel
              </Button>
              <LoadingButton size="large" type="submit" variant="contained" loading={isSubmitting}>
                Reserve
              </LoadingButton>
            </m.div>
          </Stack>
        </FormProvider>
      </Grid>
    </Card>
  );
};
