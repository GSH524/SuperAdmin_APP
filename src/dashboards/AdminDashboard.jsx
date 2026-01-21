import React, { useEffect, useState } from 'react';
import { db, auth } from '../firebase';
import { collection, getDocs, updateDoc, deleteDoc, addDoc, doc, getDoc, query, orderBy } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import toast, { Toaster } from 'react-hot-toast';
import { 
  FaStore, FaUsers, FaCheckCircle, FaTimesCircle, FaTrash, 
  FaSearch, FaToggleOn, FaToggleOff, FaEdit, FaPlus, 
  FaMapMarkerAlt, FaPhone, FaEnvelope, FaTimes,
  FaUserCircle, FaCamera, FaGlobe, FaBuilding, FaInbox, FaReply, 
  FaMoneyBillWave, FaCalendarAlt, FaCreditCard
} from 'react-icons/fa';

const AdminDashboard = () => {
  // --- View State ---
  const [activeTab, setActiveTab] = useState('users'); // 'users', 'messages', 'subscriptions'

  // --- Users State ---
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // --- Messages State ---
  const [messages, setMessages] = useState([]);
  const [msgLoading, setMsgLoading] = useState(false);

  // --- Subscriptions State ---
  const [subscriptions, setSubscriptions] = useState([]);
  const [subLoading, setSubLoading] = useState(false);

  const [adminName, setAdminName] = useState('Admin'); 

  // --- Modal State (Users) ---
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add'); 
  const [selectedId, setSelectedId] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [formData, setFormData] = useState({
    firstName: '', lastName: '', storeName: '', 
    email: '', mobile: '', address: '', city: '', 
    pincode: '', country: '', subscriptionStatus: 'active'
  });

  const [stats, setStats] = useState({ total: 0, active: 0, inactive: 0 });

  // 1. Fetch Admin Name
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const docRef = doc(db, "adminDetails", user.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) setAdminName(docSnap.data().firstName);
      }
    });
    return () => unsubscribe();
  }, []);

  // 2. Fetch Users
  const fetchStores = async () => {
    setLoading(true);
    try {
      const querySnapshot = await getDocs(collection(db, "adminDetails"));
      const storeData = [];
      let activeCount = 0;
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        storeData.push({ id: doc.id, ...data });
        if (data.subscriptionStatus === 'active') activeCount++;
      });
      setStores(storeData);
      setStats({
        total: storeData.length,
        active: activeCount,
        inactive: storeData.length - activeCount
      });
    } catch (error) {
      toast.error("Failed to load users.");
    } finally {
      setLoading(false);
    }
  };

  // 3. Fetch Messages
  const fetchMessages = async () => {
    setMsgLoading(true);
    try {
      const q = query(collection(db, "contact_messages"), orderBy("createdAt", "desc")); 
      const querySnapshot = await getDocs(q);
      const msgData = [];
      querySnapshot.forEach((doc) => {
        msgData.push({ id: doc.id, ...doc.data() });
      });
      setMessages(msgData);
    } catch (error) {
      console.log("Message fetch error (likely index missing):", error);
    } finally {
      setMsgLoading(false);
    }
  };

  // 4. Fetch Subscriptions
  const fetchSubscriptions = async () => {
    setSubLoading(true);
    try {
      const q = query(collection(db, "subscribed_payments"), orderBy("purchasedAt", "desc"));
      const querySnapshot = await getDocs(q);
      const subData = [];
      querySnapshot.forEach((doc) => {
        subData.push({ id: doc.id, ...doc.data() });
      });
      setSubscriptions(subData);
    } catch (error) {
      console.error("Subscription Error:", error);
      toast.error("Create index in console to view subscriptions.");
    } finally {
      setSubLoading(false);
    }
  };

  // Switch Data based on Tab
  useEffect(() => { 
    if(activeTab === 'users') fetchStores();
    if(activeTab === 'messages') fetchMessages();
    if(activeTab === 'subscriptions') fetchSubscriptions();
  }, [activeTab]);

  // --- Handlers (Users) ---
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 800 * 1024) return toast.error("Image too large (Max 800KB)");
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleAddNew = () => {
    setModalMode('add'); setImagePreview("");
    setFormData({ firstName: '', lastName: '', storeName: '', email: '', mobile: '', address: '', city: '', pincode: '', country: '', subscriptionStatus: 'active' });
    setIsModalOpen(true);
  };

  const handleEdit = (store) => {
    setModalMode('edit'); setSelectedId(store.id); setImagePreview(store.profileImage || "");
    setFormData({ ...store });
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const toastId = toast.loading("Saving details...");
    try {
      const payload = { ...formData, profileImage: imagePreview };
      if (modalMode === 'add') {
        const newDoc = { ...payload, storeId: `STR-${Date.now().toString(36).toUpperCase()}`, createdAt: new Date() };
        await addDoc(collection(db, "adminDetails"), newDoc);
        toast.success("User added successfully!", { id: toastId });
      } else {
        await updateDoc(doc(db, "adminDetails", selectedId), payload);
        toast.success("User updated successfully!", { id: toastId });
      }
      setIsModalOpen(false);
      fetchStores(); 
    } catch (error) {
      toast.error("Operation failed", { id: toastId });
    }
  };

  const handleDeleteStore = async (storeId) => {
    if(!window.confirm("Are you sure?")) return;
    try {
      await deleteDoc(doc(db, "adminDetails", storeId));
      setStores(stores.filter(s => s.id !== storeId));
      toast.success("Deleted");
    } catch (error) { toast.error("Failed to delete"); }
  };

  const toggleSubscription = async (storeId, currentStatus) => {
    const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
    try {
      await updateDoc(doc(db, "adminDetails", storeId), { subscriptionStatus: newStatus });
      setStores(stores.map(s => s.id === storeId ? { ...s, subscriptionStatus: newStatus } : s));
      toast.success(`Status updated`);
    } catch (err) { toast.error("Failed to update status"); }
  };

  // --- Handlers (Messages) ---
  const handleDeleteMessage = async (msgId) => {
    if(!window.confirm("Delete this message?")) return;
    try {
      await deleteDoc(doc(db, "contact_messages", msgId));
      setMessages(messages.filter(m => m.id !== msgId));
      toast.success("Message deleted");
    } catch (err) { toast.error("Failed to delete"); }
  };

  const filteredStores = stores.filter(store => 
    store.storeName?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    store.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const bgStyle = { background: `radial-gradient(at top left, #1e1b4b 0%, transparent 50%), radial-gradient(at bottom right, #312e81 0%, transparent 50%), #020617` };

  // Helper styles for tabs
  const getTabStyle = (tabName) => `px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 whitespace-nowrap ${activeTab === tabName ? 'bg-blue-600 text-white shadow-lg' : 'bg-slate-800/50 text-slate-400 hover:text-white hover:bg-slate-800'}`;

  return (
    <div className="min-h-screen text-white font-sans selection:bg-blue-500 selection:text-white pb-10" style={bgStyle}>
      <Toaster position="top-right" />

      {/* NAVBAR */}
      <nav className="bg-slate-900/80 border-b border-white/10 px-4 md:px-6 py-4 sticky top-0 z-40 backdrop-blur-md">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center justify-between w-full md:w-auto">
             <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-linear-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
                  <FaUsers className="text-white text-xl" />
                </div>
                <h1 className="text-xl font-bold tracking-tight">Admin<span className="text-blue-400">Panel</span></h1>
             </div>
             
             {/* Mobile User Profile (Visible only on small screens) */}
             <div className="flex md:hidden items-center gap-2 bg-white/5 px-3 py-1.5 rounded-full border border-white/10">
               <FaUserCircle className="text-blue-400" />
               <span className="text-xs font-bold">{adminName}</span>
             </div>
          </div>

          {/* Desktop User Profile */}
          <div className="hidden md:flex items-center gap-3 bg-white/5 px-4 py-2 rounded-full border border-white/10 hover:border-blue-500/30 transition-colors">
            <FaUserCircle className="text-blue-400 text-xl" />
            <span className="text-sm font-medium">Welcome, <span className="text-white font-bold">{adminName}</span></span>
          </div>
        </div>

        {/* Scrollable Tabs for Mobile */}
        <div className="max-w-7xl mx-auto mt-4 overflow-x-auto pb-1 no-scrollbar">
             <div className="flex gap-2 min-w-max">
                <button onClick={() => setActiveTab('users')} className={getTabStyle('users')}>
                  <FaUsers size={14}/> Users
                </button>
                <button onClick={() => setActiveTab('subscriptions')} className={getTabStyle('subscriptions')}>
                  <FaMoneyBillWave size={14}/> Payments
                </button>
                <button onClick={() => setActiveTab('messages')} className={getTabStyle('messages')}>
                  <FaInbox size={14}/> Messages
                </button>
             </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto p-4 md:p-6">
        
        {/* --- USERS TAB --- */}
        {activeTab === 'users' && (
          <div className="animate-fade-in-up">
            {/* STATS */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              <StatCard icon={FaStore} title="Total Users" value={stats.total} color="bg-blue-500" textColor="text-blue-400" />
              <StatCard icon={FaCheckCircle} title="Active Users" value={stats.active} color="bg-emerald-500" textColor="text-emerald-400" />
              <StatCard icon={FaTimesCircle} title="Inactive Users" value={stats.inactive} color="bg-rose-500" textColor="text-rose-400" />
            </div>

            {/* SEARCH & ADD */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-8">
                <div className="relative w-full md:w-96 group">
                  <FaSearch className="absolute left-4 top-3.5 text-slate-500 group-focus-within:text-blue-400 transition" />
                  <input type="text" placeholder="Search users by name or email..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full bg-slate-900/50 border border-white/10 rounded-xl py-3 pl-11 pr-4 text-sm focus:border-blue-500 outline-none transition shadow-lg text-white placeholder-slate-500" />
                </div>
                <button onClick={handleAddNew} className="w-full md:w-auto flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-blue-600/20 transition-all hover:-translate-y-0.5 active:scale-95">
                  <FaPlus /> Add New User
                </button>
            </div>

            {/* USERS GRID */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {loading ? <div className="col-span-full text-center py-20 text-slate-500">Loading Users...</div> : 
               filteredStores.length === 0 ? <div className="col-span-full text-center py-20 text-slate-500">No users found.</div> :
               filteredStores.map((store) => (
                  <div key={store.id} className="bg-slate-900/40 backdrop-blur border border-white/10 rounded-2xl p-5 hover:border-blue-500/30 transition-all group shadow-xl relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-1 h-full bg-linear-to-b from-blue-500 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full overflow-hidden bg-black border-2 border-white/10">
                          {store.profileImage ? <img src={store.profileImage} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-slate-600"><FaUserCircle size={20}/></div>}
                        </div>
                        <div className="overflow-hidden">
                          <h3 className="font-bold text-white truncate">{store.storeName}</h3>
                          <p className="text-[10px] text-blue-300 font-mono truncate">{store.storeId}</p>
                        </div>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${store.subscriptionStatus === 'active' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'}`}>{store.subscriptionStatus}</span>
                    </div>
                    
                    <div className="space-y-2 text-sm text-slate-400 mb-4 bg-black/20 p-3 rounded-lg border border-white/5">
                        <p className="flex items-center gap-2 truncate"><FaUserCircle className="text-slate-500"/> {store.firstName} {store.lastName}</p>
                        <p className="flex items-center gap-2 truncate"><FaEnvelope className="text-slate-500"/> {store.email}</p>
                        <p className="flex items-center gap-2 truncate"><FaPhone className="text-slate-500"/> {store.mobile}</p>
                        <p className="flex items-center gap-2 truncate"><FaMapMarkerAlt className="text-slate-500"/> {store.city}, {store.country}</p>
                    </div>
                    
                    <div className="flex justify-between pt-3 border-t border-white/10">
                        <button onClick={() => toggleSubscription(store.id, store.subscriptionStatus)} className={`flex items-center gap-1 text-xs font-medium transition-colors ${store.subscriptionStatus === 'active' ? 'text-rose-400 hover:text-rose-300' : 'text-emerald-400 hover:text-emerald-300'}`}>
                           {store.subscriptionStatus === 'active' ? <><FaToggleOn size={16}/> Deactivate</> : <><FaToggleOff size={16}/> Activate</>}
                        </button>
                        <div className="flex gap-2">
                          <button onClick={() => handleEdit(store)} className="p-2 bg-blue-500/10 text-blue-400 rounded-lg hover:bg-blue-500 hover:text-white transition-colors"><FaEdit size={14}/></button>
                          <button onClick={() => handleDeleteStore(store.id)} className="p-2 bg-rose-500/10 text-rose-400 rounded-lg hover:bg-rose-500 hover:text-white transition-colors"><FaTrash size={14}/></button>
                        </div>
                    </div>
                  </div>
               ))
              }
            </div>
          </div>
        )}

        {/* --- MESSAGES TAB --- */}
        {activeTab === 'messages' && (
          <div className="animate-fade-in-up">
             <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                <FaInbox className="text-purple-500"/> Customer Inquiries
             </h2>

             {msgLoading ? <div className="text-center py-20 text-slate-500">Loading...</div> : messages.length === 0 ? (
                <div className="text-center py-20 text-slate-500 bg-slate-900/50 rounded-2xl border border-white/5 border-dashed">
                   No new messages found.
                </div>
             ) : (
                <div className="grid gap-4">
                   {messages.map((msg) => (
                      <div key={msg.id} className="bg-slate-900/60 border border-white/10 p-5 rounded-2xl hover:border-purple-500/30 transition-all flex flex-col md:flex-row gap-5 shadow-lg">
                          <div className="w-10 h-10 bg-purple-500/10 text-purple-400 rounded-full flex items-center justify-center shrink-0 border border-purple-500/20">
                             <FaEnvelope size={16} />
                          </div>
                          <div className="flex-1">
                             <div className="flex flex-col md:flex-row justify-between md:items-start mb-2 gap-2">
                                <div>
                                   <h3 className="text-lg font-bold text-white">{msg.subject}</h3>
                                   <p className="text-slate-400 text-sm">{msg.firstName} {msg.lastName} &bull; <span className="text-blue-400">{msg.email}</span></p>
                                </div>
                                <span className="text-xs text-slate-500 bg-white/5 px-2 py-1 rounded w-fit whitespace-nowrap">
                                   {msg.createdAt?.seconds ? new Date(msg.createdAt.seconds * 1000).toLocaleDateString() + ' ' + new Date(msg.createdAt.seconds * 1000).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : 'Just now'}
                                </span>
                             </div>
                             <div className="bg-black/20 p-4 rounded-xl text-slate-300 text-sm leading-relaxed border border-white/5 mb-4">
                                {msg.message}
                             </div>
                             <div className="flex flex-wrap items-center gap-3">
                                <a href={`https://mail.google.com/mail/?view=cm&fs=1&to=${msg.email}&su=Re: ${msg.subject}`} target="_blank" rel="noreferrer" className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-lg transition-colors shadow-lg shadow-blue-600/20">
                                   <FaReply /> Reply
                                </a>
                                <a href={`tel:${msg.phone}`} className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-lg transition-colors border border-white/10">
                                   <FaPhone size={12} /> Call: {msg.phone}
                                </a>
                                <button onClick={() => handleDeleteMessage(msg.id)} className="ml-auto text-rose-400 hover:text-rose-300 text-xs font-bold flex items-center gap-1 bg-rose-500/10 px-3 py-2 rounded-lg hover:bg-rose-500/20 transition-colors">
                                   <FaTrash /> Delete
                                </button>
                             </div>
                          </div>
                      </div>
                   ))}
                </div>
             )}
          </div>
        )}

        {/* --- SUBSCRIPTIONS TAB --- */}
        {activeTab === 'subscriptions' && (
          <div className="animate-fade-in-up">
             <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                <FaMoneyBillWave className="text-emerald-500"/> Subscribed Payments
             </h2>

             {subLoading ? <div className="text-center py-20 text-slate-500">Loading subscriptions...</div> : subscriptions.length === 0 ? (
                <div className="text-center py-20 text-slate-500 bg-slate-900/50 rounded-2xl border border-white/5 border-dashed">
                   No subscriptions found.
                </div>
             ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                   {subscriptions.map((sub) => (
                      <div key={sub.id} className="bg-slate-900/60 border border-white/10 rounded-2xl overflow-hidden hover:border-emerald-500/30 transition-all flex flex-col group shadow-xl">
                          
                          {/* Card Header */}
                          <div className="p-5 bg-white/5 border-b border-white/5 flex justify-between items-start">
                             <div>
                                <h3 className="font-bold text-white text-lg">{sub.planName}</h3>
                                <p className="text-xs text-slate-400 uppercase tracking-wide mt-1">{sub.planDuration}</p>
                             </div>
                             <span className="bg-emerald-500/20 text-emerald-400 text-[10px] font-bold px-2 py-1 rounded flex items-center gap-1 border border-emerald-500/20">
                                <FaCheckCircle size={10} /> PAID
                             </span>
                          </div>

                          {/* Card Body */}
                          <div className="p-5 flex-1">
                             <div className="mb-4">
                                <p className="text-3xl font-bold text-white">₹{sub.amount}</p>
                                <p className="text-[10px] text-slate-500 font-mono mt-1">ID: {sub.paymentId?.slice(0, 16)}...</p>
                             </div>

                             <div className="space-y-3 text-sm text-slate-400 bg-black/20 p-3 rounded-xl border border-white/5">
                                <div className="flex items-center gap-3">
                                   <FaStore className="text-slate-600 shrink-0"/> 
                                   <div className="truncate">
                                      <span className="text-white block text-xs font-bold">{sub.storeName}</span>
                                      <span className="text-[10px] text-blue-400 font-mono">{sub.storeId}</span>
                                   </div>
                                </div>
                                <div className="flex items-center gap-3">
                                   <FaUserCircle className="text-slate-600 shrink-0"/> 
                                   <span className="truncate">{sub.customerName}</span>
                                </div>
                                <div className="flex items-center gap-3">
                                   <FaEnvelope className="text-slate-600 shrink-0"/> 
                                   <span className="truncate">{sub.email}</span>
                                </div>
                             </div>
                          </div>

                          {/* Card Footer */}
                          <div className="p-3 bg-white/5 border-t border-white/5 flex justify-between items-center text-[10px] text-slate-500">
                             <div className="flex items-center gap-2">
                                <FaCalendarAlt />
                                {sub.purchasedAt?.seconds ? new Date(sub.purchasedAt.seconds * 1000).toLocaleDateString() : 'N/A'}
                             </div>
                             <div className="flex items-center gap-1 text-slate-400">
                                <FaCreditCard /> Stripe
                             </div>
                          </div>
                      </div>
                   ))}
                </div>
             )}
          </div>
        )}

      </div>

      {/* --- ADD/EDIT MODAL --- */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-900 border border-white/10 rounded-2xl w-full max-w-lg shadow-2xl relative my-8 overflow-y-auto max-h-[90vh] animate-scale-up">
             
             <div className="flex justify-between items-center p-5 border-b border-white/10 bg-slate-950/80 sticky top-0 z-10 backdrop-blur">
                <h2 className="text-xl font-bold text-white">{modalMode === 'add' ? "Add New User" : "Edit User Details"}</h2>
                <button onClick={() => setIsModalOpen(false)} className="p-2 bg-white/5 rounded-full hover:bg-white/10 text-slate-400 hover:text-white transition"><FaTimes/></button>
             </div>
             
             <form onSubmit={handleSave} className="p-6 space-y-5">
                {/* Image Upload */}
                <div className="flex justify-center mb-2">
                   <label className="relative w-24 h-24 rounded-full bg-slate-800 border-2 border-dashed border-slate-600 flex items-center justify-center cursor-pointer overflow-hidden group hover:border-blue-500 hover:bg-slate-700 transition">
                      {imagePreview ? <img src={imagePreview} className="w-full h-full object-cover" alt=""/> : <div className="text-center"><FaCamera className="mx-auto text-slate-500 mb-1"/><span className="text-[10px] text-slate-400">Upload</span></div>}
                      <input type="file" className="hidden" accept="image/*" onChange={handleImageChange} />
                   </label>
                </div>

                <div className="grid grid-cols-2 gap-4">
                   <InputGroup placeholder="First Name" value={formData.firstName} onChange={e=>setFormData({...formData, firstName: e.target.value})} />
                   <InputGroup placeholder="Last Name" value={formData.lastName} onChange={e=>setFormData({...formData, lastName: e.target.value})} />
                </div>
                
                <InputGroup placeholder="Store Name" icon={FaStore} value={formData.storeName} onChange={e=>setFormData({...formData, storeName: e.target.value})} />
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                   <InputGroup placeholder="Email" icon={FaEnvelope} value={formData.email} onChange={e=>setFormData({...formData, email: e.target.value})} />
                   <InputGroup placeholder="Mobile" icon={FaPhone} value={formData.mobile} onChange={e=>setFormData({...formData, mobile: e.target.value})} />
                </div>

                <div className="space-y-4 pt-2 border-t border-white/5">
                   <p className="text-xs font-bold text-slate-500 uppercase">Address Details</p>
                   <InputGroup placeholder="Address Line" icon={FaMapMarkerAlt} value={formData.address} onChange={e=>setFormData({...formData, address: e.target.value})} />
                   <div className="grid grid-cols-2 gap-4">
                      <InputGroup placeholder="City" icon={FaBuilding} value={formData.city} onChange={e=>setFormData({...formData, city: e.target.value})} />
                      <InputGroup placeholder="Pincode" icon={FaMapMarkerAlt} value={formData.pincode} onChange={e=>setFormData({...formData, pincode: e.target.value})} />
                   </div>
                   <InputGroup placeholder="Country" icon={FaGlobe} value={formData.country} onChange={e=>setFormData({...formData, country: e.target.value})} />
                </div>

                <div className="pt-4 border-t border-white/10">
                   <button className="w-full bg-linear-to-r from-blue-600 to-indigo-600 py-3.5 rounded-xl font-bold text-white hover:shadow-lg hover:shadow-blue-500/20 transition-all hover:-translate-y-0.5">
                      {modalMode === 'add' ? 'Create User' : 'Save Changes'}
                   </button>
                </div>
             </form>
          </div>
        </div>
      )}
    </div>
  );
};

// --- Sub-components for cleaner code ---

const StatCard = ({ icon: Icon, title, value, color, textColor }) => (
  <div className="bg-slate-900/50 backdrop-blur border border-white/10 p-5 rounded-2xl flex items-center gap-4 hover:border-white/20 transition shadow-lg">
    <div className={`p-3.5 rounded-xl ${color}/10 ${textColor} shadow-inner`}>
      <Icon size={24} />
    </div>
    <div>
      <p className="text-slate-400 text-xs font-bold uppercase tracking-wide">{title}</p>
      <h3 className="text-2xl font-bold text-white">{value}</h3>
    </div>
  </div>
);

const InputGroup = ({ placeholder, value, onChange, icon: Icon }) => (
  <div className="relative group">
     {Icon && <Icon className="absolute left-3.5 top-3.5 text-slate-500 group-focus-within:text-blue-400 transition" size={14} />}
     <input 
        className={`w-full bg-slate-950 border border-slate-700 rounded-xl py-3 text-white text-sm focus:border-blue-500 outline-none transition placeholder-slate-600 ${Icon ? 'pl-10' : 'pl-4'}`} 
        placeholder={placeholder} 
        value={value} 
        onChange={onChange} 
     />
  </div>
);

export default AdminDashboard;