import { awsAxiosInstance } from 'src/utils/axios';

export const getSchoolsNames = async () => {
  const response = await awsAxiosInstance.get('/school/names');
  return response.data;
};
