import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { styled } from '@mui/material/styles';
import { Grid, Container, Typography, Box } from '@mui/material';
import { Header } from 'src/components/Header';
import { TextAnimate, varFade } from 'src/components/animate';
import { email } from 'src/utils/getBaseInfo';
import { m } from 'framer-motion';
import useAddress from 'src/hooks/useAddress';
import Page from 'src/components/Page';
import { ContactForm } from './components/ContactForm';
import { Trans, useTranslation } from 'react-i18next';

const ContactMap = lazy(() => import('./components/ContactMap'));
const MAP_HEIGHT = 560;

function DeferredContactMap() {
  const placeholderRef = useRef<HTMLDivElement>(null);
  const [showMap, setShowMap] = useState(() => typeof IntersectionObserver === 'undefined');

  useEffect(() => {
    if (showMap) {
      return undefined;
    }

    const node = placeholderRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setShowMap(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShowMap(true);
          observer.disconnect();
        }
      },
      { rootMargin: '200px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [showMap]);

  if (!showMap) {
    return <Box ref={placeholderRef} sx={{ height: MAP_HEIGHT }} />;
  }

  return (
    <Suspense fallback={<Box sx={{ height: MAP_HEIGHT }} />}>
      <ContactMap />
    </Suspense>
  );
}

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
            <Grid sx={{ color: 'common.white' }}>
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
            <Grid size={{ xs: 12, md: 6 }}>
              <ContactForm
                title={
                  <Typography component='h2' variant="h3">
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
            <Grid size={{ xs: 12, md: 6 }}>
              <DeferredContactMap />
            </Grid>
          </Grid>
        </Container>
      </RootStyle>
    </Page>
  );
}
