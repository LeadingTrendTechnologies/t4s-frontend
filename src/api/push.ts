import axiosInstance from 'src/utils/axios';

export type PushSubscriptionBody = {
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
};

export type PushPreferences = {
  contact: boolean;
  feedback: boolean;
};

export type PushPreferenceUpdate = {
  endpoint: string;
  contact?: boolean;
  feedback?: boolean;
};

export const getPushPublicKey = async () => {
  const response = await axiosInstance.get<{ publicKey: string }>('/push/public-key');
  return response.data;
};

export const savePushSubscription = async (subscription: PushSubscriptionBody) => {
  await axiosInstance.post('/push/subscription', subscription);
};

export const getPushSubscription = async (endpoint: string) => {
  const response = await axiosInstance.get<PushPreferences>('/push/subscription', {
    params: { endpoint },
  });
  return response.data;
};

export const updatePushSubscription = async (update: PushPreferenceUpdate) => {
  await axiosInstance.patch('/push/subscription', update);
};

export const deletePushSubscription = async (endpoint: string) => {
  await axiosInstance.delete('/push/subscription', { data: { endpoint } });
};
