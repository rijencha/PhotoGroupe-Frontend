import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ROLES } from './constants/roles';

// Guard
import ProtectedRoute from './routes/ProtectedRoute';
// Import Layouts
import Layout from './pages/user/Layout';
import AdminLayout from './pages/admin/AdminLayout';

// Import Pages
import Home from './pages/user/Home';
import Onboarding from './pages/user/Onboarding';
import Dashboard from './pages/admin/Dashboard';
import PinDetail from './pages/user/PinDetail';
import EditPin from './pages/user/EditPin';
import ManagePins from './pages/admin/ManagePins'; 
import Explore from './pages/user/Explore';
import SearchResults from './pages/user/SearchResults';
import UserProfile from './pages/user/UserProfile';
import Chat from './pages/user/Chat';
import ManageCategories from './pages/admin/ManageCategories';
import ManageUsers from './pages/admin/ManageUsers';
import ViewUser from './pages/admin/ViewUser';
import PhotographerOnboarding from './components/photographer/onboarding/PhotographerOnboarding';
import PhotographerDashboard from './pages/photographer/PhotoDashboard';
import NotFound from './pages/NotFound';
import AuthForm from './components/user/auth/AuthTabs';

import Profile from './components/user/booking/Profile';
import PhotographerList from './pages/user/PhotographerList';
import CategoryPage from './pages/user/CategoryPage';
import OAuthCallback from './pages/user/OAuthCallback';
import FollowList from './pages/user/FollowList';
import NotificationsPage from './pages/user/NotificationPage';
import SuperadminDashboard from './pages/admin/SuperadminDashboard';
import ManagePhotographers from './pages/admin/ManagePhotographers';
import PhotographerPins from './pages/admin/PhotographerPins';
import Payment from './pages/user/payment';
import EsewaSuccess from './pages/user/EsewaSuccess';
import EsewaFailure from './pages/user/EsewaFailure';
import PhotographerBooking from './pages/photographer/PhotographerBooking';
import Portfolio from './pages/photographer/Portfolio';
import PhotographerAnalytics from './pages/photographer/PhotographerAnalytics';
import ForgotPassword from './components/user/auth/ForgotPassword';
import BookNow from './pages/user/Booknow';
import WorkshopDetail from './components/photographer/events/WorkshopDetail';
import MyBookings from './pages/user/MyBookings';
import PackageManager from './components/photographer/booking/PackageManager;';
import EventDetail from './pages/user/EventDetail';
import PhotographerWorkshop from './pages/photographer/PhotographerWorkshop';
import WorkshopParticipants from './components/photographer/events/WorkshopParticipants';
import Withdrawal from './pages/photographer/Earning';
import Earning from './pages/photographer/Earning';
import Setting from './pages/user/Setting';
import Account from './components/setting/Account';
import BecomePhotographer from './components/setting/BecomePhotographer';
import ManageContent from './components/setting/ManageContent';
import Promotion from './components/setting/Promotion';
import Restrict from './components/setting/restrict';
import ColorTheme from './components/setting/ColorTheme';
import CreateAdmin from './pages/admin/CreateAdmin';
import BannedUsers from './pages/admin/BannedUsers';
import AdsRevenueOverview from './components/admin/adsmgmt/AdsRevenueOverview';
import Banner from './pages/admin/ads/Banner';
import Boost from './pages/admin/ads/Boost';
import RequestWithdrawal from './pages/admin/RequestWithdrawal';
import EventManagement from './pages/admin/EventManagement/EventManagement';
// import BookingList from './pages/admin/booking&workshop/BookingManagement';
// import WorkshopList from './pages/admin/booking&workshop/WorkshopManagement';
import Report from './pages/admin/Report';
import BookingManagement from './pages/admin/booking&workshop/BookingManagement';
import WorkshopManagement from './pages/admin/booking&workshop/WorkshopManagement';
import AboutUs from './pages/Aboutus';
import ExplorePin from './pages/ExplorePin';
import LandingHome from './pages/user/LandingHome';
import RootIndex from './pages/user/RootIndex';


function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/about" element={<AboutUs />} />
       
        <Route path="/oauth2/callback" element={<OAuthCallback />} />
        {/* <Route path="/forgot-password" element={<ForgotPassword />} /> */}
        <Route path="/payment/esewa" element={<Payment/>} />
          <Route path="/payment/esewa/success" element={<EsewaSuccess />} />
          <Route path="/payment/esewa/failure" element={<EsewaFailure />} />
        {/* <Route path="/auth" element={<AuthForm />} /> */}
        {/* User-facing routes */}
        <Route path="/" element={<Layout />}>
          <Route index element={<RootIndex />} />
            <Route path="auth" element={<Home />} />
            <Route path="auth" element={<RootIndex />} />
          <Route path="onboarding" element={<Onboarding />} />
          <Route path="lists" element={<PhotographerList />} />
          <Route path="lists/:photographerId" element={<Profile/>} />
          <Route path="pin/:pinId" element={<PinDetail />} />
          <Route path="explore" element={<Explore/>} /> 
          <Route path="search" element={<SearchResults />} />
          <Route path="profile/:userId" element={<UserProfile />} />
          <Route path="profile/:userId/followers" element={<FollowList />} />
          <Route path="profile/:userId/following" element={<FollowList />} />
          <Route path="top-photographers" element={<BookNow />} />
          <Route path="/category" element={<CategoryPage />} />
          <Route path="workshops/:id" element={<WorkshopDetail />} />
          <Route path="/settings" element={<Setting />}>
            <Route path="account" element={<Account />} />
            <Route path="upgrade" element={<BecomePhotographer />} />
            <Route path="manage-content" element={<ManageContent />} />
            <Route path="promotion" element={<Promotion />} />
            <Route path="restrict" element={<Restrict />} />
            <Route path="color-theme" element={<ColorTheme />} />
          </Route>
          

          {/* Any logged-in user */}
          <Route path="messages" element={
              <ProtectedRoute>
                <Chat />
              </ProtectedRoute>
            } /> 

            <Route path="/events/:eventId" element={
              <ProtectedRoute>
                <EventDetail />
              </ProtectedRoute>
            } /> 

            <Route path="/bookings" element={
              <ProtectedRoute>
                <MyBookings />
              </ProtectedRoute>} />
          <Route path="messages/:otherUserId" element={
              <ProtectedRoute>
                <Chat />
              </ProtectedRoute>
            } /> 
          <Route path="notifications" element={
              <ProtectedRoute>
                <NotificationsPage />
              </ProtectedRoute>
            } />
          <Route path="pin/:pinId/edit" element={
              <ProtectedRoute>
                <EditPin />
              </ProtectedRoute>
            }/>

          {/* //phoytographer routes */}
          <Route path="onboarding/photographer" element={<ProtectedRoute roles={[ROLES.PHOTOGRAPHER]}>
                <PhotographerOnboarding />
              </ProtectedRoute>} />
          <Route path="dashboard" element={<ProtectedRoute roles={[ROLES.PHOTOGRAPHER]}>
                <PhotographerDashboard />
              </ProtectedRoute>} />
          <Route path="dashboard/bookings" element={<ProtectedRoute roles={[ROLES.PHOTOGRAPHER]}>
                <PhotographerBooking />
              </ProtectedRoute>} />
         <Route path="/bookings/packages" element={<ProtectedRoute roles={[ROLES.PHOTOGRAPHER]}>
                <PackageManager />
              </ProtectedRoute>} />
          <Route path="dashboard/portfolio" element={<ProtectedRoute roles={[ROLES.PHOTOGRAPHER]}>
                <Portfolio />
              </ProtectedRoute>} />
          <Route path="dashboard/analytics" element={<ProtectedRoute roles={[ROLES.PHOTOGRAPHER]}>
                <PhotographerAnalytics />
              </ProtectedRoute>} />
          <Route path="dashboard/workshops" element={<ProtectedRoute roles={[ROLES.PHOTOGRAPHER]}>
                <PhotographerWorkshop />
              </ProtectedRoute>} />
          <Route path="dashboard/earnings" element={<ProtectedRoute roles={[ROLES.PHOTOGRAPHER]}>
                <Earning />
              </ProtectedRoute>} />
          <Route path="/photographer/workshops/:id/participants" element={<ProtectedRoute roles={[ROLES.PHOTOGRAPHER]}>
                <WorkshopParticipants />
              </ProtectedRoute>} />
          
          {/* //*** */ }

          <Route path="*" element={<NotFound />} />
        </Route>

        

        {/* Admin routes */}
        <Route path="/admin" element={
          <ProtectedRoute roles={[ROLES.ADMIN, ROLES.SUPER_ADMIN]}>
          <AdminLayout />
          </ProtectedRoute>}>
            <Route index element={<Dashboard />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="pins" element={<ManagePins />} /> 
            <Route path="categories" element={<ManageCategories />} />
            <Route path="users" element={<ManageUsers />} />
            <Route path="user/:userId" element={<ViewUser />} />
            <Route path="photographers" element={<ManagePhotographers />} />
            <Route path="/admin/photographers/:photographerId/pins" element={<PhotographerPins />} />
            <Route path="/admin/users/:photographerId/pins" element={<PhotographerPins />} />
            <Route path="ads" element={<AdsRevenueOverview />} />
            <Route path="ads/banners" element={<Banner />} />
            <Route path="ads/boosts" element={<Boost />} />
            <Route path="withdrawals" element={<RequestWithdrawal />} /> 
            <Route path="reports" element={<Report />} /> 
            <Route path="/admin/users/events" element={<EventManagement />} />
            <Route path="/admin/photographers/bookings" element={<BookingManagement />} />
            <Route path="/admin/photographers/workshops" element={<WorkshopManagement />} />

            {/* superadmin */}
            <Route path="superDashboard" element={<ProtectedRoute roles={[ROLES.SUPER_ADMIN]}>
                <SuperadminDashboard />
              </ProtectedRoute>} />
            <Route path="create-admin" element={<ProtectedRoute roles={[ROLES.SUPER_ADMIN]}>
                <CreateAdmin />
              </ProtectedRoute>} />
            <Route path="banned-users" element={<ProtectedRoute roles={[ROLES.SUPER_ADMIN]}>
                <BannedUsers />
              </ProtectedRoute>} />

            <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;