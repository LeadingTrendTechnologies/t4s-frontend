import axiosInstance from 'src/utils/axios';

export type School = {
  _id: string;
  name: string;
  liaisonName?: string;
  liaisonEmail?: string;
};

export type SchoolBody = {
  name: string;
  liaisonName: string;
  liaisonEmail: string;
};

export const getSchoolsNames = async () => {
  const response = await axiosInstance.get('/school/names');
  return response.data;
};

export const getSchoolList = async (): Promise<School[]> => {
  const response = await axiosInstance.get<School[]>('/school/list');
  return response.data;
};

export const createSchool = async (body: SchoolBody) => {
  const response = await axiosInstance.post('/school', body);
  return response.data;
};

export const updateSchool = async (id: string, body: SchoolBody) => {
  const response = await axiosInstance.put(`/school/${encodeURIComponent(id)}`, body);
  return response.data;
};

export const deleteSchool = async (id: string) => {
  const response = await axiosInstance.delete(`/school/${encodeURIComponent(id)}`);
  return response.data;
};
