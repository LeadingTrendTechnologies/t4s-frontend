import { ReactNode } from 'react';
// @mui
import { styled } from '@mui/material/styles';
import { Container, Typography } from '@mui/material';

// ----------------------------------------------------------------------

const RootStyle = styled('div')(({ theme }) => ({
  backgroundSize: 'cover',
  backgroundPosition: 'center',
  backgroundImage: 'url(/assets/overlay.svg), url(/images/background.webp)',
  padding: theme.spacing(10, 0),
  [theme.breakpoints.up('md')]: {
    height: 460,
    padding: 0,
    backgroundImage: 'url(/assets/overlay.svg), url(/images/background-wide.webp)',
  },
}));

const ContentStyle = styled('div')(({ theme }) => ({
  textAlign: 'center',
  [theme.breakpoints.up('md')]: {
    textAlign: 'left',
    position: 'absolute',
    bottom: theme.spacing(10),
  },
  [theme.breakpoints.down('md')]: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
}));

// ----------------------------------------------------------------------

interface HeaderProps {
  title: string | ReactNode;
  subtitle?: string | ReactNode;
}

export const Header = ({ title, subtitle }: HeaderProps) => (
  <RootStyle>
    <Container sx={{ position: 'relative', height: '100%' }}>
      <ContentStyle>
        {typeof title === 'string' ? (
          <Typography variant="h1" sx={{ mr: 2, color: 'common.white' }}>
            {title}
          </Typography>
        ) : (
          title
        )}

        {typeof subtitle === 'string' ? (
          <Typography
            component="h2"
            variant="h4"
            sx={{
              mt: 5,
              color: 'common.white',
              fontWeight: 'fontWeightMedium',
            }}
          >
            {subtitle}
          </Typography>
        ) : (
          subtitle
        )}
      </ContentStyle>
    </Container>
  </RootStyle>
);
