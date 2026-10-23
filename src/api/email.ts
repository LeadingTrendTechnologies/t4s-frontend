import { ContactValuesProps } from "src/pages/public/contact/components/ContactForm";
import { awsAxiosInstance } from "src/utils/axios";

export const sendContactEmail = async (data: ContactValuesProps) => {
    const response = await awsAxiosInstance.post('/email/contact', data);
    return response;
};