import { SendFeedbackEmailBody } from "src/@types/email";
import { ContactValuesProps } from "src/pages/public/contact/components/ContactForm";
import { awsAxiosInstance } from "src/utils/axios";

export const sendContactEmail = async (data: ContactValuesProps) => {
    const response = await awsAxiosInstance.post('/email/contact', data);
    return response;
};

export const sendFeedbackEmail = async (data: SendFeedbackEmailBody) => {
    const response = await awsAxiosInstance.post('/email/feedback', data);
    return response;
};