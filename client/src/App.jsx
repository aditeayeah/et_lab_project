import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar/Navbar.jsx';
import Footer from './components/Footer/Footer.jsx';
import ProtectedRoute from './components/ProtectedRoute/ProtectedRoute.jsx';
import Home from './pages/Home/Home.jsx';
import ListingDetail from './pages/ListingDetail/ListingDetail.jsx';
import Login from './pages/Auth/Login.jsx';
import Register from './pages/Auth/Register.jsx';
import Profile from './pages/Profile/Profile.jsx';
import MyTrips from './pages/MyTrips/MyTrips.jsx';
import MyWishlist from './pages/MyWishlist/MyWishlist.jsx';
import HostDashboard from './pages/HostDashboard/HostDashboard.jsx';
import CreateListing from './pages/CreateListing/CreateListing.jsx';
import EditListing from './pages/CreateListing/EditListing.jsx';
import NotFound from './pages/NotFound/NotFound.jsx';

export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/listings/:id" element={<ListingDetail />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected — any logged-in user */}
        <Route element={<ProtectedRoute />}>
          <Route path="/profile" element={<Profile />} />
          <Route path="/trips" element={<MyTrips />} />
          <Route path="/wishlist" element={<MyWishlist />} />
        </Route>

        {/* Protected — hosts only */}
        <Route element={<ProtectedRoute roles={['host', 'admin']} />}>
          <Route path="/dashboard" element={<HostDashboard />} />
          <Route path="/listings/new" element={<CreateListing />} />
          <Route path="/listings/:id/edit" element={<EditListing />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
    </>
  );
}
