import { useState } from "react";
// 1. Import signOut here
import { createUserWithEmailAndPassword, signOut } from "firebase/auth"; 
import { setDoc, doc, collection, query, where, getDocs } from "firebase/firestore";
import { auth, db } from "../firebase";
import { useNavigate, Link } from "react-router-dom";
import toast, { Toaster } from 'react-hot-toast';
import { 
  FaEye, FaEyeSlash, FaUser, FaEnvelope, FaPhone, 
  FaMapMarkerAlt, FaLock, FaCamera, FaGlobe, FaBuilding,
  FaStore, FaArrowLeft 
} from "react-icons/fa";

// --- Elegant Input Component ---
const InputField = ({ 
  icon: Icon, 
  type, 
  placeholder, 
  value, 
  setValue, 
  required = true, 
  fullWidth = false 
}) => (
  <div className={`relative group ${fullWidth ? 'col-span-1 md:col-span-2' : 'col-span-1'}`}>
    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-400 transition-colors z-10 pointer-events-none">
      <Icon />
    </div>
    <input 
      type={type} 
      placeholder={placeholder} 
      value={value} 
      onChange={(e) => setValue(e.target.value)} 
      required={required}
      className="w-full bg-slate-950/50 border border-slate-700/80 rounded-xl py-3.5 pl-11 pr-4 text-white placeholder:text-slate-600 focus:border-blue-500 focus:bg-slate-900 focus:ring-1 focus:ring-blue-500 outline-none transition-all text-sm font-medium shadow-inner"
    />
  </div>
);

const Signup = () => {
  // --- State Management ---
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [storeName, setStoreName] = useState(""); 
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [pincode, setPincode] = useState(""); 
  const [country, setCountry] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [image, setImage] = useState(""); 
  
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false); 

  const navigate = useNavigate();

  // --- Handlers ---
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 800 * 1024) {
        toast.error("Image too large (Max 800KB)");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => setImage(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const validatePassword = (pwd) => {
    // Min 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special char
    const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    return regex.test(pwd);
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    
    if (password !== confirmPassword) return toast.error("Passwords do not match");
    if (!validatePassword(password)) return toast.error("Password: 8+ chars, Upper, Lower, Number & Symbol required.");

    setLoading(true);
    const toastId = toast.loading("Creating account...");

    try {
      // 1. Check Database for Existing Mobile
      const mobileQuery = query(collection(db, "adminDetails"), where("mobile", "==", mobile));
      const mobileSnapshot = await getDocs(mobileQuery);
      
      if (!mobileSnapshot.empty) {
        throw new Error("This mobile number is already registered.");
      }

      // 2. Create Auth User
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // 3. Generate Store ID
      const generatedStoreId = `STR-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`;

      // 4. Save Data to Firestore
      await setDoc(doc(db, "adminDetails", user.uid), {
        firstName,
        lastName,
        storeName,
        storeId: generatedStoreId,
        email,
        mobile,
        address,
        city,
        pincode,
        country,
        profileImage: image, 
        createdAt: new Date(),
      });

      // 5. Force Logout
      await signOut(auth);

      toast.success("Account created! Please Login.", { id: toastId });
      setTimeout(() => navigate("/login"), 1500);

    } catch (err) {
      console.error(err);
      let msg = "Signup Failed";
      if (err.code === 'auth/email-already-in-use') msg = "Email already registered.";
      else if (err.message) msg = err.message.replace("Firebase: ", "");
      
      toast.error(msg, { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 bg-slate-950 relative overflow-x-hidden font-sans">
      <Toaster position="top-center" />

      {/* --- Ambient Background Effects --- */}
      <div className="absolute top-[-10%] left-[-10%] w-125 h-125 bg-blue-600/10 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-125 h-125 bg-purple-600/10 rounded-full blur-[100px] pointer-events-none"></div>

      {/* --- Main Card --- */}
      <div className="w-full max-w-2xl bg-slate-900/60 backdrop-blur-2xl border border-white/10 shadow-2xl rounded-3xl p-6 md:p-10 relative z-10 my-10 animate-[fadeUp_0.6s_ease-out]">
        
        {/* Back Link */}
        <Link to="/login" className="inline-flex items-center gap-2 text-slate-500 hover:text-white transition-colors mb-6 group">
            <FaArrowLeft className="group-hover:-translate-x-1 transition-transform" /> Back to Login
        </Link>

        <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-white mb-2 tracking-tight">Create Admin Account</h2>
            <p className="text-slate-400 text-sm">Set up your store profile to get started</p>
        </div>

        <form onSubmit={handleSignup} className="space-y-6">
          
          {/* Image Upload Section */}
          <div className="flex justify-center mb-6">
            <div className="relative group">
                <div className="w-24 h-24 rounded-full border-2 border-slate-700 overflow-hidden bg-slate-800 shadow-lg">
                    {image ? (
                        <img src={image} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-500">
                            <FaCamera size={24} />
                        </div>
                    )}
                </div>
                <label className="absolute bottom-0 right-0 bg-blue-600 hover:bg-blue-500 text-white p-2 rounded-full cursor-pointer shadow-lg transition-transform hover:scale-110 border-2 border-slate-900">
                    <FaCamera size={12} />
                    <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                </label>
            </div>
          </div>

          {/* Form Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            <InputField icon={FaUser} type="text" placeholder="First Name" value={firstName} setValue={setFirstName} />
            <InputField icon={FaUser} type="text" placeholder="Last Name" value={lastName} setValue={setLastName} />
            
            <InputField icon={FaStore} type="text" placeholder="Store / Business Name" value={storeName} setValue={setStoreName} fullWidth />
            
            <InputField icon={FaEnvelope} type="email" placeholder="Email Address" value={email} setValue={setEmail} />
            <InputField icon={FaPhone} type="tel" placeholder="Mobile Number" value={mobile} setValue={setMobile} />
            
            <InputField icon={FaMapMarkerAlt} type="text" placeholder="Street Address" value={address} setValue={setAddress} fullWidth />
            
            <InputField icon={FaBuilding} type="text" placeholder="City" value={city} setValue={setCity} />
            <InputField icon={FaMapMarkerAlt} type="text" placeholder="Pincode / Zip" value={pincode} setValue={setPincode} />
            
            <InputField icon={FaGlobe} type="text" placeholder="Country" value={country} setValue={setCountry} fullWidth />

            {/* Password Fields */}
            <div className="relative group col-span-1 md:col-span-1">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 z-10"><FaLock /></div>
                <input 
                    type={showPassword ? "text" : "password"} 
                    placeholder="Password" 
                    value={password} 
                    onChange={(e) => setPassword(e.target.value)} 
                    required 
                    className="w-full bg-slate-950/50 border border-slate-700/80 rounded-xl py-3.5 pl-11 pr-10 text-white placeholder:text-slate-600 focus:border-blue-500 focus:bg-slate-900 outline-none transition-all text-sm font-medium"
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white">
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
            </div>

            <div className="relative group col-span-1 md:col-span-1">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 z-10"><FaLock /></div>
                <input 
                    type={showConfirmPassword ? "text" : "password"} 
                    placeholder="Confirm Password" 
                    value={confirmPassword} 
                    onChange={(e) => setConfirmPassword(e.target.value)} 
                    required 
                    className="w-full bg-slate-950/50 border border-slate-700/80 rounded-xl py-3.5 pl-11 pr-10 text-white placeholder:text-slate-600 focus:border-blue-500 focus:bg-slate-900 outline-none transition-all text-sm font-medium"
                />
                <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white">
                    {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
            </div>

          </div>

          {/* Submit Button */}
          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-4 rounded-xl bg-linear-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-white font-bold text-base shadow-lg shadow-blue-600/20 transition-all duration-200 transform hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed mt-4"
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>

        </form>

        <div className="mt-8 text-center text-xs text-slate-500">
          By clicking "Create Account", you agree to our Terms of Service and Privacy Policy.
        </div>

      </div>
    </div>
  );
};

export default Signup;