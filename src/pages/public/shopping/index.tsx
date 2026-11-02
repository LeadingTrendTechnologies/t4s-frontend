import { styled } from '@mui/material/styles';
import { Box, CircularProgress } from '@mui/material';
import Page from '../../../components/Page';
import { lazy, Suspense, useContext, useEffect } from 'react';
import { ShoppingContext } from 'src/contexts/ShoppingContext';
import { GetShoppersInfo } from './components/GetShoppersInfo';
import { loadShoppingContainer } from './loadShoppingContainer';
import storageKeys from 'src/constants/storageKeys';
import { useTranslation } from 'react-i18next';

const ShoppingContainer = lazy(loadShoppingContainer);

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
      <RootStyle>
        {!shopper ? (
          <GetShoppersInfo />
        ) : (
          <Suspense
            fallback={
              <Box sx={{ display: 'flex', justifyContent: 'center', pt: 8 }}>
                <CircularProgress />
              </Box>
            }
          >
            <ShoppingContainer />
          </Suspense>
        )}
      </RootStyle>
    </Page>
  );
}
