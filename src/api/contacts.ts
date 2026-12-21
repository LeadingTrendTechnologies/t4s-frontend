import axiosInstance from 'src/utils/axios';

export type ContactReply = {
  body: string;
  sentBy: string;
  direction?: 'staff' | 'contact';
  messageId?: string;
  createdAt: string;
};

export type ContactListItem = {
  _id: string;
  name: string;
  email: string;
  school: string;
  phone: string;
  message: string;
  read: boolean;
  replyCount: number;
  createdAt: string;
};

export type Contact = ContactListItem & {
  replies: ContactReply[];
  updatedAt?: string;
};

export const getContactList = async (): Promise<ContactListItem[]> => {
  const response = await axiosInstance.get<ContactListItem[]>('/contact/list');
  return response.data;
};

export const getContactUnreadCount = async (): Promise<{ count: number }> => {
  const response = await axiosInstance.get<{ count: number }>('/contact/unread-count');
  return response.data;
};

export const getContact = async (id: string): Promise<Contact> => {
  const response = await axiosInstance.get<Contact>(`/contact/${encodeURIComponent(id)}`);
  return response.data;
};

export const replyToContact = async (id: string, body: { message: string }): Promise<Contact> => {
  const response = await axiosInstance.post<Contact>(
    `/contact/${encodeURIComponent(id)}/reply`,
    body
  );
  return response.data;
};

export const deleteContact = async (id: string) => {
  const response = await axiosInstance.delete(`/contact/${encodeURIComponent(id)}`);
  return response.data;
};
