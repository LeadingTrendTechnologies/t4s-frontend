import axiosInstance from 'src/utils/axios';

export type PushSubscriptionBody = {
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
};

export const getPushPublicKey = async () => {
  const response = await axiosInstance.get<{ publicKey: string }>('/push/public-key');
  return response.data;
};

export const savePushSubscription = async (subscription: PushSubscriptionBody) => {
  await axiosInstance.post('/push/subscription', subscription);
};

export const deletePushSubscription = async (endpoint: string) => {
  await axiosInstance.delete('/push/subscription', { data: { endpoint } });
};
