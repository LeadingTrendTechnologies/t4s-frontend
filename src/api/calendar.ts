import { Event } from 'src/@types/calendar';
import { awsAxiosInstance } from 'src/utils/axios';

export const getEvents = async ({ after, before, sort = 'asc' }: { after?: string, before?: string, sort?: 'asc' | 'desc' }): Promise<Event[]> => {
  const queryParams = new URLSearchParams();
  if (after) queryParams.append('after', after);
  if (before) queryParams.append('before', before);
  queryParams.append('sort', sort);
  
  const response: any = await awsAxiosInstance.get(`/event/list?${queryParams.toString() ?? ''}`);
  return response.data;
};

export const getEvent = async (id: string): Promise<Event> => {
  const response: any = await awsAxiosInstance.get(`/event/${id}`);
  return response.data;
};

export const createEvent = async (event: Event) => {
  const { _id, ...restEvent } = event;
  await awsAxiosInstance.post('/events', restEvent);
};

export const updateEvent = async (event: Event) => {
  const { _id, ...restEvent } = event;
  await awsAxiosInstance.put(`/events/${_id}`, restEvent);
};

export const deleteEvent = async (id: string) => {
  await awsAxiosInstance.delete(`/events/${id}`);
};

export const downloadPastEvent = async (event: Event) => {
  const route = `/generate/event-transactions?${
    event._id ? `id=${event._id}` : `date=${event.start}`
  }`;
  const response: any = await awsAxiosInstance.get(route, {
    responseType: 'blob',
  });
  return response.data;
};
