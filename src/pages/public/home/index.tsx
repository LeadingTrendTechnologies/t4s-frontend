import { styled } from '@mui/material/styles';
import Page from '../../../components/Page';
import { MotionContainer, varFade } from 'src/components/animate';
import { Container, Stack, StackProps, Typography } from '@mui/material';
import { m } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Banner } from './components/Banner';

const BACKGROUND_SRC = '/images/background.webp';
const BACKGROUND_WIDE_SRC = '/images/background-wide.webp';
const CHILDREN_SRC = '/images/children.webp';
const LOGO_SRC = '/images/logo-hero.webp';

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

const SuppliesBackgroundStyle = styled('img')({
  width: '100%',
  height: '100vh',
  objectFit: 'cover',
  objectPosition: 'center',
  position: 'absolute',
  top: 0,
  left: 0,
});

const LogoImgStyle = styled('img')(({ theme }) => ({
  display: 'inline-block',
  height: 'auto',
  width: 'min(100%, calc(30vh * 520 / 495))',
  marginTop: '1rem',
  aspectRatio: '520 / 495',
  objectFit: 'contain',
  [theme.breakpoints.up('xl')]: {
    width: 'min(100%, calc(35vh * 520 / 495))',
  },
}));

const ChildrenImgStyle = styled('img')(({ theme }) => ({
  display: 'inline-block',
  height: 'auto',
  width: 'min(100%, calc(20vh * 832 / 330))',
  aspectRatio: '832 / 330',
  objectFit: 'contain',
  [theme.breakpoints.up('lg')]: {
    width: 'min(100%, calc(28vh * 832 / 330))',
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
            <picture>
              <source media="(min-width: 900px)" srcSet={BACKGROUND_WIDE_SRC} />
              <SuppliesBackgroundStyle
                alt="School supplies on a chalkboard"
                src={BACKGROUND_SRC}
                width={824}
                height={1646}
                {...({ fetchpriority: 'high' } as { fetchpriority: 'high' })}
              />
            </picture>

            <Container>
              <ContentStyle>
                <m.div variants={varFade().inUp}>
                  <ChildrenImgStyle
                    alt="Cartoon children jumping"
                    src={CHILDREN_SRC}
                    width={832}
                    height={330}
                  />

                  <TitleStyle variant="h1" sx={{ color: 'common.white' }}>
                    {t('common:name')}
                  </TitleStyle>
                  <DescriptionStyle sx={{ color: 'common.white' }}>
                    {t('common:mission')}
                  </DescriptionStyle>
                  <LogoImgStyle alt="Kiwanis International logo" src={LOGO_SRC} width={520} height={495} />
                </m.div>
              </ContentStyle>
            </Container>
          </ContainerStyle>
        </MotionContainer>
      </RootStyle>
    </Page>
  );
}
