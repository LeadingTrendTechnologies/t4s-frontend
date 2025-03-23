import { styled } from '@mui/material/styles';
import Page from '../../../components/Page';
import { useContext, useEffect } from 'react';
import { ShoppingContext } from 'src/contexts/ShoppingContext';
import { GetShoppersInfo } from './components/GetShoppersInfo';
import { ShoppingContainer } from './components/ShoppingContainer';
import storageKeys from 'src/constants/storageKeys';
import { useTranslation } from 'react-i18next';

const RootStyle = styled('div')(({ theme }) => ({
  height: 'calc(100vh - 160px)',
  paddingTop: '64px',
  [theme.breakpoints.up('md')]: {
    paddingTop: theme.spacing(11),
  },
}));

export default function Shopping() {
  const { shopper } = useContext(ShoppingContext);
  const { t } = useTranslation(['shopping']);

  useEffect(() => {
    const info = localStorage.getItem(storageKeys.checkoutInfo);

    if (info) {
      localStorage.removeItem(storageKeys.checkoutInfo);
    }
  }, []);

  return (
    <Page title={t('shopping:tabTitle')}>
      <RootStyle>{!shopper ? <GetShoppersInfo /> : <ShoppingContainer />}</RootStyle>
    </Page>
  );
}
