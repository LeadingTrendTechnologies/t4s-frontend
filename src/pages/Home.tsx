// @mui
import { styled } from '@mui/material/styles';
import Page from '../components/Page';
import { HomeHero } from '../sections/home';

const RootStyle = styled('div')(({ theme }) => ({
  height: '100%',
}));

export default function HomePage() {
  return (
    <Page title="Home">
      <RootStyle>
        <HomeHero />
      </RootStyle>
    </Page>
  );
}
