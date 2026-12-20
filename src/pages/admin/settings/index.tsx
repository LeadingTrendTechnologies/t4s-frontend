import { Container, Tabs, Tab, Box } from '@mui/material';
import { capitalCase } from 'change-case';
import HeaderBreadcrumbs from 'src/components/HeaderBreadcrumbs';
import Iconify from 'src/components/Iconify';
import Page from 'src/components/Page';
import useSettings from 'src/hooks/useSettings';
import useTabs from 'src/hooks/useTabs';
import { PATH_DASHBOARD } from 'src/routes/paths';
import appIcons from 'src/appIcons';
import { ChangePassword } from './components/ChangePassword';
import { CreateQRCode } from './components/CreateQRCode';
import { PushNotifications } from './components/PushNotifications';
import { UpdatedEmailText } from './components/UpdatedEmailText';

const Settings = () => {
  const { themeStretch } = useSettings();

  const { currentTab, onChangeTab } = useTabs('email text');

  const ACCOUNT_TABS = [
    {
      value: 'email text',
      icon: <Iconify icon={appIcons.email} width={20} height={20} />,
      component: <UpdatedEmailText />,
    },
    {
      value: 'create qr code',
      icon: <Iconify icon={appIcons.qrCode} width={20} height={20} />,
      component: <CreateQRCode />,
    },
    {
      value: 'change password',
      icon: <Iconify icon={appIcons.key} width={20} height={20} />,
      component: <ChangePassword />,
    },
    {
      value: 'notifications',
      icon: <Iconify icon={appIcons.bell} width={20} height={20} />,
      component: <PushNotifications />,
    },
  ];
  return (
    <Page title="Settings">
      <Container maxWidth={themeStretch ? false : 'lg'}>
        <HeaderBreadcrumbs
          heading="Account"
          links={[{ name: 'Dashboard', href: PATH_DASHBOARD.root }, { name: 'Settings' }]}
        />

        <Tabs
          allowScrollButtonsMobile
          variant="scrollable"
          scrollButtons="auto"
          value={currentTab}
          onChange={onChangeTab}
        >
          {ACCOUNT_TABS.map((tab) => (
            <Tab
              disableRipple
              key={tab.value}
              label={capitalCase(tab.value)}
              icon={tab.icon}
              value={tab.value}
            />
          ))}
        </Tabs>

        <Box sx={{ mb: 5 }} />

        {ACCOUNT_TABS.map((tab) => {
          const isMatched = tab.value === currentTab;
          return isMatched && <Box key={tab.value}>{tab.component}</Box>;
        })}
      </Container>
    </Page>
  );
};

export default Settings;
