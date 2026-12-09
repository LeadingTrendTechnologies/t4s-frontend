import { AvailableSpots, Event, EventReservation } from 'src/@types/calendar';
import axiosInstance from 'src/utils/axios';
import { compareTimeSlots } from 'src/utils/timeSlot';

export const getEvents = async ({ after, before, sort = 'asc' }: { after?: string, before?: string, sort?: 'asc' | 'desc' } = {}): Promise<Event[]> => {
  const queryParams = new URLSearchParams();
  if (after) queryParams.append('after', after);
  if (before) queryParams.append('before', before);
  queryParams.append('sort', sort);
  
  const response: any = await axiosInstance.get(`/event/list?${queryParams.toString() ?? ''}`);
  return response.data;
};

export const getEvent = async ({ id, showAdminFields = false }: { id: string, showAdminFields?: boolean }): Promise<Event> => {
  const queryParams = new URLSearchParams();
  if (showAdminFields) queryParams.append('showAdminFields', showAdminFields.toString());

  const response: any = await axiosInstance.get(`/event/${id}?${queryParams.toString() ?? ''}`);
  return response.data;
};

export const createEvent = async (event: Event) => {
  const { _id, ...restEvent } = event;
  await axiosInstance.post('/event', restEvent);
};

export const updateEvent = async (event: Event) => {
  const { _id, ...restEvent } = event;
  await axiosInstance.put(`/event/${_id}`, restEvent);
};

export const deleteEvent = async (id: string) => {
  await axiosInstance.delete(`/event/${id}`);
};

export const getEventReservationList = async (eventId: string): Promise<EventReservation[]> => {
  const response: any = await axiosInstance.get(`/event/${eventId}/reservation/list`);
  const reservations: EventReservation[] = Array.isArray(response.data) ? response.data : [];
  return [...reservations].sort((left, right) => compareTimeSlots(left.timeSlot, right.timeSlot));
};

export const deleteEventReservation = async (eventId: string, shopperId: string) => {
  await axiosInstance.delete(`/event/${eventId}/reservation/${shopperId}`);
};

export const getEventAvailableSpots = async (eventId: string): Promise<{ availableSpots: AvailableSpots }> => {
  const response: any = await axiosInstance.get(`/event/${eventId}/available-spots`);
  return response.data;
};

export const updateEventReservation = async ({ eventId, shopperId, timeSlot }: { eventId: string; shopperId: string; timeSlot: string }): Promise<{
  shopperId: string;
  timeSlot: string;
}> => {
  const response: any = await axiosInstance.put(`/event/${eventId}/reservation/${shopperId}`, {
    timeSlot,
  });
  return response.data;
};

export type PastEventItem = {
  name: string;
  quantity: number;
};

export type PastEventShopper = {
  firstName: string;
  lastName: string;
  school: string;
  email: string;
  grade: string;
  classLoad: number;
  totalItems: number;
  items: PastEventItem[];
  createdAt: string;
};

export type PastEventTransactions = {
  name: string;
  start: string;
  shoppers: PastEventShopper[];
};

export const downloadPastEvent = async (eventId: string): Promise<PastEventTransactions> => {
  const route = `/generate/event-transactions/${eventId}`;
  const response: any = await axiosInstance.get(route);
  return response.data;
};
