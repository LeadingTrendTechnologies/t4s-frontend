import { Container, Tabs, Tab, Box } from '@mui/material';
import { capitalCase } from 'change-case';
import HeaderBreadcrumbs from 'src/components/HeaderBreadcrumbs';
import Iconify from 'src/components/Iconify';
import Page from 'src/components/Page';
import useSettings from 'src/hooks/useSettings';
import useTabs from 'src/hooks/useTabs';
import { PATH_DASHBOARD } from 'src/routes/paths';
import { UpdatedEmailText } from 'src/sections/settings/UpdatedEmailText';
import { UpdateSchoolInfo } from "../../sections/settings/schoolInfo/UpdateSchoolInfo";

const Settings = () => {
  const { themeStretch } = useSettings();

  const { currentTab, onChangeTab } = useTabs('email text');

  const ACCOUNT_TABS = [
    {
      value: 'email text',
      icon: <Iconify icon={'clarity:email-line'} width={20} height={20} />,
      component: <UpdatedEmailText />,
    },
    {
      value: 'school information',
      icon: <Iconify icon={'ion:school-outline'} width={20} height={20} />,
      component: <UpdateSchoolInfo />,
    },
    // {
    //   value: 'social_links',
    //   icon: <Iconify icon={'eva:share-fill'} width={20} height={20} />,
    //   component: <AccountSocialLinks myProfile={_userAbout} />,
    // },
    // {
    //   value: 'change_password',
    //   icon: <Iconify icon={'ic:round-vpn-key'} width={20} height={20} />,
    //   component: <AccountChangePassword />,
    // },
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
