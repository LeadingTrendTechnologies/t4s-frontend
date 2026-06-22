import { styled } from '@mui/material/styles';
import { Grid, Container, Typography, Box } from '@mui/material';
import { Header } from 'src/components/Header';
import { TextAnimate, varFade } from 'src/components/animate';
import { email } from 'src/utils/getBaseInfo';
import { m } from 'framer-motion';
import useAddress from 'src/hooks/useAddress';
import Page from 'src/components/Page';
import { ContactForm } from './components/ContactForm';
import ContactMap from './components/ContactMap';
import { Trans, useTranslation } from 'react-i18next';

const RootStyle = styled('div')(({ theme }) => ({
  paddingTop: theme.spacing(8),
  [theme.breakpoints.up('md')]: {
    paddingTop: theme.spacing(11),
  },
}));

export default function Contact() {
  const { link, address } = useAddress();
  const { t } = useTranslation(['contact']);

  return (
    <Page title="Contact us">
      <RootStyle>
        <Header
          title={
            <>
              <TextAnimate
                text={t('contact:titlePart1')}
                sx={{ color: 'primary.main' }}
                variants={varFade().inRight}
              />
              <br />
              <Box sx={{ display: 'inline-flex', color: 'common.white' }}>
                <TextAnimate text={t('contact:titlePart2')} />
              </Box>
            </>
          }
          subtitle={
            <Grid item sx={{ color: 'common.white' }}>
              <m.div variants={varFade().inRight}>
                <Typography variant="body1">
                  <a
                    href={link}
                    style={{ textDecoration: 'underline', cursor: 'pointer' }}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Trans
                      i18nKey="contact:address"
                      values={{ address }}
                      components={{
                        StyleComponent: <span style={{ color: '#E3642C' }} />,
                      }}
                    />
                  </a>
                  <br /> {email}
                </Typography>
              </m.div>
            </Grid>
          }
        />

        <Container sx={{ my: 10 }}>
          <Grid container spacing={10}>
            <Grid item xs={12} md={6}>
              <ContactForm
                title={
                  <Typography variant="h3">
                    <Trans
                      i18nKey="contact:formTitle"
                      components={{
                        BreakComponent: <br />,
                      }}
                    />
                  </Typography>
                }
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <ContactMap />
            </Grid>
          </Grid>
        </Container>
      </RootStyle>
    </Page>
  );
}
