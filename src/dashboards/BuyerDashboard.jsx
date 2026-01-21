import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore'; 
import { db } from '../firebase';
import { 
  FaStore, FaCrown, FaExclamationTriangle, FaCalendarAlt, 
  FaCreditCard, FaReceipt, FaRocket, FaExternalLinkAlt, FaSignInAlt, FaCogs
} from 'react-icons/fa';
import toast, { Toaster } from 'react-hot-toast';

const BuyerDashboard = () => {
  const { currentUser } = useSelector((state) => state.user);
  const navigate = useNavigate();
  
  const [subscription, setSubscription] = useState(null); 
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkSubscription = async () => {
      if (!currentUser?.email) {
        setLoading(false); 
        return; 
      }

      try {
        const paymentsRef = collection(db, "subscribed_payments");
        const q = query(
          paymentsRef,
          where("email", "==", currentUser.email),
          orderBy("purchasedAt", "desc"),
          limit(1)
        );

        const querySnapshot = await getDocs(q);

        if (!querySnapshot.empty) {
          const docData = querySnapshot.docs[0].data();
          let purchaseDate = null;
          
          if (docData.purchasedAt) {
            if (typeof docData.purchasedAt.toDate === 'function') {
              purchaseDate = docData.purchasedAt.toDate();
            } else {
              purchaseDate = new Date(docData.purchasedAt);
            }
          }

          setSubscription({
            ...docData,
            purchaseDate: purchaseDate
          });
        } else {
          setSubscription(null);
        }

      } catch (error) {
        console.error("Subscription check error:", error);
        try {
           // Fallback query without sorting if index is missing
           const fallbackQ = query(collection(db, "subscribed_payments"), where("email", "==", currentUser.email));
           const fallbackSnapshot = await getDocs(fallbackQ);
           if(!fallbackSnapshot.empty) {
             const data = fallbackSnapshot.docs[0].data();
             const date = data.purchasedAt?.toDate ? data.purchasedAt.toDate() : new Date(data.purchasedAt);
             setSubscription({ ...data, purchaseDate: date });
           } else {
             setSubscription(null);
           }
        } catch (e) {
           setSubscription(null);
        }
      } finally {
        setLoading(false);
      }
    };

    checkSubscription();
  }, [currentUser]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center relative overflow-hidden">
        {/* Fixed: Removed underscore in radial-gradient */}
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_center,var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-slate-950"></div>
        <div className="relative z-10 flex flex-col items-center gap-6">
          <div className="w-16 h-16 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin"></div>
          <p className="text-slate-400 text-sm font-medium tracking-wide animate-pulse">Verifying subscription status...</p>
        </div>
      </div>
    );
  }

  // --- SCENARIO 1: NO ACTIVE PLAN ---
  if (!subscription) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-4 font-sans text-center relative overflow-hidden">
        
        {/* Ambient Background */}
        {/* Fixed: w-[500px] -> w-125, h-[500px] -> h-125 */}
        <div className="absolute top-[-20%] left-[-10%] w-125 h-125 bg-blue-600/10 rounded-full blur-[120px] pointer-events-none"></div>
        
        <div className="max-w-md w-full bg-slate-900/50 backdrop-blur-xl border border-white/10 p-8 md:p-12 rounded-3xl shadow-2xl relative overflow-hidden z-10 animate-fade-in-up">
          <div className="relative z-10">
            <div className="w-20 h-20 bg-amber-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-amber-500/20 shadow-[0_0_30px_rgba(245,158,11,0.2)]">
              <FaExclamationTriangle className="text-amber-500 text-3xl" />
            </div>
            <h2 className="text-2xl md:text-3xl font-bold mb-4">No Active Plan</h2>
            <p className="text-slate-400 mb-8 leading-relaxed text-sm">
              We couldn't find an active subscription associated with your account.
              <br/>
              <span className="text-white font-mono bg-white/5 border border-white/5 px-3 py-1.5 rounded-lg text-xs mt-3 inline-block">{currentUser?.email}</span>
            </p>
            {/* Fixed: bg-gradient-to-r -> bg-linear-to-r */}
            <Link to="/services" className="block w-full py-4 bg-linear-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 rounded-xl font-bold text-white shadow-lg shadow-blue-600/20 transition-all transform hover:-translate-y-1 hover:shadow-blue-600/40">
              View Subscription Plans
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // --- SCENARIO 2: PLAN ACTIVE ---
  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans pb-10 relative overflow-x-hidden">
      <Toaster position="top-center" />

      {/* Ambient Background */}
      {/* Fixed: w-[500px] -> w-125, h-[500px] -> h-125 */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] right-[-10%] w-125 h-125 bg-blue-600/10 rounded-full blur-[100px]"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-125 h-125 bg-emerald-600/10 rounded-full blur-[100px]"></div>
      </div>

      {/* Header Bar */}
      <div className="bg-slate-900/60 border-b border-white/5 px-4 md:px-8 py-6 backdrop-blur-xl sticky top-0 z-30">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-4 w-full md:w-auto">
            {/* Fixed: bg-gradient-to-br -> bg-linear-to-br */}
            <div className="w-12 h-12 bg-linear-to-br from-blue-500/20 to-indigo-500/20 text-blue-400 rounded-xl flex items-center justify-center text-2xl border border-blue-500/20 shadow-lg shadow-blue-500/10">
               <FaStore />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight">{subscription.storeName || "My Store"}</h1>
              <p className="text-slate-400 text-xs font-mono mt-0.5 tracking-wide bg-white/5 px-2 py-0.5 rounded w-fit">ID: {subscription.storeId}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 px-4 py-2 rounded-full shadow-inner shadow-emerald-500/5">
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_10px_#10b981]"></div>
            <span className="text-emerald-400 font-bold text-xs uppercase tracking-wider">
              {subscription.status === 'succeeded' ? 'Active' : subscription.status}
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-8 py-8 md:py-12 relative z-10">
        
        {/* 1. Subscription Details Card */}
        {/* Fixed: bg-gradient-to-br -> bg-linear-to-br */}
        <div className="bg-linear-to-br from-slate-900/80 to-slate-900/40 border border-white/10 rounded-3xl p-1 mb-8 shadow-2xl relative overflow-hidden group hover:border-white/20 transition-all duration-500">
           
           <div className="bg-slate-950/80 backdrop-blur-md rounded-[20px] p-6 md:p-10 relative z-10 h-full">
             <div className="flex flex-col lg:flex-row gap-8 lg:items-center">
                 <div className="flex-1 space-y-4">
                    <div className="flex items-center gap-3 text-blue-400 text-xs font-bold uppercase tracking-widest bg-blue-500/10 w-fit px-3 py-1.5 rounded-full border border-blue-500/20">
                       <FaCrown /> Current Subscription
                    </div>
                    {/* Fixed: Removed 'text-white' to resolve conflict with 'text-transparent' */}
                    <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight bg-clip-text text-transparent bg-linear-to-r from-white via-white to-slate-400">
                      {subscription.planName}
                    </h2>
                    <p className="text-slate-400 text-lg">
                       Valid for <span className="text-white font-semibold border-b border-blue-500/50 pb-0.5">{subscription.planDuration?.replace('/', '')}</span>
                    </p>
                 </div>

                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:w-1/2">
                    <div className="bg-white/5 hover:bg-white/10 transition-colors p-5 rounded-2xl border border-white/5 flex items-center gap-4 group/item">
                       <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 text-xl group-hover/item:scale-110 transition-transform"><FaCreditCard /></div>
                       <div>
                         <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-1">Total Paid</p>
                         <p className="text-2xl font-bold text-white tracking-tight">₹{subscription.amount?.toLocaleString()}</p>
                       </div>
                    </div>
                    <div className="bg-white/5 hover:bg-white/10 transition-colors p-5 rounded-2xl border border-white/5 flex items-center gap-4 group/item">
                       <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-400 text-xl group-hover/item:scale-110 transition-transform"><FaCalendarAlt /></div>
                       <div>
                         <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-1">Purchased On</p>
                         <p className="text-sm font-bold text-white">{subscription.purchaseDate ? subscription.purchaseDate.toLocaleDateString() : "N/A"}</p>
                       </div>
                    </div>
                    <div className="bg-white/5 hover:bg-white/10 transition-colors p-5 rounded-2xl border border-white/5 flex items-center gap-4 sm:col-span-2 group/item">
                       <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400 text-xl shrink-0 group-hover/item:scale-110 transition-transform"><FaReceipt /></div>
                       <div className="overflow-hidden w-full">
                         <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-1">Transaction ID</p>
                         <p className="text-xs font-mono text-slate-300 truncate w-full" title={subscription.paymentId}>{subscription.paymentId}</p>
                       </div>
                    </div>
                 </div>
             </div>
           </div>
        </div>

        {/* 2. LAUNCH APPLICATION SECTION */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
           
           {/* Instructions Card */}
           <div className="lg:col-span-2 bg-slate-900/60 backdrop-blur-md border border-white/10 rounded-3xl p-6 md:p-8 hover:border-white/20 transition-colors">
             <h3 className="text-xl font-bold mb-8 flex items-center gap-3">
               <div className="p-2 bg-blue-500/10 rounded-lg text-blue-400"><FaCogs /></div> 
               Setup Instructions
             </h3>
             <div className="space-y-8 relative">
                {/* Connecting Line */}
                <div className="absolute left-3.75 top-4 bottom-4 w-0.5 bg-slate-800 hidden md:block"></div>
                
                <Step number="1" title="Access the Live App" desc="Click the 'Launch Application' button below to open the main platform." />
                <Step number="2" title="Login with Your Credentials" desc={
                  <span>Use email: <span className="text-white font-bold">{currentUser.email}</span> and your existing password.</span>
                } />
                <Step number="3" title="Start Selling" desc="Your store ID and subscription are auto-linked. Add products immediately." />
             </div>
           </div>

           {/* Launch Card */}
           {/* Fixed: bg-gradient-to-br -> bg-linear-to-br */}
           <div className="lg:col-span-1 bg-linear-to-br from-blue-900/40 to-slate-900/40 border border-blue-500/30 rounded-3xl p-8 flex flex-col items-center justify-center text-center relative overflow-hidden group shadow-2xl hover:shadow-blue-500/10 transition-all">
             {/* Glow Effect */}
             <div className="absolute top-0 right-0 w-40 h-40 bg-blue-500/20 rounded-full blur-[80px] group-hover:bg-blue-500/30 transition-all duration-700"></div>
             
             <div className="relative z-10 w-full flex flex-col items-center">
               <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mb-6 backdrop-blur-md border border-white/10 group-hover:scale-110 group-hover:bg-white/10 transition-all duration-300 shadow-xl">
                 <FaRocket className="text-4xl text-blue-400 drop-shadow-[0_0_15px_rgba(96,165,250,0.5)]" />
               </div>
               
               <h3 className="text-2xl font-bold text-white mb-2">Ready to Go?</h3>
               <p className="text-blue-200/70 text-sm mb-8 leading-relaxed">Your enterprise environment has been provisioned and is ready for launch.</p>
               
               <a 
                 href="https://social-project-mauve.vercel.app/" 
                 target="_blank" 
                 rel="noreferrer"
                 className="w-full py-4 bg-white text-slate-900 font-bold rounded-xl shadow-lg hover:bg-blue-50 hover:shadow-blue-500/20 transition-all flex items-center justify-center gap-3 transform hover:-translate-y-1 active:scale-95"
               >
                 Launch Application <FaExternalLinkAlt size={12} />
               </a>
               
               <div className="mt-6 pt-6 border-t border-white/10 w-full flex justify-center">
                 <p className="text-xs text-slate-400 flex items-center gap-2 bg-black/20 px-3 py-1.5 rounded-full border border-white/5">
                    <FaSignInAlt className="text-blue-400" /> Use existing credentials
                 </p>
               </div>
             </div>
           </div>

        </div>

      </div>
    </div>
  );
};

// Helper Component for Steps
const Step = ({ number, title, desc }) => (
  <div className="flex gap-5 relative z-10">
     <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-sm font-bold text-white shrink-0 shadow-lg ring-4 ring-slate-900">
       {number}
     </div>
     <div className="pt-1">
       <h4 className="text-white font-bold text-base mb-2">{title}</h4>
       <p className="text-slate-400 text-sm leading-relaxed max-w-md">{desc}</p>
     </div>
  </div>
);

export default BuyerDashboard;