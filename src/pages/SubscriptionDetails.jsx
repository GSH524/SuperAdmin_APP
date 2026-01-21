import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { FaUser, FaStore, FaMapMarkerAlt, FaArrowRight, FaArrowLeft, FaReceipt } from 'react-icons/fa';
import toast, { Toaster } from 'react-hot-toast';
import { auth, db } from '../firebase'; 
import { doc, getDoc } from 'firebase/firestore';

const SubscriptionDetails = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const selectedPlan = location.state?.plan;

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    storeName: '',
    email: '',
    mobile: '',
    address: '',
    city: '',
    pincode: '',
    country: '',
  });

  // 1. Redirect if no plan selected
  useEffect(() => {
    if (!selectedPlan) {
      toast.error("No plan selected");
      navigate('/services');
    }
  }, [selectedPlan, navigate]);

  // 2. Auto-fill User Data from Firestore
  useEffect(() => {
    const fetchUserData = async () => {
      if (auth.currentUser) {
        try {
          const docRef = doc(db, "adminDetails", auth.currentUser.uid);
          const docSnap = await getDoc(docRef);

          if (docSnap.exists()) {
            const data = docSnap.data();
            setFormData({
              firstName: data.firstName || '',
              lastName: data.lastName || '',
              storeName: data.storeName || '',
              email: auth.currentUser.email, 
              mobile: data.mobile || '',
              address: data.address || '',
              city: data.city || '',
              pincode: data.pincode || '',
              country: data.country || '',
            });
          } else {
            setFormData((prev) => ({ ...prev, email: auth.currentUser.email }));
          }
        } catch (error) {
          console.error("Error fetching user details:", error);
        }
      }
    };

    fetchUserData();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!formData.firstName || !formData.storeName || !formData.mobile || !formData.pincode) {
      toast.error("Please fill in all required fields");
      return;
    }

    navigate('/payment', { 
      state: { 
        ...formData, 
        plan: selectedPlan,
        uid: auth.currentUser.uid 
      } 
    });
  };

  if (!selectedPlan) return null;

  return (
    <div className="min-h-screen bg-slate-950 text-white py-12 px-4 flex justify-center font-sans relative overflow-x-hidden">
      
      {/* Ambient Background */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-125 h-125 bg-blue-600/10 rounded-full blur-[100px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-125 h-125 bg-purple-600/10 rounded-full blur-[100px]"></div>
      </div>

      <Toaster position="top-right" />
      
      <div className="max-w-6xl w-full relative z-10">
        
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
            <button 
                onClick={() => navigate(-1)} 
                className="p-3 bg-slate-900/50 rounded-full hover:bg-white/10 border border-white/10 transition text-slate-400 hover:text-white"
            >
                <FaArrowLeft />
            </button>
            <div>
                <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">Checkout Details</h1>
                <p className="text-slate-400 text-sm">Complete your subscription setup</p>
            </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8 items-start">
        
          {/* Order Summary (Left / Top on Mobile) */}
          <div className="lg:col-span-1 lg:order-2">
             <div className="bg-slate-900/60 backdrop-blur-xl border border-white/10 rounded-3xl p-6 sticky top-8 shadow-2xl">
               <div className="flex items-center gap-2 mb-4 text-blue-400">
                  <FaReceipt /> <h3 className="text-lg font-bold uppercase tracking-wider">Order Summary</h3>
               </div>
               
               <div className="relative rounded-2xl overflow-hidden mb-6 border border-white/10 shadow-lg group">
                 <img src={selectedPlan.image} alt="Plan" className="w-full h-40 object-cover opacity-80 group-hover:scale-105 transition-transform duration-700" />
                 <div className="absolute inset-0 bg-linear-to-t from-slate-900 via-transparent to-transparent"></div>
                 <div className="absolute bottom-0 left-0 p-4 w-full">
                    <p className="text-xs font-bold bg-blue-600 text-white px-2 py-0.5 rounded-md w-fit mb-1 shadow-lg">SELECTED PLAN</p>
                    <p className="font-bold text-white text-xl">{selectedPlan.duration}</p>
                 </div>
               </div>
               
               <div className="space-y-3">
                   <div className="flex justify-between items-center text-sm text-slate-400">
                      <span>Subtotal</span>
                      <span>{selectedPlan.price}</span>
                   </div>
                   <div className="flex justify-between items-center text-sm text-slate-400">
                      <span>Tax (GST 18%)</span>
                      <span className="text-emerald-400 font-medium">Included</span>
                   </div>
               </div>

               <div className="h-px bg-white/10 my-6"></div>
               
               <div className="flex justify-between items-end">
                  <span className="text-slate-300 font-medium">Total Payable</span>
                  <span className="text-2xl font-bold text-white">{selectedPlan.price}</span>
               </div>
             </div>
          </div>

          {/* Details Form (Right / Bottom on Mobile) */}
          <div className="lg:col-span-2 lg:order-1">
            <div className="bg-slate-900/60 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-10 shadow-2xl">
              
              <form onSubmit={handleSubmit} className="space-y-8">
                 
                 {/* Section 1: Personal */}
                 <div>
                    <h4 className="text-sm font-bold text-blue-400 uppercase mb-4 flex items-center gap-2 border-b border-white/5 pb-2">
                      <FaUser /> Personal Details
                    </h4>
                    <div className="grid md:grid-cols-2 gap-5">
                       <InputGroup label="First Name" name="firstName" value={formData.firstName} onChange={handleChange} placeholder="John" />
                       <InputGroup label="Last Name" name="lastName" value={formData.lastName} onChange={handleChange} placeholder="Doe" />
                       
                       <div className="flex flex-col gap-2 w-full">
                          <label className="text-xs text-slate-500 font-bold uppercase ml-1">Email Address (Locked)</label>
                          <input type="text" value={formData.email} disabled className="w-full bg-slate-950/30 border border-slate-800 rounded-xl p-3.5 text-slate-500 cursor-not-allowed font-medium" />
                       </div>
                       
                       <InputGroup label="Mobile Number" name="mobile" type="tel" value={formData.mobile} onChange={handleChange} placeholder="+91 98765..." />
                    </div>
                 </div>

                 {/* Section 2: Store */}
                 <div>
                    <h4 className="text-sm font-bold text-emerald-400 uppercase mb-4 flex items-center gap-2 border-b border-white/5 pb-2">
                      <FaStore /> Store Information
                    </h4>
                    <InputGroup label="Store / Business Name" name="storeName" value={formData.storeName} onChange={handleChange} placeholder="My Awesome Shop" />
                    
                    <div className="grid md:grid-cols-2 gap-5 mt-5">
                       <InputGroup label="Street Address" name="address" value={formData.address} onChange={handleChange} placeholder="Shop No, Area" />
                       <InputGroup label="City" name="city" value={formData.city} onChange={handleChange} placeholder="Hyderabad" />
                       <InputGroup label="Pincode" name="pincode" value={formData.pincode} onChange={handleChange} placeholder="500081" />
                       <InputGroup label="Country" name="country" value={formData.country} onChange={handleChange} placeholder="India" />
                    </div>
                 </div>

                 <div className="pt-4">
                    <button type="submit" className="group w-full bg-linear-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-lg py-4 rounded-xl transition-all shadow-lg shadow-blue-600/20 flex items-center justify-center gap-3 relative overflow-hidden">
                       <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
                       <span className="relative z-10">Proceed to Payment</span>
                       <FaArrowRight className="relative z-10 group-hover:translate-x-1 transition-transform" />
                    </button>
                    <p className="text-center text-slate-500 text-xs mt-4">
                        Secure SSL Encrypted Transaction
                    </p>
                 </div>

              </form>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

// Reusable Input Component
const InputGroup = ({ label, name, type = "text", value, onChange, placeholder }) => (
  <div className="flex flex-col gap-2 w-full">
    <label className="text-xs text-slate-400 font-bold uppercase ml-1 tracking-wide">{label}</label>
    <input 
      type={type} 
      name={name}
      value={value} 
      onChange={onChange} 
      placeholder={placeholder}
      required
      className="w-full bg-slate-950/50 border border-slate-700/80 rounded-xl p-3.5 text-white focus:border-blue-500 focus:bg-slate-900 outline-none transition-all placeholder-slate-700 font-medium shadow-inner"
    />
  </div>
);

export default SubscriptionDetails;