// ----------------------------------------------------------------------

export function path(root: string, sublink: string) {
  return `${root}${sublink}`;
}

export const ROOTS_AUTH = '/auth';
export const ROOTS_DASHBOARD = '/admin';

// ----------------------------------------------------------------------

export const PATH_AUTH = {
  root: ROOTS_AUTH,
  login: '/login',
};

export const PATH_PAGE = {
  inventory: '/inventory',
  reservation: '/reservation',
  shop: '/shop',
  reserve: '/reserve',
  checkoutSuccess: '/checkout-success',
  contact: '/contact-us',
  faqs: '/faqs',
  page404: '/404',
  privacy: '/privacy-policy',
  terms: '/terms-of-service',
  refund: '/refund-policy',
  cookiePolicy: '/cookie-policy',
  dataDeletion: '/data-deletion',
};

export const PATH_DASHBOARD = {
  root: ROOTS_DASHBOARD,
  general: {
    app: path(ROOTS_DASHBOARD, '/dashboard'),
    reports: path(ROOTS_DASHBOARD, '/reports'),
    settings: path(ROOTS_DASHBOARD, '/settings'),
  },
  calendar: {
    root: path(ROOTS_DASHBOARD, '/calendar'),
    event: path(ROOTS_DASHBOARD, '/calendar/event'),
    new: path(ROOTS_DASHBOARD, '/calendar/event/new'),
  },
  shopper: {
    root: path(ROOTS_DASHBOARD, '/shopper'),
    new: path(ROOTS_DASHBOARD, '/shopper/new'),
    list: path(ROOTS_DASHBOARD, '/shopper/list'),
    edit: (shopperId: string) => path(ROOTS_DASHBOARD, `/shopper/${shopperId}/edit`),
  },
  transaction: {
    root: path(ROOTS_DASHBOARD, '/transaction'),
    list: path(ROOTS_DASHBOARD, '/transaction/list'),
    new: path(ROOTS_DASHBOARD, '/transaction/new'),
  },
  inventory: {
    root: path(ROOTS_DASHBOARD, '/inventory'),
    list: path(ROOTS_DASHBOARD, '/inventory/list'),
    new: path(ROOTS_DASHBOARD, '/inventory/new'),
  },
  reservation: {
    root: path(ROOTS_DASHBOARD, '/reservation'),
  },
  user: {
    root: path(ROOTS_DASHBOARD, '/user'),
    list: path(ROOTS_DASHBOARD, '/user/list'),
    new: path(ROOTS_DASHBOARD, '/user/new'),
    edit: (username: string) => path(ROOTS_DASHBOARD, `/user/${encodeURIComponent(username)}/edit`),
  },
  school: {
    root: path(ROOTS_DASHBOARD, '/school'),
    list: path(ROOTS_DASHBOARD, '/school/list'),
    new: path(ROOTS_DASHBOARD, '/school/new'),
    edit: (schoolId: string) => path(ROOTS_DASHBOARD, `/school/${encodeURIComponent(schoolId)}/edit`),
  },
  contact: {
    root: path(ROOTS_DASHBOARD, '/contact'),
    list: path(ROOTS_DASHBOARD, '/contact/list'),
    view: (contactId: string) => path(ROOTS_DASHBOARD, `/contact/${encodeURIComponent(contactId)}`),
  },
};
