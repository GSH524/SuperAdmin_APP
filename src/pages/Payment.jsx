import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { FaLock, FaCreditCard, FaShieldAlt, FaArrowLeft, FaCheckCircle } from 'react-icons/fa';
import toast, { Toaster } from 'react-hot-toast';
import { db } from '../firebase'; 
import { collection, addDoc } from 'firebase/firestore'; 

// --- STRIPE KEYS ---
const STRIPE_PUBLIC_KEY = import.meta.env.VITE_STRIPE_PUBLIC_KEY ;
const STRIPE_SECRET_KEY = import.meta.env.VITE_STRIPE_SECRET_KEY;

const stripePromise = loadStripe(STRIPE_PUBLIC_KEY);

const CheckoutForm = ({ plan, userDetails }) => {
  const stripe = useStripe();
  const elements = useElements();
  const navigate = useNavigate();
  const [processing, setProcessing] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!stripe || !elements) return;

    setProcessing(true);
    const toastId = toast.loading("Processing Payment...");

    try {
      // 1. Create Payment Method
      const { error, paymentMethod } = await stripe.createPaymentMethod({
        type: 'card',
        card: elements.getElement(CardElement),
        billing_details: {
          name: `${userDetails.firstName} ${userDetails.lastName}`,
          email: userDetails.email,
          phone: userDetails.mobile,
          address: {
            line1: userDetails.address,
            city: userDetails.city,
            postal_code: userDetails.pincode,
            country: 'IN', 
          },
        },
      });

      if (error) throw new Error(error.message);

      // 2. Create PaymentIntent
      const amountInPaise = parseInt(plan.rawPrice || plan.price.replace(/[^0-9]/g, '')) * 100;

      const response = await fetch("https://api.stripe.com/v1/payment_intents", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${STRIPE_SECRET_KEY}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          amount: amountInPaise,
          currency: 'inr',
          'payment_method_types[]': 'card', 
          description: `Subscription: ${plan.duration} - ${userDetails.storeName}`,
        }),
      });

      const paymentIntentData = await response.json();
      
      if (paymentIntentData.error) throw new Error(paymentIntentData.error.message);

      const clientSecret = paymentIntentData.client_secret;

      // 3. Confirm Payment
      const confirmResult = await stripe.confirmCardPayment(clientSecret, {
        payment_method: paymentMethod.id,
      });

      if (confirmResult.error) throw new Error(confirmResult.error.message);

      if (confirmResult.paymentIntent.status === 'succeeded') {
        
        const generatedStoreId = `STR-${Date.now().toString(36).toUpperCase()}`;

        // 4. Save to Firestore
        await addDoc(collection(db, "subscribed_payments"), {
          paymentId: confirmResult.paymentIntent.id,
          amount: amountInPaise / 100,
          currency: 'inr',
          status: 'succeeded',
          planName: plan.duration,
          planDuration: plan.period,
          storeId: generatedStoreId,
          storeName: userDetails.storeName,
          customerName: `${userDetails.firstName} ${userDetails.lastName}`,
          email: userDetails.email,
          mobile: userDetails.mobile,
          purchasedAt: new Date(),
        });

        await addDoc(collection(db, "adminDetails"), {
           storeId: generatedStoreId,
           storeName: userDetails.storeName,
           firstName: userDetails.firstName,
           lastName: userDetails.lastName,
           email: userDetails.email,
           mobile: userDetails.mobile,
           address: userDetails.address,
           city: userDetails.city,
           pincode: userDetails.pincode,
           country: userDetails.country,
           subscriptionStatus: 'active',
           plan: plan.duration,
           createdAt: new Date(),
           profileImage: "" 
        });

        toast.success("Payment Successful!", { id: toastId });
        
        // 5. Navigate to Success Page with Data
        navigate('/order-success', { 
          state: {
            paymentId: confirmResult.paymentIntent.id,
            storeId: generatedStoreId,
            amount: amountInPaise / 100,
            planName: plan.duration
          }
        });
      }

    } catch (err) {
      console.error(err);
      toast.error(err.message || "Payment Failed", { id: toastId });
    } finally {
      setProcessing(false);
    }
  };

  const cardStyle = {
    style: {
      base: {
        color: "#fff",
        fontFamily: '"Inter", sans-serif',
        fontSmoothing: "antialiased",
        fontSize: "16px",
        "::placeholder": { color: "#94a3b8" },
        iconColor: "#3b82f6"
      },
      invalid: { color: "#ef4444", iconColor: "#ef4444" }
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider ml-1">Card Details</label>
        <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-700/80 focus-within:border-blue-500 transition-colors shadow-inner">
            <CardElement options={cardStyle} />
        </div>
      </div>

      <button 
        type="submit" 
        disabled={!stripe || processing}
        className="w-full py-4 bg-linear-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-lg rounded-xl transition-all shadow-lg shadow-blue-600/20 transform active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 relative overflow-hidden group"
      >
        <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
        {processing ? (
             <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
        ) : (
             <><FaLock size={18} /> Pay {plan.price}</>
        )}
      </button>

      <div className="flex items-center justify-center gap-2 text-slate-500 text-xs">
         <FaShieldAlt /> TLS 1.2+ Secured Connection
      </div>
    </form>
  );
};

const Payment = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { plan, ...userDetails } = location.state || {};

  useEffect(() => {
    if (!plan) {
      navigate('/services');
    }
  }, [plan, navigate]);

  if (!plan) return null;

  return (
    <div className="min-h-screen bg-slate-950 text-white py-12 px-4 flex items-center justify-center font-sans relative overflow-hidden">
      
      {/* Background Ambience */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] right-[-10%] w-125 h-125 bg-blue-600/10 rounded-full blur-[100px]"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-100 h-100 bg-purple-600/10 rounded-full blur-[100px]"></div>
      </div>

      <Toaster position="top-right"/>
      
      <div className="max-w-md w-full bg-slate-900/80 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl relative z-10 flex flex-col overflow-hidden">
        
        {/* Header Section */}
        <div className="bg-slate-950/50 p-6 border-b border-white/5 relative">
             <button onClick={() => navigate(-1)} className="absolute left-6 top-7 text-slate-400 hover:text-white transition">
                <FaArrowLeft />
             </button>
             <div className="text-center">
                <h2 className="text-xl font-bold text-white">Secure Checkout</h2>
                <div className="flex items-center justify-center gap-1.5 mt-1">
                    <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
                    <span className="text-emerald-500 text-xs font-medium tracking-wide">Live Transaction</span>
                </div>
             </div>
        </div>

        <div className="p-6 sm:p-8">
            {/* Order Summary Card */}
            <div className="bg-linear-to-br from-slate-800 to-slate-900 rounded-2xl p-5 mb-8 border border-white/5 shadow-lg relative overflow-hidden group">
               <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
                  <FaCreditCard size={80} className="text-white transform rotate-12 translate-x-4 -translate-y-4" />
               </div>

               <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-4">Order Summary</p>
               
               <div className="space-y-3 relative z-10">
                    <div className="flex justify-between items-center text-sm">
                        <span className="text-slate-300">Subscription Plan</span>
                        <span className="text-white font-bold bg-white/10 px-2 py-0.5 rounded text-xs">{plan.duration}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                        <span className="text-slate-300">Billed To</span>
                        <span className="text-white font-medium truncate max-w-3.75">{userDetails.firstName} {userDetails.lastName}</span>
                    </div>
               </div>

               <div className="h-px bg-white/10 my-4"></div>

               <div className="flex justify-between items-end relative z-10">
                    <span className="text-slate-400 text-sm">Total Amount</span>
                    <span className="text-3xl font-bold text-white">{plan.price}</span>
               </div>
            </div>

            {/* Payment Form */}
            <Elements stripe={stripePromise}>
                <CheckoutForm plan={plan} userDetails={userDetails} />
            </Elements>
        </div>

        {/* Footer */}
        <div className="bg-slate-950/50 p-4 text-center border-t border-white/5">
            <p className="text-[10px] text-slate-600">
                By completing this purchase, you agree to our Terms of Service. <br/>
                Payments are processed securely via Stripe.
            </p>
        </div>

      </div>
    </div>
  );
};

export default Payment;