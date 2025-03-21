import { useTranslation } from 'react-i18next';
import { neededItems } from '../neededItemsList';

export const useGetFaq = (schools: string[] = []) => {
  const { t } = useTranslation(['faq']);
  return [
    {
      id: 'question1',
      heading: t('faq:questions.whatIsT4S.title'),
      details: [
        t('faq:questions.whatIsT4S.bullet1'),
        t('faq:questions.whatIsT4S.bullet2'),
        t('faq:questions.whatIsT4S.bullet3'),
        t('faq:questions.whatIsT4S.bullet4'),
      ],
    },
    {
      id: 'question2',
      heading: t('faq:questions.whereDoWeGetSupplies.title'),
      details: [
        t('faq:questions.whereDoWeGetSupplies.bullet1'),
        t('faq:questions.whereDoWeGetSupplies.bullet2'),
        t('faq:questions.whereDoWeGetSupplies.bullet3'),
      ],
    },
    {
      id: 'question3',
      heading: t('faq:questions.whatCanYouDoToHelp.title'),
      details: [
        t('faq:questions.whatCanYouDoToHelp.bullet1'),
        t('faq:questions.whatCanYouDoToHelp.bullet2'),
      ],
    },
    {
      id: 'question4',
      heading: t('faq:questions.whatSuppliesAreBest.title'),
      details: neededItems.sort(),
    },
    {
      id: 'question5',
      heading: t('faq:questions.schoolsWeProvideTo.title'),
      details: schools,
    },
    {
      id: 'question5',
      heading: t('faq:questions.whatIfYouDontCarryItem.title'),
      details: [t('faq:questions.whatIfYouDontCarryItem.bullet1')],
    },
  ];
};
