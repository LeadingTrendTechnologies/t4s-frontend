import { m } from 'framer-motion';
import { styled } from '@mui/material/styles';
import { Box, Container, Typography, Grid } from '@mui/material';
import { TextAnimate, MotionContainer, varFade } from '../../components/animate';
import useAddress from 'src/hooks/useAddress';
import { email } from 'src/utils/getBaseInfo';

const RootStyle = styled('div')(({ theme }) => ({
  backgroundSize: 'cover',
  backgroundPosition: 'center',
  backgroundImage:
    'url(/assets/overlay.svg), url(https://minimal-assets-api.vercel.app/assets/images/contact/hero.jpg)',
  padding: theme.spacing(10, 0),
  [theme.breakpoints.up('md')]: {
    height: 460,
    padding: 0,
  },
}));

const ContentStyle = styled('div')(({ theme }) => ({
  textAlign: 'center',
  [theme.breakpoints.up('md')]: {
    textAlign: 'left',
    position: 'absolute',
    bottom: theme.spacing(10),
  },
}));

const AddressContainer = styled(Grid)(({ theme }) => ({
  [theme.breakpoints.down('md')]: {
    justifyContent: 'center',
  },
}));

export default function ContactHero() {
  const { link, address } = useAddress();

  return (
    <RootStyle>
      <Container component={MotionContainer} sx={{ position: 'relative', height: '100%' }}>
        <ContentStyle>
          <TextAnimate text="Where" sx={{ color: 'primary.main' }} variants={varFade().inRight} />
          <br />
          <Box sx={{ display: 'inline-flex', color: 'common.white' }}>
            <TextAnimate text="to" sx={{ mr: 2 }} />
            <TextAnimate text="find" sx={{ mr: 2 }} />
            <TextAnimate text="us?" />
          </Box>

          <AddressContainer container spacing={5} sx={{ mt: 1, color: 'common.white' }}>
            <Grid key={address} item>
              <m.div variants={varFade().inRight}>
                <Typography variant="body1">
                  <a
                    onClick={() => window.open(link)}
                    style={{ textDecoration: 'underline' }}
                    target="_blank"
                  >
                    {address} (Click for directions)
                  </a>
                  <br /> {email}
                </Typography>
              </m.div>
            </Grid>
          </AddressContainer>
        </ContentStyle>
      </Container>
    </RootStyle>
  );
}
