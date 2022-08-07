import { Event } from 'src/@types/calendar';
import axiosInstance from 'src/utils/axios';

export const getEvents = async () => {
  const response: any = await axiosInstance.get('/events');
  return response.data;
};

export const getEvent = async (id: string) => {
  const response: any = await axiosInstance.get(`/events/${id}`);
  return response.data;
};

export const createEvent = async (event: Event) => {
  const { _id, ...restEvent } = event;
  await axiosInstance.post('/events', restEvent);
};

export const updateEvent = async (event: Event) => {
  const { _id, ...restEvent } = event;
  await axiosInstance.put(`/events/${_id}`, restEvent);
};

export const deleteEvent = async (id: string) => {
  await axiosInstance.delete(`/events/${id}`);
};

export const pastEvents = async () => {
  const response: any = await axiosInstance.get(`/events/past`);
  return response.data;
};

export const downloadPastEvent = async (eventDate: string) => {
  const response: any = await axiosInstance.get(`/events/pdf/${eventDate}`, {
    responseType: 'blob',
  });
  return response;
};
