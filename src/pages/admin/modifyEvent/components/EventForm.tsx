import * as Yup from 'yup';

import { FC, useEffect, useMemo, useState } from 'react';
import { LoadingButton } from '@mui/lab';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import {
  Button,
  Card,
  Grid,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { ModifyEvent } from 'src/@types/calendar';
import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';
import { FormProvider, RHFTextField } from 'src/components/hook-form';
import { createEvent, updateEvent } from 'src/api/events';
import { useSnackbar } from 'notistack';
import { useNavigate } from 'react-router';
import { PATH_DASHBOARD } from 'src/routes/paths';
import { QueryKey, useInvalidateQueries } from 'src/hooks/useQueryHook';
import { isConnectionError } from 'src/utils/axios';

const EventSchema = Yup.object().shape({
  name: Yup.string().required('Name is required'),
  description: Yup.string().notRequired(),
  start: Yup.date().required(),
  end: Yup.date().required(),
});

interface EventFormProps {
  event: ModifyEvent;
  isNew: boolean;
}

export const EventForm: FC<EventFormProps> = (props) => {
  const { event, isNew } = props;

  const [endDateError, setEndDateError] = useState<string>('');
  const [isSaving, setIsSaving] = useState<boolean>(false);

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  const invalidateQueries = useInvalidateQueries([
    QueryKey.adminEvents,
    QueryKey.events,
    QueryKey.pastEvents,
  ]);

  const handleChange = (newValue: Date | null, isStart: boolean) => {
    setValue(isStart ? 'start' : 'end', newValue);
  };

  const defaultValues = useMemo(
    () => ({
      _id: event._id,
      spot: event.spot,
      name: event.name,
      description: event.description,
      start: event.start,
      end: event.end,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [event]
  );

  const methods = useForm<ModifyEvent>({
    resolver: yupResolver(EventSchema) as any,
    defaultValues,
  });

  const { reset, watch, handleSubmit, setValue } = methods;

  const values = watch();

  useEffect(() => {
    if (values.start && values.end && values.start > values.end) {
      setEndDateError('End date needs to be after start date');
    } else {
      setEndDateError('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [values.start, values.end]);

  useEffect(() => {
    if (values.start && values.end && values.start > values.end) {
      handleChange(values.start, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [values.start]);

  useEffect(() => {
    if (isNew && event) {
      reset(defaultValues);
    }
    if (!isNew) {
      reset(defaultValues);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isNew, event]);

  const requestComplete = async (message: string) => {
    await invalidateQueries();
    enqueueSnackbar(message);
    navigate(PATH_DASHBOARD.calendar.root);
  };

  const requestFailed = (message: string) => {
    enqueueSnackbar(message, { variant: 'error' });
  };

  const onSubmit = async (data: ModifyEvent) => {
    setIsSaving(true);
    if (event._id) {
      updateEvent({
        _id: event._id,
        name: data.name,
        start: data.start?.toISOString() || '',
        end: data.end?.toISOString() || '',
        description: data.description,
        spot: event.spot,
      })
        .then(() => {
          requestComplete('Event successfully saved!');
        })
        .catch((error: unknown) => {
          if (!isConnectionError(error)) {
            requestFailed('Error when saving event, please try again.');
          }
          setIsSaving(false);
        });
    } else {
      await createEvent({
        _id: event._id,
        name: data.name,
        start: data.start?.toISOString() || '',
        end: data.end?.toISOString() || '',
        description: data.description,
        spot: event.spot,
      })
        .then(() => {
          requestComplete('Event successfully saved!');
        })
        .catch((error: unknown) => {
          if (!isConnectionError(error)) {
            requestFailed('Error when saving event, please try again.');
          }
          setIsSaving(false);
        });
    }
  };

  const onCancel = () => {
    reset();
    setIsSaving(false);
  };

  const validateForm = useMemo(
    () => {
      if (isNew) {
        return !!values.name && !!values.start && !!values.end && !endDateError;
      } else {
        return JSON.stringify(values) !== JSON.stringify(defaultValues) && !endDateError;
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [values, isNew, event]
  );

  const showCancelButton = useMemo(
    () => JSON.stringify(values) !== JSON.stringify(defaultValues),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [values, isNew, event]
  );

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <FormProvider methods={methods} onSubmit={handleSubmit(onSubmit)}>
        <Card sx={{ p: 4 }}>
          <Grid container>
            <Stack spacing={3} sx={{ mr: isMobile ? 0 : 3, width: isMobile ? '100%' : '50%' }}>
              <RHFTextField fullWidth name="name" label="Event Name*" />
              <DateTimePicker
                label="Start Date*"
                value={values.start}
                onChange={(date) => handleChange(date, true)}
                disabled={!isNew}
              />
              <DateTimePicker
                label="End Date*"
                value={values.end}
                onChange={(date) => handleChange(date, false)}
                disabled={!isNew}
                slotProps={{
                  textField: { error: !!endDateError, helperText: endDateError },
                }}
              />
              {!isNew && (
                <Typography variant="subtitle2">
                  Reservations: {event.reservationCount ?? 0}
                </Typography>
              )}
            </Stack>
            <Grid
              sx={{
                flexGrow: 1,
                mt: isMobile ? 3 : 0
              }}>
              <RHFTextField
                fullWidth
                name="description"
                label="Description"
                placeholder="Enter your message here."
                slotProps={{ inputLabel: { shrink: true } }}
                multiline
                rows={8}
              />
            </Grid>
          </Grid>
          <Grid
            container
            sx={{
              justifyContent: "flex-end",
              mt: 3
            }}>
            {showCancelButton && (
              <Button
                onClick={onCancel}
                sx={{ mr: 3 }}
                variant="contained"
                size="large"
                color="secondary"
              >
                Cancel
              </Button>
            )}
            <LoadingButton
              disabled={!validateForm}
              type="submit"
              variant="contained"
              size="large"
              loading={isSaving}
            >
              {isNew ? 'Create Event' : 'Save Changes'}
            </LoadingButton>
          </Grid>
        </Card>
      </FormProvider>
    </LocalizationProvider>
  );
};
