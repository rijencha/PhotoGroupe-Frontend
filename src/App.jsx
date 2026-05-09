import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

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
import Friends from './pages/user/Friends';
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


function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/auth" element={<AuthForm />} />
        {/* User-facing routes */}
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="onboarding" element={<Onboarding />} />
          <Route path="lists" element={<PhotographerList />} />
          <Route path="lists/:photographerId" element={<Profile/>} />
          {/* //phoytographer routes */}
          <Route path="onboarding/photographer" element={<PhotographerOnboarding />} />
          <Route path="dashboard" element={<PhotographerDashboard />} />
          {/* //*** */ }
          <Route path="pin/:pinId" element={<PinDetail />} />
          <Route path="pin/:pinId/edit" element={<EditPin />} />
          <Route path="explore" element={<Explore/>} /> 
          <Route path="search" element={<SearchResults />} />
          <Route path="profile/:userId" element={<UserProfile />} />
          <Route path="friends" element={<Friends />} />
          <Route path="messages/:otherUserId" element={<Chat />} /> 
          <Route path="*" element={<NotFound />} />
        </Route>

        {/* Admin routes */}
        <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<Dashboard />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="pins" element={<ManagePins />} /> 
            <Route path="categories" element={<ManageCategories />} />
            <Route path="users" element={<ManageUsers />} />
            <Route path="user/:userId" element={<ViewUser />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;