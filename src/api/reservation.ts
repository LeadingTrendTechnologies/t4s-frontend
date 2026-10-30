import { ReservationBody } from 'src/@types/reservation';
import { awsAxiosInstance } from 'src/utils/axios';

export const createReservation = async (reservationBody: ReservationBody) => {
  const response: any = await awsAxiosInstance.post(`/event/${reservationBody.eventId}/reservation`, reservationBody);
  return response.data;
};
