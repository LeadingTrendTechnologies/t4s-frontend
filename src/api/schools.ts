import {axiosInstance} from 'src/utils/axios';

export const getSchools = async () => {
  const response = await axiosInstance.get('/school/list/names');
  return response.data;
};
