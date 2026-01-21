import React, { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from './firebase'; 
import { setUser, logoutUser } from './redux/userSlice'; 

import NavBar from './components/ui/NavBar';
import Footer from './components/ui/Footer';

// Pages & Dashboards
import About from './pages/About';
import Home from "./pages/Home";
import Services from "./pages/Services";
import Contact from "./pages/Contact";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import ForgotPassword from './pages/ForgotPassword';
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsOfService from './pages/TermsOfService';
import FAQ from './pages/FAQ';
import HelpCenter from './pages/HelpCenter';
import AdminDashboard from './dashboards/AdminDashboard'; 
import BuyerDashboard from './dashboards/BuyerDashboard';
import ProfileEdit from './pages/ProfileEdit';
import SubscriptionDetails from './pages/SubscriptionDetails';
import Payment from './pages/Payment';
import OrderSuccess from './pages/OrderSuccess';

const App = () => {
  const location = useLocation();
  const dispatch = useDispatch();

  // 🔒 HARDCODED ADMIN CREDENTIALS
  const ADMIN_EMAIL = "harigudipati66@gmail.com";
  const ADMIN_PHONE = "9347659938";

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          // 1. Fetch User Details from Firestore
          const docRef = doc(db, "adminDetails", user.uid);
          const docSnap = await getDoc(docRef);
          
          let firestoreData = {};
          let userRole = 'buyer';

          if (docSnap.exists()) {
            firestoreData = docSnap.data();
            
            // 2. CHECK IF ADMIN (Email OR Phone)
            if (
              user.email === ADMIN_EMAIL || 
              (firestoreData.mobile && firestoreData.mobile === ADMIN_PHONE)
            ) {
              userRole = 'admin';
            }
          } else {
            // Fallback: Check email even if firestore doc is missing
            if (user.email === ADMIN_EMAIL) {
               userRole = 'admin';
            }
          }

          // 3. Dispatch to Global Redux Store
          dispatch(setUser({
            currentUser: { uid: user.uid, email: user.email },
            userData: firestoreData, // Contains profileImage, firstName
            role: userRole
          }));

        } catch (error) {
          console.error("Error fetching user data:", error);
        }
      } else {
        // User is logged out
        dispatch(logoutUser());
      }
    });

    return () => unsubscribe();
  }, [dispatch]);

  // Hide NavBar on Dashboards
  const isDashboardRoute = 
    location.pathname.startsWith('/admin-dashboard') || 
    location.pathname.startsWith('/buyer-dashboard');

  return (
    <>
         <NavBar /> 
      
      <Routes>
        <Route path='/' element={<Home />} />
        <Route path='/services' element={<Services />} />
        <Route path='/about' element={<About />} />
        <Route path='/contact' element={<Contact />} />
        
        {/* Auth Routes */}
        <Route path='/login' element={<Login />} />
        <Route path='/signup' element={<Signup />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path='/profile-edit' element={<ProfileEdit/>}/>
        
        {/* Dashboard Routes */}
        <Route path='/admin-dashboard' element={<AdminDashboard />} />
        <Route path='/buyer-dashboard' element={<BuyerDashboard />} />
        <Route path="/subscription-details" element={<SubscriptionDetails />} />
        <Route path="/payment" element={<Payment />} />
        <Route path="/order-success" element={<OrderSuccess />} />

        {/* Legal & Help */}
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/terms" element={<TermsOfService />} />
        <Route path="/faq" element={<FAQ />} />
        <Route path="/help" element={<HelpCenter />} />
      </Routes>

         <Footer /> 
    </>
  );
}

export default App;