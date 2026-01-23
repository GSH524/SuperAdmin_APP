import React, { useEffect, useState } from 'react';
import { db, auth } from '../firebase';
import { 
  collection, updateDoc, deleteDoc, doc, getDoc, 
  query, orderBy, onSnapshot 
} from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import toast, { Toaster } from 'react-hot-toast';
import { 
  FaUsers, FaSearch, FaToggleOn, FaToggleOff, FaEdit, 
  FaTrash, FaEnvelope, FaUserCircle, FaPhone, FaReply, 
  FaCreditCard, FaSpinner, FaChartLine, FaStore
} from 'react-icons/fa';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('users');
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [messages, setMessages] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [adminName, setAdminName] = useState('Admin'); 
  
  // Edit Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [formData, setFormData] = useState({});
  const [stats, setStats] = useState({ total: 0, active: 0, inactive: 0 });

  // --- Auth & Data Fetching Logic (Same as original) ---
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const docSnap = await getDoc(doc(db, "adminDetails", user.uid));
        if (docSnap.exists()) setAdminName(docSnap.data().firstName);
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (activeTab !== 'users') return;
    setLoading(true);
    const unsubscribe = onSnapshot(collection(db, "adminDetails"), (snapshot) => {
      const storeData = [];
      let activeCount = 0;
      snapshot.forEach((doc) => {
        const data = doc.data();
        storeData.push({ id: doc.id, ...data });
        if (data.subscriptionStatus === 'active') activeCount++;
      });
      setStores(storeData);
      setStats({ total: storeData.length, active: activeCount, inactive: storeData.length - activeCount });
      setLoading(false);
    }, (error) => setLoading(false));
    return () => unsubscribe(); 
  }, [activeTab]);

  useEffect(() => {
    if (activeTab !== 'subscriptions') return;
    const q = query(collection(db, "subscribed_payments"), orderBy("purchasedAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setSubscriptions(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsubscribe();
  }, [activeTab]);

  useEffect(() => {
    if (activeTab !== 'messages') return;
    const q = query(collection(db, "contact_messages"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setMessages(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsubscribe();
  }, [activeTab]);

  // --- Handlers ---
  const toggleSubscription = async (storeId, currentStatus) => {
    const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
    try {
      await updateDoc(doc(db, "adminDetails", storeId), { subscriptionStatus: newStatus });
      toast.success(`User is now ${newStatus}`);
    } catch (err) { toast.error("Update failed"); }
  };

  const handleDeleteStore = async (storeId) => {
    if(!window.confirm("Delete User? This cannot be undone.")) return;
    try { await deleteDoc(doc(db, "adminDetails", storeId)); toast.success("Deleted"); } 
    catch (error) { toast.error("Failed"); }
  };

  const handleEdit = (store) => {
    setSelectedId(store.id);
    setFormData({ ...store });
    setIsModalOpen(true);
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    try {
      await updateDoc(doc(db, "adminDetails", selectedId), formData);
      toast.success("Updated!");
      setIsModalOpen(false);
    } catch (error) { toast.error("Failed"); }
  };

  const filteredStores = stores.filter(s => 
    s.storeName?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // --- Sub-components for Cleaner UI (Updated Styles) ---
  const TabButton = ({ id, label, icon: Icon }) => (
    <button 
      onClick={() => setActiveTab(id)} 
      className={`group flex items-center gap-2.5 px-6 py-3 rounded-xl text-sm font-medium transition-all duration-300 ease-out whitespace-nowrap outline-none focus:ring-2 focus:ring-blue-500/50
        ${activeTab === id 
          ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/25 scale-105' 
          : 'bg-gray-800/50 text-gray-400 hover:bg-gray-800 hover:text-white border border-transparent hover:border-gray-700'}`}
    >
      <Icon className={`text-lg ${activeTab === id ? 'text-white' : 'text-gray-500 group-hover:text-gray-300'}`} /> 
      {label}
    </button>
  );

  const StatCard = ({ title, value, colorClass, icon: Icon }) => (
    <div className="relative overflow-hidden p-6 rounded-2xl bg-gray-900 border border-white/5 shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-1">
      <div className={`absolute -right-6 -top-6 p-8 opacity-[0.08] rounded-full transition-transform duration-500 group-hover:scale-110 ${colorClass} bg-current`}></div>
      <div className={`mb-4 inline-flex p-3 rounded-lg bg-gray-800/50 ${colorClass} bg-opacity-10 border border-white/5`}>
        <Icon size={24} className={colorClass} />
      </div>
      <div>
        <p className="text-gray-400 text-xs font-semibold uppercase tracking-wider mb-1">{title}</p>
        <h3 className="text-3xl font-bold text-white tracking-tight">{value}</h3>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-950 text-gray-200 font-sans selection:bg-blue-500/30">
      <Toaster position="top-center" toastOptions={{ 
        style: { background: '#1f2937', color: '#f3f4f6', border: '1px solid #374151', borderRadius: '12px' } 
      }} />
      
      {/* --- Max Width Container --- */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        {/* --- Header Section --- */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
          <div className="space-y-2">
            <h1 className="text-4xl font-extrabold text-white tracking-tight flex items-center gap-4">
              <span className="p-3 bg-linear-to-br from-blue-600 to-indigo-700 rounded-2xl shadow-lg shadow-blue-900/40">
                <FaStore className="text-white text-xl"/>
              </span>
              Admin Panel
            </h1>
            <p className="text-gray-400 text-sm font-medium ml-1">
              Welcome back, <span className="text-blue-400 font-bold">{adminName}</span>
            </p>
          </div>

          {/* Navigation Tabs (Scrollable on Mobile) */}
          <div className="flex gap-3 overflow-x-auto pb-4 lg:pb-0 scrollbar-hide w-full lg:w-auto mask-linear-fade">
            <TabButton id="users" label="Users" icon={FaUsers} />
            <TabButton id="subscriptions" label="Payments" icon={FaCreditCard} />
            <TabButton id="messages" label="Messages" icon={FaEnvelope} />
          </div>
        </div>

        {/* --- USERS VIEW --- */}
        {activeTab === 'users' && (
          <div className="animate-fade-in space-y-8">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <StatCard title="Total Users" value={stats.total} colorClass="text-blue-400" icon={FaUsers} />
              <StatCard title="Active Subs" value={stats.active} colorClass="text-emerald-400" icon={FaChartLine} />
              <StatCard title="Inactive" value={stats.inactive} colorClass="text-rose-400" icon={FaToggleOff} />
            </div>

            {/* Search Bar */}
            <div className="relative max-w-lg ml-auto group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <FaSearch className="text-gray-500 group-focus-within:text-blue-400 transition-colors duration-300"/>
              </div>
              <input 
                placeholder="Search users by name or email..." 
                value={searchTerm} 
                onChange={e => setSearchTerm(e.target.value)} 
                className="block w-full pl-11 pr-4 py-3.5 bg-gray-900 border border-gray-800 rounded-xl text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all shadow-sm"
              />
            </div>

            {/* Users Grid */}
            {loading ? (
              <div className="flex justify-center py-24"><FaSpinner className="animate-spin text-4xl text-blue-500"/></div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredStores.map(store => (
                  <div key={store.id} className="group flex flex-col bg-gray-900 border border-gray-800 hover:border-gray-700 rounded-2xl p-6 transition-all duration-300 hover:shadow-2xl hover:shadow-black/50 relative overflow-hidden">
                    {/* Status Indicator */}
                    <div className={`absolute top-0 right-0 w-24 h-24 -mr-8 -mt-8 rounded-full opacity-20 blur-2xl transition-colors duration-500
                      ${store.subscriptionStatus === 'active' ? 'bg-emerald-500' : 'bg-rose-500'}`}></div>

                    <div className="flex justify-between items-start mb-5 relative z-10">
                      <div>
                        <h3 className="text-lg font-bold text-white group-hover:text-blue-400 transition-colors line-clamp-1">{store.storeName}</h3>
                        <p className="text-xs text-gray-500 font-mono mt-1">ID: <span className="text-gray-400">{store.storeId}</span></p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide border
                        ${store.subscriptionStatus === 'active' 
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                          : 'bg-rose-500/10 text-rose-400 border-rose-500/20'}`}>
                        {store.subscriptionStatus}
                      </span>
                    </div>

                    <div className="space-y-3 mb-6 grow relative z-10">
                      {[
                        { icon: FaUserCircle, val: `${store.firstName} ${store.lastName}` },
                        { icon: FaEnvelope, val: store.email },
                        { icon: FaPhone, val: store.mobile }
                      ].map((item, idx) => (
                        <div key={idx} className="flex items-center gap-3 text-sm text-gray-400 group/item">
                          <item.icon className="text-gray-600 group-hover/item:text-gray-300 transition-colors"/>
                          <span className="truncate">{item.val}</span>
                        </div>
                      ))}
                    </div>

                    <div className="pt-5 mt-auto border-t border-gray-800 flex items-center justify-between relative z-10">
                      <button 
                        onClick={() => toggleSubscription(store.id, store.subscriptionStatus)} 
                        className={`flex items-center gap-2 text-xs font-bold px-4 py-2 rounded-lg transition-all duration-200
                        ${store.subscriptionStatus === 'active' 
                          ? 'bg-rose-500/10 text-rose-400 hover:bg-rose-500 hover:text-white' 
                          : 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500 hover:text-white'}`}
                      >
                        {store.subscriptionStatus === 'active' 
                          ? <><FaToggleOff className="text-lg"/> <span className="hidden sm:inline">Deactivate</span></> 
                          : <><FaToggleOn className="text-lg"/> <span className="hidden sm:inline">Activate</span></>}
                      </button>

                      <div className="flex gap-2">
                        <button onClick={() => handleEdit(store)} className="p-2.5 bg-blue-500/10 text-blue-400 rounded-lg hover:bg-blue-600 hover:text-white transition-all"><FaEdit/></button>
                        <button onClick={() => handleDeleteStore(store.id)} className="p-2.5 bg-rose-500/10 text-rose-400 rounded-lg hover:bg-rose-600 hover:text-white transition-all"><FaTrash/></button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* --- PAYMENTS VIEW --- */}
        {activeTab === 'subscriptions' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in">
            {subscriptions.length === 0 && (
              <div className="col-span-full flex flex-col items-center justify-center py-20 text-gray-500 opacity-50">
                <FaCreditCard size={48} className="mb-4"/>
                <p>No payment history available.</p>
              </div>
            )}
            {subscriptions.map(sub => (
              <div key={sub.id} className="group relative bg-gray-900 border border-gray-800 rounded-2xl p-6 hover:border-gray-700 transition-all duration-300 hover:shadow-xl overflow-hidden">
                 <div className="absolute top-0 right-0 w-32 h-32 bg-linear-to-br from-emerald-500/20 to-transparent rounded-bl-[100px] -mr-8 -mt-8 pointer-events-none"></div>
                 
                 <div className="relative z-10">
                   <div className="flex justify-between items-start mb-6">
                      <div>
                        <p className="text-xs text-emerald-500 font-bold uppercase tracking-widest mb-1.5">Premium Plan</p>
                        <h3 className="font-bold text-xl text-white">{sub.planName}</h3>
                      </div>
                      <div className="bg-gray-800 p-2.5 rounded-xl text-emerald-400 shadow-inner"><FaCreditCard/></div>
                   </div>
                  
                   <div className="flex items-baseline gap-1.5 mb-6">
                     <span className="text-4xl font-extrabold text-white tracking-tight">₹{sub.amount}</span>
                     <span className="text-gray-500 text-sm font-medium">/ paid</span>
                   </div>

                   <div className="bg-gray-950/50 rounded-xl p-4 space-y-2.5 text-xs text-gray-400 border border-gray-800/50">
                      <div className="flex justify-between items-center">
                        <span className="font-medium">Store</span> 
                        <span className="text-gray-200">{sub.storeName}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="font-medium">User</span> 
                        <span className="text-gray-200">{sub.customerName}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="font-medium">Date</span> 
                        <span className="text-gray-200 font-mono">{sub.purchasedAt?.seconds ? new Date(sub.purchasedAt.seconds * 1000).toLocaleDateString() : 'N/A'}</span>
                      </div>
                   </div>
                 </div>
              </div>
            ))}
          </div>
        )}

        {/* --- MESSAGES VIEW --- */}
        {activeTab === 'messages' && (
          <div className="max-w-4xl mx-auto space-y-4 animate-fade-in">
            {messages.length === 0 && (
              <div className="text-center py-20 text-gray-500">
                <FaEnvelope size={40} className="mx-auto mb-3 opacity-30"/>
                <p>No new messages.</p>
              </div>
            )}
            {messages.map(msg => (
              <div key={msg.id} className="bg-gray-900 border border-gray-800 p-6 sm:p-8 rounded-2xl flex flex-col md:flex-row gap-6 hover:border-gray-700 transition-colors shadow-sm hover:shadow-md">
                <div className="shrink-0">
                   <div className="w-14 h-14 bg-linear-to-br from-purple-500/20 to-blue-500/20 text-purple-400 rounded-2xl flex items-center justify-center text-2xl border border-white/5 shadow-inner">
                      <FaEnvelope/>
                   </div>
                </div>
                <div className="grow">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                    <h3 className="font-bold text-lg text-white">{msg.subject}</h3>
                    <span className="text-xs font-mono text-gray-500 bg-gray-950 px-3 py-1 rounded-full border border-gray-800">
                      {msg.createdAt?.seconds ? new Date(msg.createdAt.seconds * 1000).toLocaleDateString() : 'Just now'}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-2 mb-4 text-xs font-medium">
                    <span className="text-blue-400">{msg.firstName}</span>
                    <span className="w-1 h-1 rounded-full bg-gray-600"></span>
                    <span className="text-gray-500">{msg.email}</span>
                  </div>
                  
                  <div className="text-sm bg-gray-950 p-5 rounded-xl text-gray-300 leading-relaxed border border-gray-800/50">
                    "{msg.message}"
                  </div>
                  
                  <div className="mt-5">
                    <a href={`mailto:${msg.email}`} className="inline-flex items-center gap-2 text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white px-5 py-2.5 rounded-lg transition-all shadow-lg shadow-blue-900/20">
                      <FaReply/> Reply via Email
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* --- EDIT MODAL --- */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 z-50">
          <div className="bg-gray-900 border border-gray-800 w-full sm:max-w-md sm:rounded-2xl rounded-t-3xl shadow-2xl overflow-hidden animate-slide-up sm:animate-fade-in-up">
            <div className="px-6 py-5 border-b border-gray-800 bg-gray-900/50">
               <h2 className="text-xl font-bold text-white">Edit User</h2>
               <p className="text-xs text-gray-500 mt-1">Make changes to the user's profile information.</p>
            </div>
            
            <form onSubmit={handleSaveEdit} className="p-6 space-y-5">
              {[
                { label: "First Name", key: "firstName", type: "text" },
                { label: "Store Name", key: "storeName", type: "text" },
                { label: "Mobile Number", key: "mobile", type: "tel" }
              ].map((field) => (
                <div key={field.key} className="space-y-1.5">
                  <label className="text-xs text-gray-400 font-bold ml-1 uppercase tracking-wider">{field.label}</label>
                  <input 
                    type={field.type}
                    value={formData[field.key] || ''} 
                    onChange={e => setFormData({...formData, [field.key]: e.target.value})} 
                    className="w-full bg-gray-950 p-3.5 rounded-xl border border-gray-800 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all placeholder-gray-600" 
                    placeholder={`Enter ${field.label}`}
                  />
                </div>
              ))}
              
              <div className="flex gap-4 mt-8 pt-2">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 px-4 py-3.5 bg-gray-800 hover:bg-gray-700 rounded-xl text-gray-300 font-semibold transition-colors">Cancel</button>
                <button type="submit" className="flex-1 px-4 py-3.5 bg-blue-600 hover:bg-blue-500 rounded-xl text-white font-bold shadow-lg shadow-blue-900/30 transition-all hover:scale-[1.02]">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;