// @mui
import { styled } from '@mui/material/styles';
import { Grid, Container, Typography, Box } from '@mui/material';
// components
import Page from '../components/Page';
// sections
import { ContactForm } from 'src/sections/contact';
import { Header } from 'src/components/Header';
import { TextAnimate, varFade } from 'src/components/animate';
import FaqsList from 'src/sections/faqs/FaqsList';

// ----------------------------------------------------------------------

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
// ----------------------------------------------------------------------

export default function Faqs() {
  return (
    <Page title="Faqs">
      <RootStyle>
        <Header
          title={
            <div>
              <TextAnimate text="How" sx={{ color: 'primary.main' }} variants={varFade().inRight} />
              <br />
              <BoxContainer sx={{ display: 'inline-flex', color: 'common.white' }}>
                <TextAnimate text="can" sx={{ mr: 2 }} />
                <TextAnimate text="we" sx={{ mr: 2 }} />
                <TextAnimate text="help" sx={{ mr: 2 }} />
                <TextAnimate text="you?" />
              </BoxContainer>
            </div>
          }
        />

        <Container sx={{ mt: 15, mb: 10, position: 'relative' }}>
          <Typography variant="h3" sx={{ mb: 5 }}>
            Frequently asked questions
          </Typography>

          <Grid container spacing={10}>
            <Grid item xs={12} md={6}>
              <FaqsList />
            </Grid>
            <Grid item xs={12} md={6}>
              <ContactForm title="Haven't found the right help?" />
            </Grid>
          </Grid>
        </Container>
      </RootStyle>
    </Page>
  );
}
