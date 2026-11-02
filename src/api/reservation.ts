import { ReservationBody } from 'src/@types/reservation';
import axiosInstance from 'src/utils/axios';

export const createReservation = async (reservationBody: ReservationBody) => {
  const response: any = await axiosInstance.post(`/event/${reservationBody.eventId}/reservation`, reservationBody);
  return response.data;
};
