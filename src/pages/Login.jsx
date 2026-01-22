import { useState } from "react";
import { 
  signInWithEmailAndPassword, 
  signInWithPopup, 
  GoogleAuthProvider 
} from "firebase/auth";
import { collection, query, where, getDocs } from "firebase/firestore";
import { auth, db } from "../firebase";
import { useNavigate, Link } from "react-router-dom";
import toast, { Toaster } from 'react-hot-toast';
import { 
  FaEye, FaEyeSlash, FaEnvelope, FaLock, FaGoogle, FaPhone, FaArrowLeft 
} from "react-icons/fa";

// --- Elegant Input Component ---
const InputField = ({ icon: Icon, type, placeholder, value, setValue, required = true, toggleIcon, onToggle }) => (
  <div className="space-y-1 group">
    <div className="relative flex items-center">
      <div className="absolute left-4 text-slate-500 group-focus-within:text-blue-400 transition-colors pointer-events-none">
        <Icon size={18} />
      </div>
      <input 
        type={type} 
        placeholder={placeholder} 
        value={value} 
        onChange={(e) => setValue(e.target.value)} 
        required={required}
        className="w-full bg-slate-950/50 border border-slate-700/80 rounded-xl py-3.5 pl-12 pr-12 text-white placeholder:text-slate-600 focus:border-blue-500 focus:bg-slate-900 focus:ring-1 focus:ring-blue-500 outline-none transition-all text-sm font-medium shadow-inner"
      />
      {toggleIcon && (
        <button 
            type="button"
            onClick={onToggle}
            className="absolute right-4 text-slate-500 hover:text-white transition-colors cursor-pointer"
        >
            {toggleIcon}
        </button>
      )}
    </div>
  </div>
);

const Login = () => {
  const [identifier, setIdentifier] = useState(""); 
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();

  // --- HARDCODED ADMIN CREDENTIALS (FALLBACK) ---
  const ADMIN_EMAIL = "harigudipati66@gmail.com";
  const ADMIN_PHONE = "9347659938";

  // --- NAVIGATION LOGIC ---
  const handleNavigation = (email, phoneInput, isAdminByFirestore = false) => {
    const cleanEmail = email ? email.trim().toLowerCase() : "";
    const cleanPhone = phoneInput ? phoneInput.trim() : "";

    // Check if Hardcoded OR Found in Firestore as Admin
    const isAdmin = isAdminByFirestore || cleanEmail === ADMIN_EMAIL.toLowerCase() || cleanPhone === ADMIN_PHONE;

    if (isAdmin) {
      toast.success("Welcome Admin!");
      navigate("/admin-dashboard");
    } else {
      toast.success("Welcome Back!");
      navigate("/buyer-dashboard");
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    const toastId = toast.loading("Verifying credentials...");

    try {
      let loginEmail = identifier.trim();
      const isPhone = /^\d+$/.test(loginEmail) && loginEmail.length > 6;

      // --- 1. HANDLE MOBILE LOGIN (Lookup Email) ---
      if (isPhone) {
        const q = query(
          collection(db, "adminDetails"), 
          where("mobile", "==", loginEmail) 
        );
        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
            // Check users collection if not in admin
            const userQ = query(collection(db, "users"), where("mobile", "==", loginEmail));
            const userSnapshot = await getDocs(userQ);
            
            if(userSnapshot.empty) throw new Error("Mobile number not found. Please sign up.");
            loginEmail = userSnapshot.docs[0].data().email;
        } else {
            loginEmail = querySnapshot.docs[0].data().email;
        }
      }

      // --- 2. FIREBASE AUTHENTICATION ---
      const userCredential = await signInWithEmailAndPassword(auth, loginEmail, password);
      
      toast.dismiss(toastId);
      
      // Check if user is in adminDetails to determine routing logic better
      const adminCheckQ = query(collection(db, "adminDetails"), where("email", "==", loginEmail));
      const adminCheckSnap = await getDocs(adminCheckQ);
      const isAdminInDB = !adminCheckSnap.empty;

      handleNavigation(userCredential.user.email, isPhone ? identifier : "", isAdminInDB);

    } catch (err) {
      console.error(err);
      toast.error(err.message.replace("Firebase: ", ""), { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  // --- GOOGLE LOGIN HANDLER (FIXED) ---
  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      
      // 1. Check if this Google User is an Admin in Firestore
      const q = query(collection(db, "adminDetails"), where("email", "==", user.email));
      const querySnapshot = await getDocs(q);
      
      const isAdminInDB = !querySnapshot.empty;

      // 2. Navigate based on Database Role OR Hardcoded Email
      handleNavigation(user.email, "", isAdminInDB);
      
    } catch (err) {
      console.error("Google Login Error:", err);
      if (err.code === 'auth/popup-closed-by-user') {
        toast.error("Login cancelled");
      } else if (err.code === 'auth/cancelled-popup-request') {
        // Ignore double clicks
      } else if (err.code === 'auth/popup-blocked') {
        toast.error("Popup blocked. Please allow popups for this site.");
      } else {
        toast.error(err.message || "Google Login Failed");
      }
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 bg-slate-950 relative overflow-hidden font-sans">
      <Toaster position="top-center" />

      {/* --- Ambient Background Effects --- */}
      <div className="absolute top-[-10%] left-[-10%] w-125 h-125 bg-blue-600/20 rounded-full blur-[100px] pointer-events-none animate-pulse"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-100 h-100 bg-purple-600/10 rounded-full blur-[100px] pointer-events-none"></div>

      {/* --- Main Card --- */}
      <div className="w-full max-w-md bg-slate-900/50 backdrop-blur-2xl border border-white/10 shadow-2xl rounded-3xl p-8 sm:p-10 relative z-10 transition-all hover:border-white/20">
        
        {/* Back Link */}
        <Link to="/" className="absolute top-8 left-8 text-slate-500 hover:text-white transition-colors">
            <FaArrowLeft />
        </Link>

        {/* Header */}
        <div className="text-center mb-8 mt-4">
          <h2 className="text-3xl font-bold text-white mb-2 tracking-tight">Welcome Back</h2>
          <p className="text-slate-400 text-sm">Sign in to access your dashboard</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
          
          <InputField 
            icon={identifier && /^\d+$/.test(identifier) ? FaPhone : FaEnvelope} 
            type="text" 
            placeholder="Email Address or Mobile" 
            value={identifier} 
            setValue={setIdentifier} 
          />

          <div>
            <InputField 
                icon={FaLock} 
                type={showPassword ? "text" : "password"} 
                placeholder="Password" 
                value={password} 
                setValue={setPassword} 
                toggleIcon={showPassword ? <FaEyeSlash /> : <FaEye />}
                onToggle={() => setShowPassword(!showPassword)}
            />
            <div className="flex justify-end mt-2">
                <Link to="/forgot-password" className="text-xs text-blue-400 hover:text-blue-300 hover:underline transition-colors font-medium">
                Forgot Password?
                </Link>
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-linear-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-bold text-sm tracking-wide shadow-lg shadow-blue-600/20 transition-all duration-200 transform hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center gap-2"
          >
            {loading ? (
                <>
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>Signing In...</span>
                </>
            ) : "Sign In"}
          </button>
        </form>

        <div className="my-8 flex items-center justify-center space-x-3 text-slate-500 text-xs font-medium uppercase">
          <span className="h-px w-full bg-slate-800"></span>
          <span>Or continue with</span>
          <span className="h-px w-full bg-slate-800"></span>
        </div>

        <button 
          onClick={handleGoogleLogin}
          type="button"
          disabled={loading}
          className="w-full py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-slate-600 text-white text-sm font-semibold transition-all flex items-center justify-center gap-3 group"
        >
          <FaGoogle className="text-red-500 group-hover:scale-110 transition-transform" />
          <span>Google</span>
        </button>

        <div className="mt-8 text-center text-sm text-slate-400">
          Don't have an account? 
          <Link to="/signup" className="text-blue-400 font-bold ml-1.5 hover:text-blue-300 transition-colors">
            Create Account
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;