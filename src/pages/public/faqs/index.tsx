import { styled } from '@mui/material/styles';
import { Grid, Container, Typography, Box, Stack } from '@mui/material';
import { Header } from 'src/components/Header';
import { MotionViewport, TextAnimate, varFade } from 'src/components/animate';
import FaqsList from 'src/pages/public/faqs/components/FaqsList';
import Page from 'src/components/Page';
import { useTranslation } from 'react-i18next';
import { m } from 'framer-motion';
import { ContactForm } from '../contact/components/ContactForm';

const RootStyle = styled('div')(({ theme }) => ({
  paddingTop: theme.spacing(8),
  [theme.breakpoints.up('md')]: {
    paddingTop: theme.spacing(11),
  },
}));

const BoxContainer = styled(Box)(({ theme }) => ({
  display: 'inline-flex',
  color: 'common.white',
  flexWrap: 'wrap',
  justifyContent: 'center',
}));

export default function Faqs() {
  const { t } = useTranslation(['faq']);
  return (
    <Page title="Faqs">
      <RootStyle>
        <Header
          title={
            <>
              <TextAnimate
                text={t('faq:heroTitle1')}
                sx={{ color: 'primary.main' }}
                variants={varFade().inRight}
              />
              <br />
              <BoxContainer sx={{ display: 'inline-flex', color: 'common.white' }}>
                <TextAnimate text={t('faq:heroTitle2')} sx={{ mr: 2 }} />
              </BoxContainer>
            </>
          }
        />

        <Container sx={{ mt: 15, mb: 10, position: 'relative' }}>
          <Stack component={MotionViewport} spacing={5}>
            <m.div variants={varFade().inUp}>
              <Typography variant="h3" sx={{ mb: 5 }}>
                {t('faq:title')}
              </Typography>
            </m.div>
          </Stack>

          <Grid container spacing={10}>
            <Grid size={{ xs: 12, md: 6 }}>
              <FaqsList />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <ContactForm title={t('faq:haventFoundRightHelp')} />
            </Grid>
          </Grid>
        </Container>
      </RootStyle>
    </Page>
  );
}
