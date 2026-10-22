import {axiosInstance} from 'src/utils/axios';

export const getEmailText = async () => {
  const response = await axiosInstance.get(`/settings/email/text`);
  return response.data;
};

export const saveEmailText = async (emailText: string) => {
  await axiosInstance.put(`/settings/email/text`, {
    emailText,
  });
};
