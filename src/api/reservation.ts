import { ReservationBody } from 'src/@types/reservation';
import { awsAxiosInstance, axiosInstance } from 'src/utils/axios';

export const createReservation = async (reservationBody: ReservationBody) => {
  const response: any = await awsAxiosInstance.post(`/event/${reservationBody.eventId}/reservation`, reservationBody);
  return response.data;
};

export const downloadReservationList = async (eventId: string) => {
  const result = await axiosInstance.get(`/generate/reservation-list/${eventId}`, {
    responseType: 'blob',
  });

  return result;
};
