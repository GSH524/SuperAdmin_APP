import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FaBars,
  FaTimes,
  FaUserCircle,
  FaSignOutAlt,
  FaThLarge,
  FaBell,
  FaUserEdit,
  FaChevronRight,
  FaCreditCard,
  FaReceipt
} from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";
import { auth, db } from "../../firebase";
import { signOut } from "firebase/auth";
import { collection, query, orderBy, onSnapshot, where, limit } from "firebase/firestore";
import toast, { Toaster } from "react-hot-toast";
import { useSelector, useDispatch } from 'react-redux';
import { logoutUser } from '../../redux/userSlice';

const NavBar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);

  const profileRef = useRef(null);
  const notificationRef = useRef(null);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { currentUser, userData, role } = useSelector((state) => state.user);

  // Close dropdowns on outside click
  useEffect(() => {
    const close = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
      if (notificationRef.current && !notificationRef.current.contains(e.target)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  // --- Real-time Notification Listener (Dual Logic) ---
  useEffect(() => {
    if (currentUser) {
      let q;
      const paymentsRef = collection(db, "subscribed_payments");

      if (role === 'admin') {
        // Admin sees ALL successful payments
        q = query(
          paymentsRef,
          where("status", "==", "succeeded"),
          orderBy("purchasedAt", "desc"),
          limit(10)
        );
      } else {
        // Buyer sees ONLY their own payments
        q = query(
          paymentsRef,
          where("email", "==", currentUser.email),
          orderBy("purchasedAt", "desc"),
          limit(5)
        );
      }

      const unsubscribe = onSnapshot(q, (snapshot) => {
        const newNotifs = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setNotifications(newNotifs);
        // Simple unread count logic (in production, use a separate 'read' field)
        setUnreadCount(newNotifs.length); 
      }, (error) => {
        console.error("Notification Error:", error);
      });

      return () => unsubscribe();
    }
  }, [currentUser, role]);

  const dashboardPath = role === 'admin' ? "/admin-dashboard" : "/buyer-dashboard";

  const handleLogout = async () => {
    try {
      await signOut(auth);
      dispatch(logoutUser());
      toast.success("Logged out");
      navigate("/");
      setProfileOpen(false);
      setMenuOpen(false);
    } catch {
      toast.error("Logout failed");
    }
  };

  const displayName = userData?.firstName 
    ? `${userData.firstName} ${userData.lastName || ''}` 
    : currentUser?.email?.split('@')[0];

  // Mobile Menu Animation Variants
  const menuVariants = {
    hidden: { opacity: 0, height: 0 },
    visible: { 
      opacity: 1, 
      height: "auto",
      transition: { duration: 0.3, ease: "easeInOut" }
    },
    exit: { 
      opacity: 0, 
      height: 0,
      transition: { duration: 0.2, ease: "easeInOut" }
    }
  };

  return (
    <nav className="sticky top-0 z-50 bg-slate-950/80 backdrop-blur-md border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 h-16 flex justify-between items-center">

        {/* LOGO */}
        <Link to="/" className="text-2xl font-bold bg-linear-to-r from-blue-400 to-blue-600 bg-clip-text text-transparent z-50">
          GSH Services
        </Link>

        {/* --- DESKTOP NAVIGATION --- */}
        <div className="hidden md:flex gap-8 text-sm font-medium">
          {["Home", "Services", "About", "Contact"].map((item) => (
            <Link
              key={item}
              to={`/${item.toLowerCase() === "home" ? "" : item.toLowerCase()}`}
              className="text-slate-300 hover:text-white transition relative group"
            >
              {item}
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-blue-500 transition-all group-hover:w-full"></span>
            </Link>
          ))}
        </div>

        {/* --- DESKTOP RIGHT SECTION --- */}
        <div className="hidden md:flex items-center gap-4">
          {!currentUser ? (
            <button onClick={() => navigate("/login")} className="text-slate-300 hover:text-white transition" title="Login">
              <FaUserCircle size={32} />
            </button>
          ) : (
            <>
              {/* Notification Bell (Visible for Both Roles) */}
              <div className="relative" ref={notificationRef}>
                <button 
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="relative text-slate-300 hover:text-white transition p-2" 
                  title="Notifications"
                >
                  <FaBell size={20} />
                  {unreadCount > 0 && (
                    <span className="absolute top-0 right-0 w-4 h-4 bg-red-500 rounded-full text-[10px] flex items-center justify-center text-white font-bold animate-pulse">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>

                <AnimatePresence>
                  {showNotifications && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="absolute right-0 mt-3 w-80 bg-slate-900 border border-white/10 rounded-2xl shadow-xl overflow-hidden z-50 max-h-96 overflow-y-auto"
                    >
                       <div className="px-4 py-3 border-b border-white/10 flex justify-between items-center bg-slate-900 sticky top-0 z-10">
                        <h4 className="font-bold text-white text-sm">Notifications</h4>
                        <span className="text-xs text-blue-400 cursor-pointer hover:underline" onClick={() => setUnreadCount(0)}>Clear</span>
                      </div>
                      {notifications.length === 0 ? (
                        <div className="p-6 text-center text-slate-500 text-sm">No new notifications</div>
                      ) : (
                        <div className="divide-y divide-white/5">
                          {notifications.map((notif) => (
                            <div key={notif.id} className="p-4 hover:bg-white/5 transition cursor-pointer" onClick={() => { navigate(dashboardPath); setShowNotifications(false); }}>
                              <div className="flex items-start gap-3">
                                <div className={`p-2 rounded-full shrink-0 ${role === 'admin' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-blue-500/20 text-blue-400'}`}>
                                    {role === 'admin' ? <FaCreditCard size={12} /> : <FaReceipt size={12} />}
                                </div>
                                <div>
                                    <p className="text-sm text-white font-medium">
                                        {role === 'admin' 
                                            ? `${notif.customerName} subscribed to ${notif.planName}` 
                                            : `Payment successful for ${notif.planName}`
                                        }
                                    </p>
                                    <p className="text-xs text-slate-400 mt-1">
                                        ₹{notif.amount} • {notif.purchasedAt?.seconds ? new Date(notif.purchasedAt.seconds * 1000).toLocaleDateString() : 'Just now'}
                                    </p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Profile Dropdown */}
              <div className="relative" ref={profileRef}>
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="w-10 h-10 rounded-full overflow-hidden border-2 border-blue-500/60 bg-slate-800 flex items-center justify-center hover:border-blue-400 transition"
                >
                  {userData?.profileImage ? (
                    <img src={userData.profileImage} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    <FaUserCircle className="w-full h-full text-slate-400" />
                  )}
                </button>

                <AnimatePresence>
                  {profileOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute right-0 mt-3 w-64 bg-slate-900 border border-white/10 rounded-2xl shadow-xl overflow-hidden z-50"
                    >
                      <div className="px-4 py-4 border-b border-white/10 bg-linear-to-br from-slate-800 to-slate-900">
                        <p className="text-white font-semibold text-sm truncate">{displayName}</p>
                        <p className="text-slate-400 text-xs truncate">{currentUser.email}</p>
                        <span className={`inline-block mt-2 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                          role === 'admin' ? "bg-purple-500/20 text-purple-300" : "bg-emerald-500/20 text-emerald-300"
                        }`}>
                          {role === 'admin' ? "Administrator" : "Buyer Account"}
                        </span>
                      </div>
                      <div className="p-1">
                        <button onClick={() => { navigate(dashboardPath); setProfileOpen(false); }} className="w-full flex items-center gap-3 px-3 py-2 text-sm text-slate-300 hover:bg-white/5 rounded-lg transition">
                          <FaThLarge className="text-blue-400" /> Dashboard
                        </button>
                        <button onClick={() => { navigate("/profile-edit"); setProfileOpen(false); }} className="w-full flex items-center gap-3 px-3 py-2 text-sm text-slate-300 hover:bg-white/5 rounded-lg transition">
                          <FaUserEdit className="text-blue-400" /> Edit Profile
                        </button>
                        <div className="h-px bg-white/5 my-1"></div>
                        <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 rounded-lg transition">
                          <FaSignOutAlt /> Logout
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </>
          )}
        </div>

        {/* --- MOBILE MENU TOGGLE --- */}
        <div className="flex md:hidden items-center gap-4">
            {/* Mobile Notification Bell */}
            {currentUser && (
                <button 
                    onClick={() => {
                        navigate(dashboardPath); 
                        toast("Check Dashboard for details", { icon: '🔔', style: { borderRadius: '10px', background: '#333', color: '#fff' }});
                    }}
                    className="relative text-slate-300 p-2"
                >
                    <FaBell size={22} />
                    {unreadCount > 0 && (
                        <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse"></span>
                    )}
                </button>
            )}
            
            <button className="text-slate-300 hover:text-white transition p-1" onClick={() => setMenuOpen(!menuOpen)}>
                {menuOpen ? <FaTimes size={26} /> : <FaBars size={26} />}
            </button>
        </div>
      </div>

      {/* --- MOBILE MENU OVERLAY --- */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            variants={menuVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="md:hidden bg-slate-900/95 backdrop-blur-xl border-b border-white/10 overflow-hidden absolute w-full left-0 top-16 shadow-2xl z-40"
          >
            <div className="flex flex-col p-4 space-y-4 pb-8">
              
              {/* User Info Card (Mobile) */}
              {currentUser && (
                <div className="flex items-center gap-3 p-4 bg-linear-to-r from-white/5 to-transparent rounded-2xl border border-white/5 mb-2">
                   <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-blue-500/50 bg-slate-800 shadow-lg">
                    {userData?.profileImage ? (
                      <img src={userData.profileImage} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                      <FaUserCircle className="w-full h-full text-slate-400" />
                    )}
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <p className="text-white font-bold text-sm truncate">{displayName}</p>
                    <p className="text-slate-400 text-xs truncate">{currentUser.email}</p>
                    <div className="flex items-center gap-2 mt-1">
                        <span className={`w-2 h-2 rounded-full ${role === 'admin' ? 'bg-purple-500' : 'bg-emerald-500'}`}></span>
                        <span className="text-[10px] text-slate-300 uppercase tracking-wide">{role === 'admin' ? 'Admin' : 'Buyer'}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Navigation Links */}
              <div className="space-y-2">
                {["Home", "Services", "About", "Contact"].map((item) => (
                  <Link
                    key={item}
                    to={`/${item.toLowerCase() === "home" ? "" : item.toLowerCase()}`}
                    onClick={() => setMenuOpen(false)}
                    // Removed 'block' to resolve conflict with 'flex'
                    className="flex justify-between items-center px-4 py-3.5 text-slate-300 hover:text-white hover:bg-white/5 rounded-xl transition text-base font-medium"
                  >
                    {item}
                    <FaChevronRight className="text-xs text-slate-600" />
                  </Link>
                ))}
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-white/10 space-y-3">
                {!currentUser ? (
                  <button 
                    onClick={() => { navigate("/login"); setMenuOpen(false); }} 
                    className="w-full py-4 bg-linear-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl font-bold transition shadow-lg shadow-blue-500/20"
                  >
                    Login / Sign Up
                  </button>
                ) : (
                  <>
                    <button 
                      onClick={() => { navigate(dashboardPath); setMenuOpen(false); }} 
                      className="w-full flex items-center justify-between px-4 py-3.5 text-slate-200 bg-slate-800/50 hover:bg-slate-800 rounded-xl transition border border-white/5"
                    >
                      <span className="flex items-center gap-3"><FaThLarge className="text-blue-400"/> Dashboard</span>
                    </button>
                    
                    <button 
                      onClick={() => { navigate("/profile-edit"); setMenuOpen(false); }} 
                      className="w-full flex items-center justify-between px-4 py-3.5 text-slate-200 bg-slate-800/50 hover:bg-slate-800 rounded-xl transition border border-white/5"
                    >
                      <span className="flex items-center gap-3"><FaUserEdit className="text-emerald-400"/> Edit Profile</span>
                    </button>

                    <button 
                      onClick={handleLogout} 
                      className="w-full flex items-center justify-center gap-2 px-4 py-3.5 mt-2 text-red-400 border border-red-500/20 hover:bg-red-500/10 rounded-xl transition font-medium"
                    >
                      <FaSignOutAlt /> Sign Out
                    </button>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default NavBar;