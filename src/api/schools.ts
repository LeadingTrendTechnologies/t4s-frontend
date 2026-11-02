import axiosInstance from 'src/utils/axios';

export const getSchoolsNames = async () => {
  const response = await axiosInstance.get('/school/names');
  return response.data;
};
