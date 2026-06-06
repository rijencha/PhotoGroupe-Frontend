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
import PhotographersSection from './components/user/booking/PhotographersSection';
import CategoryPage from './pages/user/CategoryPage';
import OAuthCallback from './pages/user/OAuthCallback';
import FollowList from './pages/user/FollowList';
import NotificationsPage from './pages/user/NotificationPage';
import SuperadminDashboard from './pages/admin/SuperadminDashboard';
import ManagePhotographers from './pages/admin/ManagePhotographers';
import PhotographerPins from './pages/admin/PhotographerPins';


function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/oauth2/callback" element={<OAuthCallback />} />
        {/* <Route path="/auth" element={<AuthForm />} /> */}
        {/* User-facing routes */}
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
           <Route path="auth" element={<Home />} />
          <Route path="onboarding" element={<Onboarding />} />
          <Route path="lists" element={<PhotographerList />} />
          <Route path="lists/:photographerId" element={<Profile/>} />
          <Route path="pin/:pinId" element={<PinDetail />} />
          <Route path="explore" element={<Explore/>} /> 
          <Route path="search" element={<SearchResults />} />
          <Route path="profile/:userId" element={<UserProfile />} />
          <Route path="profile/:userId/followers" element={<FollowList />} />
          <Route path="profile/:userId/following" element={<FollowList />} />
          <Route path="top-photographers" element={<PhotographersSection />} />
          <Route path="/category" element={<CategoryPage />} />

          {/* Any logged-in user */}
          <Route path="messages" element={
              <ProtectedRoute>
                <Chat />
              </ProtectedRoute>
            } /> 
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
            <Route path="superDashboard" element={<ProtectedRoute roles={[ROLES.SUPER_ADMIN]}>
                <SuperadminDashboard />
              </ProtectedRoute>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;