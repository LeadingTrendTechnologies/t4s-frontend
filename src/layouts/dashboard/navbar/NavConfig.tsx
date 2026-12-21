// routes
import { PATH_DASHBOARD, PATH_PAGE } from '../../../routes/paths';
// hooks
import usePermissions from '../../../hooks/usePermissions';
import { QueryKey, useGetData } from '../../../hooks/useQueryHook';
import { getContactUnreadCount } from '../../../api/contacts';
// components
import SvgIconStyle from '../../../components/SvgIconStyle';
import { isStandaloneDisplay } from 'src/utils/pwaDisplay';
import { Box } from '@mui/material';

// ----------------------------------------------------------------------

const getIcon = (name: string) => (
  <SvgIconStyle src={`/icons/${name}.svg`} sx={{ width: 1, height: 1 }} />
);

const ICONS = {
  blog: getIcon('ic_blog'),
  cart: getIcon('ic_cart'),
  user: getIcon('ic_user'),
  invoice: getIcon('ic_invoice'),
  calendar: getIcon('ic_calendar'),
  dashboard: getIcon('ic_dashboard'),
  settings: getIcon('ic_gear'),
  mail: getIcon('ic_mail'),
};

const navConfig = [
  // GENERAL
  // ----------------------------------------------------------------------
  {
    subheader: 'general',
    items: [
      { title: 'Dashboard', path: PATH_DASHBOARD.general.app, icon: ICONS.dashboard },
      { title: 'Reports', path: PATH_DASHBOARD.general.reports, icon: ICONS.invoice },
      { title: 'settings', path: PATH_DASHBOARD.general.settings, icon: ICONS.settings },
      {
        title: 'Contacts',
        path: PATH_DASHBOARD.contact.list,
        icon: ICONS.mail,
      },
    ],
  },

  // MANAGEMENT
  // ----------------------------------------------------------------------
  {
    subheader: 'management',
    items: [
      {
        title: 'Admin',
        path: PATH_DASHBOARD.user.list,
        icon: ICONS.user,
      },
      {
        title: 'Events',
        path: PATH_DASHBOARD.calendar.root,
        icon: ICONS.calendar,
      },
      {
        title: 'inventory',
        path: PATH_DASHBOARD.inventory.list,
        icon: ICONS.cart,
      },
      {
        title: 'reservations',
        path: PATH_DASHBOARD.reservation.root,
        icon: ICONS.blog,
      },
      {
        title: 'schools',
        path: PATH_DASHBOARD.school.list,
        icon: ICONS.user,
      },
      {
        title: 'Teachers',
        path: PATH_DASHBOARD.shopper.list,
        icon: ICONS.user,
      },
      {
        title: 'transactions',
        path: PATH_DASHBOARD.transaction.list,
        icon: ICONS.invoice,
      },
    ],
  },

  // APP
  // ----------------------------------------------------------------------
];

const standaloneShopItem = {
  title: 'Shop',
  path: PATH_PAGE.shop,
  icon: ICONS.cart,
};

function withStandaloneShop(config: typeof navConfig) {
  if (!isStandaloneDisplay()) {
    return config;
  }

  return config.map((group) =>
    group.subheader === 'general'
      ? { ...group, items: [...group.items, standaloneShopItem] }
      : group
  );
}

function unreadBadge(count: number) {
  if (count <= 0) {
    return undefined;
  }

  return (
    <Box
      component="span"
      sx={{
        minWidth: 20,
        height: 20,
        px: 0.75,
        borderRadius: 10,
        bgcolor: 'error.main',
        color: 'error.contrastText',
        typography: 'caption',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {count}
    </Box>
  );
}

function withUnreadContacts(config: typeof navConfig, count: number) {
  const info = unreadBadge(count);
  if (!info) {
    return config;
  }

  return config.map((group) => ({
    ...group,
    items: group.items.map((item) =>
      item.path === PATH_DASHBOARD.contact.list ? { ...item, info } : item
    ),
  }));
}

export function useNavConfig() {
  const { isDirector } = usePermissions();
  const { data } = useGetData<{ count: number }>(
    QueryKey.contactUnreadCount,
    getContactUnreadCount,
    { enabled: !isDirector, refetchOnMount: true, refetchInterval: 20000 }
  );
  const config = withUnreadContacts(withStandaloneShop(navConfig), data?.count ?? 0);

  if (!isDirector) {
    return config;
  }

  return config
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => item.path === PATH_DASHBOARD.transaction.list),
    }))
    .filter((group) => group.items.length > 0);
}

export default navConfig;
