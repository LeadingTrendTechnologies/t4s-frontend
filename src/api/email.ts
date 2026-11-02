import { SendFeedbackEmailBody } from "src/@types/email";
import { ContactValuesProps } from "src/pages/public/contact/components/ContactForm";
import axiosInstance from "src/utils/axios";

export const sendContactEmail = async (data: ContactValuesProps) => {
    const response = await axiosInstance.post('/email/contact', data);
    return response;
};

export const sendFeedbackEmail = async (data: SendFeedbackEmailBody) => {
    const response = await axiosInstance.post('/email/feedback', data);
    return response;
};