import { LoadingButton } from '@mui/lab';
import {
  Accordion,
  AccordionSummary,
  Typography,
  AccordionDetails,
  Grid,
  Tooltip,
  IconButton,
  Button,
  CircularProgress,
  styled,
} from '@mui/material';
import { useSnackbar } from 'notistack';
import React, { useState } from 'react';
import { ReservationDetails } from 'src/@types/reservation';
import { deleteReservation, getSpots, updateReservation } from 'src/api/reservation';
import Iconify from 'src/components/Iconify';
import { fDateTimeWithoutTime } from 'src/utils/formatTime';
import { SelectTime } from '../../reserveSpot/components/SelectTime';
import { MemoizedConfirmDialog } from 'src/components/ConfirmDialog';
import appIcons from 'src/appIcons';
import { AvailableSpots } from 'src/@types/calendar';

const ResponsiveGrid = styled(Grid)(({ theme }) => ({
  [theme.breakpoints.down('sm')]: {
    flexDirection: 'column',
  },
}));

interface ReservationInfoProps {
  reservation: ReservationDetails;
  removeReservation: (reservationId: string) => void;
}

export const ReservationInfo: React.FC<ReservationInfoProps> = ({
  reservation,
  removeReservation,
}) => {
  const [spots, setSpots] = useState<AvailableSpots>({});
  const [open, setOpen] = useState<boolean>(false);
  const [isLoadingTimes, setIsLoadingTimes] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [reservationInfo, setReservationInfo] = useState<ReservationDetails>(reservation);
  const [confirmDelete, setConfirmDelete] = useState<boolean>(false);
  const [confirmButtonLoading, setConfirmButtonLoading] = useState<boolean>(false);

  const { enqueueSnackbar } = useSnackbar();

  const onEdit = () => {
    setOpen(true);
    setIsLoadingTimes(true);

    getSpots(reservation.spotId)
      .then((res) => {
        setSpots(res);
      })
      .catch((error) => {
        console.log(error);
      })
      .finally(() => {
        setIsLoadingTimes(false);
      });
  };

  const onSave = () => {
    setIsSaving(true);
    updateReservation({
      reservationId: reservationInfo.id,
      timeSlot: selectedTime.split('(')[0].trim(),
      date: reservationInfo.date,
      spotId: reservationInfo.spotId,
      oldTimeSlot: reservationInfo.time,
      eventId: reservationInfo.eventId,
    })
      .then((res) => {
        onCancel();
        setIsSaving(false);
        setReservationInfo(res);
        enqueueSnackbar('Reservation successfully updated!');
      })
      .catch((error) => {
        setIsSaving(false);
        enqueueSnackbar(error.message, { variant: 'error' });
      });
  };

  const onCancel = () => {
    setOpen(false);
    setSelectedTime('');
  };

  const onDelete = () => {
    setConfirmButtonLoading(true);
    deleteReservation(reservationInfo.id)
      .then(() => {
        enqueueSnackbar('Reservation successfully deleted!');
        removeReservation(reservationInfo.id);
      })
      .catch((err) => {
        enqueueSnackbar(err.message, { variant: 'error' });
      })
      .finally(() => {
        onCancelDelete();
      });
  };

  const onCancelDelete = () => {
    setConfirmDelete(false);
    setConfirmButtonLoading(false);
  };

  return (
    <>
      <MemoizedConfirmDialog
        title="Delete Reservation"
        subtitle="Are you sure you want to delete this reservation?"
        open={confirmDelete}
        onCancel={onCancelDelete}
        onConfirm={onDelete}
        confirmButtonText="Delete"
        confirmButtonLoading={confirmButtonLoading}
      />
      <Accordion
        key={reservation.id}
        style={{ border: '1px solid rgba(145, 158, 171, 0.24)' }}
        expanded={open}
      >
        <AccordionSummary>
          <ResponsiveGrid
            container
            justifyContent="space-between"
            alignItems="center"
            textAlign="center"
          >
            <Typography>
              {fDateTimeWithoutTime(reservationInfo.date)} at {reservationInfo.time}
            </Typography>
            <Grid>
              {!open && (
                <Tooltip title="Edit" placement="top">
                  <IconButton color="inherit" onClick={onEdit}>
                    <Iconify icon={appIcons.editPencil} />
                  </IconButton>
                </Tooltip>
              )}

              <Tooltip title="Delete" placement="top">
                <IconButton onClick={() => setConfirmDelete(true)} color="error">
                  <Iconify icon={appIcons.trash} />
                </IconButton>
              </Tooltip>
            </Grid>
          </ResponsiveGrid>
        </AccordionSummary>
        <AccordionDetails>
          <Grid container justifyContent="center">
            {isLoadingTimes ? (
              <Grid sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <CircularProgress color="primary" sx={{ mb: 2 }} />
                <Typography>Getting Available times...</Typography>
              </Grid>
            ) : (
              <Grid sx={{ width: '100%' }}>
                <Typography>Select a new time</Typography>
                <SelectTime
                  spots={spots}
                  setSelectedTime={setSelectedTime}
                  selectedTime={selectedTime}
                />
                <Grid container justifyContent="center" sx={{ mt: 3 }}>
                  <Button sx={{ mr: 4 }} variant="contained" onClick={onCancel}>
                    Cancel
                  </Button>
                  <LoadingButton
                    loading={isSaving}
                    disabled={!selectedTime}
                    variant="contained"
                    onClick={onSave}
                  >
                    Save
                  </LoadingButton>
                </Grid>
              </Grid>
            )}
          </Grid>
        </AccordionDetails>
      </Accordion>
    </>
  );
};
