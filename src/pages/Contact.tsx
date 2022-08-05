// @mui
import { styled } from '@mui/material/styles';
import { Grid, Container, Typography, Box } from '@mui/material';
// components
import Page from '../components/Page';
// sections
import { ContactForm, ContactMap } from '../sections/contact';
import { Header } from 'src/components/Header';
import { TextAnimate, varFade } from 'src/components/animate';
import { address, email } from 'src/utils/getBaseInfo';
import { m } from 'framer-motion';
import useAddressLinks from 'src/hooks/useAddressLink';

// ----------------------------------------------------------------------

const RootStyle = styled('div')(({ theme }) => ({
  paddingTop: theme.spacing(8),
  [theme.breakpoints.up('md')]: {
    paddingTop: theme.spacing(11),
  },
}));

// ----------------------------------------------------------------------

export default function Contact() {
  const addressLink = useAddressLinks();

  return (
    <Page title="Contact us">
      <RootStyle>
        <Header
          title={
            <>
              <TextAnimate
                text="Where"
                sx={{ color: 'primary.main' }}
                variants={varFade().inRight}
              />
              <br />
              <Box sx={{ display: 'inline-flex', color: 'common.white' }}>
                <TextAnimate text="to" sx={{ mr: 2 }} />
                <TextAnimate text="find" sx={{ mr: 2 }} />
                <TextAnimate text="us?" />
              </Box>
            </>
          }
          subtitle={
            <Grid item sx={{ color: 'common.white' }}>
              <m.div variants={varFade().inRight}>
                <Typography variant="body1">
                  <a
                    onClick={() => window.open(addressLink)}
                    style={{ textDecoration: 'underline' }}
                    target="_blank"
                  >
                    {address} <span style={{ color: '#E3642C' }}>(Click for directions)</span>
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
                    Feel free to contact us. <br />
                    We'll be glad to hear from you.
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
