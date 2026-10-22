import { Event, PastEvent } from 'src/@types/calendar';
import { awsAxiosInstance, axiosInstance } from 'src/utils/axios';

export const getEvents = async (): Promise<Event[]> => {
  const response: any = await awsAxiosInstance.get('/event/list');
  return response.data;
};

export const getEvent = async (id: string): Promise<Event> => {
  const response: any = await awsAxiosInstance.get(`/event/${id}`);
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

export const downloadPastEvent = async (event: PastEvent) => {
  const route = `/generate/event-transactions?${
    event.id ? `id=${event.id}` : `date=${event.date}`
  }`;
  const response: any = await axiosInstance.get(route, {
    responseType: 'blob',
  });
  return response;
};
