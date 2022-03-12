import { m } from 'framer-motion';
// @mui
import { styled } from '@mui/material/styles';
import { Button, Box, Link, Container, Typography, Stack, StackProps } from '@mui/material';
// routes
import { PATH_DASHBOARD } from '../../routes/paths';
// components
import { MotionContainer, varFade } from '../../components/animate';
import Background from '../../assets/background.jpg';
import Logo from 'src/assets/compressed-logo.png';
import Kids from 'src/assets/compressed-children.png';

// ----------------------------------------------------------------------

const RootStyle = styled(m.div)(({ theme }) => ({
  position: 'relative',
  backgroundColor: theme.palette.grey[400],
  [theme.breakpoints.up('md')]: {
    top: 0,
    left: 0,
    width: '100%',
    height: '100vh',
    display: 'flex',
    position: 'fixed',
    alignItems: 'center',
  },
}));

const ContentStyle = styled((props: StackProps) => <Stack spacing={5} {...props} />)(
  ({ theme }) => ({
    zIndex: 10,
    margin: 'auto',
    textAlign: 'center',
    position: 'relative',
    paddingTop: theme.spacing(10),
    paddingBottom: theme.spacing(15),
  })
);

const SuppliesBackgroundStyle = styled(m.img)({
  width: '100%',
  height: '100vh',
  objectFit: 'cover',
  position: 'absolute',
});

const LogoImgStyle = styled(m.img)(({ theme }) => ({
  display: 'initial',
  width: 'auto',
  height: '30vh',
  marginTop: '1rem',
  [theme.breakpoints.up('xl')]: {
    height: '35vh',
  },
}));

const ChildrenImgStyle = styled(m.img)(({ theme }) => ({
  display: 'initial',
  width: 'auto',
  height: '20vh',
  [theme.breakpoints.up('lg')]: {
    height: '28vh',
  },
}));

const TitleStyle = styled(Typography)(({ theme }) => ({
  fontSize: '2rem',
}));

const DescriptionStyle = styled(Typography)(({ theme }) => ({
  fontSize: '1rem',
  marginTop: '1rem',
  [theme.breakpoints.only('md')]: {
    fontSize: '1.2rem',
  },
  [theme.breakpoints.up('lg')]: {
    fontSize: '1.25rem',
  },
}));

// ----------------------------------------------------------------------

export default function HomeHero() {
  return (
    <MotionContainer>
      <RootStyle>
        <SuppliesBackgroundStyle alt="overlay" src={Background} variants={varFade().in} />

        <Container>
          <ContentStyle>
            <m.div variants={varFade().inUp}>
              <ChildrenImgStyle alt="hero" src={Kids} />

              <TitleStyle variant="h1" sx={{ color: 'common.white' }}>
                Tools-4-Schools
              </TitleStyle>
              <DescriptionStyle sx={{ color: 'common.white' }}>
                Supporting local teachers with the tools to help children succeed in the classroom.
              </DescriptionStyle>
              <LogoImgStyle alt="hero" src={Logo} />
            </m.div>
          </ContentStyle>
        </Container>
      </RootStyle>
      <Box sx={{ height: { md: '100vh' } }} />
    </MotionContainer>
  );
}
