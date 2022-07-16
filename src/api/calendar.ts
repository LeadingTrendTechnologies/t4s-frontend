import axiosInstance from 'src/utils/axios';

export const getEvents = async () => {
  const response: any = await axiosInstance.get('/events');
  return response.data;
};

export const getEvent = async (id: string) => {
  const response: any = await axiosInstance.get(`/events/${id}`);
  return response.data;
};
