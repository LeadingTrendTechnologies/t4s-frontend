import { Suspense, lazy, ElementType } from 'react';
import { Navigate, useRoutes, useLocation } from 'react-router';
import useAuth from '../hooks/useAuth';
import MainLayout from '../layouts/main';
import DashboardLayout from '../layouts/dashboard';
import LogoOnlyLayout from '../layouts/LogoOnlyLayout';
import GuestGuard from '../guards/GuestGuard';
import AuthGuard from '../guards/AuthGuard';
import AdminAccessGuard from '../guards/AdminAccessGuard';
import { PATH_AFTER_LOGIN } from '../config';
import LoadingScreen from '../components/LoadingScreen';

const Loadable = (Component: ElementType) => (props: any) => {
  const { pathname } = useLocation();
  const { isAuthenticated } = useAuth();

  const isDashboard = pathname.includes('/admin') && isAuthenticated;

  return (
    <Suspense fallback={<LoadingScreen isDashboard={isDashboard} />}>
      <Component {...props} />
    </Suspense>
  );
};

export default function Router() {
  return useRoutes([
    // Admin Routes
    {
      path: 'admin',
      element: (
        <AuthGuard>
          <AdminAccessGuard>
            <DashboardLayout />
          </AdminAccessGuard>
        </AuthGuard>
      ),
      children: [
        { element: <Navigate to={PATH_AFTER_LOGIN} replace />, index: true },
        { path: 'dashboard', element: <GeneralApp /> },
        { path: 'reports', element: <Reports /> },
        { path: 'settings', element: <Settings /> },
        { path: 'reservation', element: <ReservationList /> },

        {
          path: 'shopper',
          children: [
            { element: <Navigate to="/admin/shopper/list" replace />, index: true },
            { path: 'list', element: <ShopperList /> },
            { path: 'new', element: <ShopperCreate /> },
            { path: ':userId/edit', element: <ShopperCreate /> },
          ],
        },
        {
          path: 'transaction',
          children: [
            { element: <Navigate to="/admin/transaction/list" replace />, index: true },
            { path: 'list', element: <TransactionList /> },
            { path: ':id', element: <ModifyTransaction /> },
            { path: 'new', element: <ModifyTransaction /> },
          ],
        },
        {
          path: 'inventory',
          children: [
            { element: <Navigate to="/admin/inventory/list" replace />, index: true },
            { path: 'list', element: <InventoryList /> },
            { path: ':id', element: <ModifyInventory /> },
            { path: 'new', element: <ModifyInventory /> },
          ],
        },
        {
          path: 'calendar',
          children: [
            { element: <Calendar />, index: true },
            { path: 'event/new', element: <ModifyEvent /> },
            { path: 'event/:id', element: <ModifyEvent /> },
          ],
        },
        {
          path: 'user',
          children: [
            { element: <Navigate to="/admin/user/list" replace />, index: true },
            { path: 'list', element: <UserList /> },
            { path: 'new', element: <UserEdit /> },
            { path: ':username/edit', element: <UserEdit /> },
          ],
        },
        {
          path: 'school',
          children: [
            { element: <Navigate to="/admin/school/list" replace />, index: true },
            { path: 'list', element: <SchoolList /> },
            { path: 'new', element: <SchoolEdit /> },
            { path: ':id/edit', element: <SchoolEdit /> },
          ],
        },
        {
          path: 'contact',
          children: [
            { element: <Navigate to="/admin/contact/list" replace />, index: true },
            { path: 'list', element: <ContactList /> },
            { path: ':id', element: <ContactDetail /> },
          ],
        },
      ],
    },

    // Public Routes
    {
      path: '*',
      element: <LogoOnlyLayout />,
      children: [
        { path: 'coming-soon', element: <ComingSoon /> },
        { path: 'maintenance', element: <Maintenance /> },
        { path: '500', element: <Page500 /> },
        { path: '404', element: <NotFound /> },
        { path: '*', element: <Navigate to="/404" replace /> },
      ],
    },
    {
      path: '/',
      element: <MainLayout />,
      children: [
        { element: <HomePage />, index: true },
        { path: 'inventory', element: <Inventory /> },
        { path: 'reservation', element: <Reservation /> },
        { path: 'shop', element: <Shopping /> },
        { path: 'reserve/:eventId', element: <ReserveSpot /> },
        { path: 'shopper-reservations/:id', element: <ReservationInfo /> },
        { path: 'checkout-success', element: <CheckoutSuccess /> },
        { path: 'contact-us', element: <Contact /> },
        { path: 'faqs', element: <Faqs /> },
        { path: 'privacy-policy', element: <PrivacyPolicy /> },
        { path: 'terms-of-service', element: <TermsOfService /> },
        { path: 'refund-policy', element: <RefundPolicy /> },
        { path: 'cookie-policy', element: <CookiePolicy /> },
        { path: 'data-deletion', element: <DataDeletion /> },
        {
          path: 'login',
          element: (
            <GuestGuard>
              <Login />
            </GuestGuard>
          ),
        },
      ],
    },
    { path: '*', element: <Navigate to="/404" replace /> },
  ]);
}

const Login = Loadable(lazy(() => import('../pages/login')));
const Contact = Loadable(lazy(() => import('../pages/public/contact')));
const PrivacyPolicy = Loadable(lazy(() => import('../pages/PrivacyPolicy')));
const TermsOfService = Loadable(lazy(() => import('../pages/legal/TermsOfService')));
const RefundPolicy = Loadable(lazy(() => import('../pages/legal/RefundPolicy')));
const CookiePolicy = Loadable(lazy(() => import('../pages/legal/CookiePolicy')));
const DataDeletion = Loadable(lazy(() => import('../pages/legal/DataDeletion')));

// GENERAL
const GeneralApp = Loadable(lazy(() => import('../pages/admin/dashboard')));
const Reports = Loadable(lazy(() => import('../pages/admin/reports')));
const Settings = Loadable(lazy(() => import('../pages/admin/settings')));
const ReservationList = Loadable(lazy(() => import('../pages/admin/reservationList')));

// TRANSACTIONS
const TransactionList = Loadable(lazy(() => import('../pages/admin/transactionList')));
const ModifyTransaction = Loadable(lazy(() => import('../pages/admin/modifyTransaction')));

// INVENTORY
const InventoryList = Loadable(lazy(() => import('../pages/admin/inventory')));
const ModifyInventory = Loadable(lazy(() => import('../pages/admin/modifyItem')));

// USER
const ShopperList = Loadable(lazy(() => import('../pages/admin/shopperList')));
const ShopperCreate = Loadable(lazy(() => import('../pages/admin/modifyShopper')));
const UserList = Loadable(lazy(() => import('../pages/admin/userList')));
const UserEdit = Loadable(lazy(() => import('../pages/admin/modifyUser')));
const SchoolList = Loadable(lazy(() => import('../pages/admin/schoolList')));
const SchoolEdit = Loadable(lazy(() => import('../pages/admin/modifySchool')));
const ContactList = Loadable(lazy(() => import('../pages/admin/contactList')));
const ContactDetail = Loadable(lazy(() => import('../pages/admin/contactDetail')));

// APP
const Calendar = Loadable(lazy(() => import('../pages/admin/calendar')));
const ModifyEvent = Loadable(lazy(() => import('../pages/admin/modifyEvent')));

// MAIN
const HomePage = Loadable(lazy(() => import('../pages/public/home')));
const Reservation = Loadable(lazy(() => import('../pages/public/reservation')));
const Inventory = Loadable(lazy(() => import('../pages/public/inventory')));
const Shopping = Loadable(lazy(() => import('../pages/public/shopping')));
const ReserveSpot = Loadable(lazy(() => import('../pages/public/reserveSpot')));
const ReservationInfo = Loadable(lazy(() => import('../pages/public/reservationInfo')));
const CheckoutSuccess = Loadable(lazy(() => import('../pages/public/checkoutSuccess')));
const Faqs = Loadable(lazy(() => import('../pages/public/faqs')));
const ComingSoon = Loadable(lazy(() => import('../pages/ComingSoon')));
const Maintenance = Loadable(lazy(() => import('../pages/Maintenance')));
const Page500 = Loadable(lazy(() => import('../pages/Page500')));
const NotFound = Loadable(lazy(() => import('../pages/Page404')));
