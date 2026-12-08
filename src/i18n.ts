import i18n from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { initReactI18next } from 'react-i18next';
import checkoutSuccess from './locales/en/checkoutSuccess.json';
import common from './locales/en/common.json';
import contact from './locales/en/contact.json';
import cookieConsent from './locales/en/cookieConsent.json';
import dataDeletion from './locales/en/dataDeletion.json';
import faq from './locales/en/faq.json';
import footer from './locales/en/footer.json';
import home from './locales/en/home.json';
import inventory from './locales/en/inventory.json';
import login from './locales/en/login.json';
import publicNavbar from './locales/en/publicNavbar.json';
import reservation from './locales/en/reservation.json';
import shopping from './locales/en/shopping.json';

// ----------------------------------------------------------------------

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    fallbackLng: 'en',
    // Only base-language folders exist (en, not en-US).
    load: 'languageOnly',
    ns: ['common'],
    defaultNS: 'common',
    resources: {
      en: {
        checkoutSuccess,
        common,
        contact,
        cookieConsent,
        dataDeletion,
        faq,
        footer,
        home,
        inventory,
        login,
        publicNavbar,
        reservation,
        shopping,
      },
    },
  });

export default i18n;
