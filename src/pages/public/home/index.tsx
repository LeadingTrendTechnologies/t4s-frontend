import { styled } from '@mui/material/styles';
import Page from '../../../components/Page';
import { MotionContainer, varFade } from 'src/components/animate';
import { Container, Stack, StackProps, Typography } from '@mui/material';
import { m } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import Logo from 'src/assets/compressed-logo.png';
import Kids from 'src/assets/compressed-children.png';
import Background from 'src/assets/background.jpg';
import { Banner } from './components/Banner';

const RootStyle = styled('div')(({ theme }) => ({
  height: '100%',
}));

const ContainerStyle = styled(m.div)(({ theme }) => ({
  backgroundColor: theme.palette.grey[400],
  left: 0,
  width: '100%',
  height: '100vh',
  display: 'flex',
  position: 'fixed',
  alignItems: 'center',
  [theme.breakpoints.up('md')]: {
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

    [theme.breakpoints.down('md')]: {
      paddingTop: 0,
    },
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

export default function HomePage() {
  const { t } = useTranslation(['common']);

  return (
    <Page title="Home">
      <RootStyle>
        <MotionContainer>
          <Banner />
          <ContainerStyle>
            <SuppliesBackgroundStyle alt="overlay" src={Background} variants={varFade().in} />

            <Container>
              <ContentStyle>
                <m.div variants={varFade().inUp}>
                  <ChildrenImgStyle alt="hero" src={Kids} />

                  <TitleStyle variant="h1" sx={{ color: 'common.white' }}>
                    {t('common:name')}
                  </TitleStyle>
                  <DescriptionStyle sx={{ color: 'common.white' }}>
                    {t('common:mission')}
                  </DescriptionStyle>
                  <LogoImgStyle alt="hero" src={Logo} />
                </m.div>
              </ContentStyle>
            </Container>
          </ContainerStyle>
        </MotionContainer>
      </RootStyle>
    </Page>
  );
}
