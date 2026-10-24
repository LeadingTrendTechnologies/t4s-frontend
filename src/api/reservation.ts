import { ReservationBody, UpdateReservation } from 'src/@types/reservation';
import { awsAxiosInstance, axiosInstance } from 'src/utils/axios';

export const getSpots = async (id: string) => {
  const response: any = await axiosInstance.get(`/spot/${id}`);
  return response.data;
};

export const createReservation = async (reservationBody: ReservationBody) => {
  const response: any = await awsAxiosInstance.post(`/event/${reservationBody.eventId}/reservation`, reservationBody);
  return response.data;
};

export const getUserReservations = async (userId: string) => {
  const response: any = await axiosInstance.get(`/reservation/user/${userId}`);
  return response.data;
};

export const downloadReservationList = async (eventId: string) => {
  const result = await axiosInstance.get(`/generate/reservation-list/${eventId}`, {
    responseType: 'blob',
  });

  return result;
};

export const getReservations = async (eventId: string) => {
  const response: any = await axiosInstance.get(`/reservation/list/${eventId}`);
  return response.data;
};

export const deleteReservation = async (reservationId: string) => {
  await axiosInstance.delete(`/reservation/${reservationId}`);
};

export const updateReservation = async (updateReservation: UpdateReservation) => {
  const { reservationId, ...restReservation } = updateReservation;
  const response: any = await axiosInstance.put(`/reservation/${reservationId}`, restReservation);
  return response.data;
};
