import React, { useEffect, useState } from 'react';
import { db, auth } from '../firebase';
import { 
  collection, updateDoc, deleteDoc, doc, getDoc, 
  query, orderBy, onSnapshot, setDoc, serverTimestamp 
} from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import toast, { Toaster } from 'react-hot-toast';
import { 
  FaUsers, FaTrash, FaSearch, FaToggleOn, FaToggleOff, FaEdit, 
  FaPhone, FaEnvelope, FaUserCircle, FaReply, FaPlus, FaLock,
  FaCalendarAlt, FaCreditCard, FaTimes, FaShieldAlt, FaMapMarkerAlt,
  FaUser, FaStore, FaBuilding, FaGlobe, FaCamera, FaEye, FaEyeSlash, FaHistory, FaCog,
  FaCheckCircle, FaExclamationCircle, FaIdBadge
} from 'react-icons/fa';

// --- Shared Input Component ---
const InputField = ({ icon: Icon, type, placeholder, value, onChange, fullWidth = false, isPassword = false, showPass, setShowPass }) => (
  <div className={`relative group ${fullWidth ? 'col-span-1 md:col-span-2' : 'col-span-1'}`}>
    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-400 transition-colors z-10 pointer-events-none">
      <Icon />
    </div>
    <input 
      type={isPassword ? (showPass ? "text" : "password") : type} 
      placeholder={placeholder} 
      value={value} 
      onChange={(e) => onChange(e.target.value)} 
      className="w-full bg-slate-950/50 border border-slate-800 rounded-xl py-3 pl-11 pr-10 text-white placeholder:text-slate-600 focus:border-blue-500 focus:bg-slate-900 outline-none transition-all text-sm font-medium shadow-sm"
    />
    {isPassword && (
      <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white px-3">
        {showPass ? <FaEyeSlash size={14}/> : <FaEye size={14}/>}
      </button>
    )}
  </div>
);

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('users');
  const [stores, setStores] = useState([]);
  const [messages, setMessages] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [adminFullData, setAdminFullData] = useState(null);
  const [stats, setStats] = useState({ total: 0, active: 0, inactive: 0 });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add'); 
  const [selectedId, setSelectedId] = useState(null);
  const [showP, setShowP] = useState(false);
  const [showCP, setShowCP] = useState(false);

  const [formData, setFormData] = useState({
    firstName: "", lastName: "", storeName: "", email: "", mobile: "",
    address: "", city: "", pincode: "", country: "",
    password: "", confirmPassword: "", profileImage: "",
    subscriptionStatus: "inactive"
  });

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const docSnap = await getDoc(doc(db, "adminDetails", user.uid));
        if (docSnap.exists()) setAdminFullData({ id: user.uid, ...docSnap.data() });
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    setLoading(true);
    let unsub;

    if (activeTab === 'users') {
      unsub = onSnapshot(collection(db, "adminDetails"), (uSnap) => {
        const users = uSnap.docs.map(d => ({ id: d.id, ...d.data() }));
        const activeCount = users.filter(u => u.subscriptionStatus === 'active').length;
        setStats({ total: users.length, active: activeCount, inactive: users.length - activeCount });

        onSnapshot(collection(db, "subscribed_payments"), (pSnap) => {
          const payments = pSnap.docs.map(d => ({ id: d.id, ...d.data() }));
          const combined = users.map(u => ({
            ...u,
            history: payments.filter(p => p.email === u.email).sort((a,b) => (b.purchasedAt?.seconds || 0) - (a.purchasedAt?.seconds || 0))
          }));
          setStores(combined);
          setLoading(false);
        });
      });
    } else if (activeTab === 'subscriptions') {
      const q = query(collection(db, "subscribed_payments"), orderBy("purchasedAt", "desc"));
      unsub = onSnapshot(q, (snap) => {
        setSubscriptions(snap.docs.map(d => ({ id: d.id, ...d.data() })));
        setLoading(false);
      }, (err) => { console.error(err); setLoading(false); });
    } else if (activeTab === 'messages') {
      const q = query(collection(db, "contact_messages"), orderBy("createdAt", "desc"));
      unsub = onSnapshot(q, (snap) => {
        setMessages(snap.docs.map(d => ({ id: d.id, ...d.data() })));
        setLoading(false);
      }, (err) => { console.error(err); setLoading(false); });
    }
    return () => unsub && unsub();
  }, [activeTab]);

  const handleAction = async (e) => {
    e.preventDefault();
    const tId = toast.loading("Processing...");
    try {
      if (modalMode === 'add') {
        const storeId = `STR-${Date.now().toString(36).toUpperCase()}`;
        await setDoc(doc(collection(db, "adminDetails")), { ...formData, storeId, createdAt: serverTimestamp() });
        toast.success("Merchant Created", { id: tId });
      } else {
        await updateDoc(doc(db, "adminDetails", selectedId), formData);
        toast.success("Updated Successfully", { id: tId });
      }
      setIsModalOpen(false);
    } catch (err) { toast.error(err.message, { id: tId }); }
  };

  return (
    <div className="min-h-screen bg-[#020617] text-slate-300 font-sans pb-24 md:pb-6">
      <Toaster position="top-center" />
      
      <nav className="top-0 z-50 bg-[#020617]/90 backdrop-blur-xl border-b border-white/5 px-4 md:px-8 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600 rounded-lg shadow-lg shadow-blue-600/20"><FaShieldAlt className="text-white" /></div>
            <h1 className="text-xs font-black text-white uppercase tracking-[0.2em] hidden md:block">Admin-GSH-Services</h1>
          </div>
          <div className="flex bg-white/5 p-1 rounded-xl border border-white/5">
            {['users', 'subscriptions', 'messages'].map(t => (
              <button key={t} onClick={() => setActiveTab(t)} className={`px-4 md:px-6 py-1.5 rounded-lg text-[10px] font-black transition-all uppercase tracking-widest ${activeTab === t ? 'bg-blue-600 text-white' : 'text-slate-500 hover:text-white'}`}>{t}</button>
            ))}
          </div>
          <img src={adminFullData?.profileImage || `https://ui-avatars.com/api/?name=${adminFullData?.firstName || 'A'}`} className="size-10 rounded-xl border-2 border-blue-500/20 object-cover shadow-lg" alt="admin" />
        </div>
      </nav>

      <main className="max-w-7xl mx-auto p-4 md:p-8">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-64"><div className="size-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" /></div>
        ) : (
          <div className="animate-in fade-in duration-500">
            
            {/* --- USERS TAB (No UserCard Changes) --- */}
            {activeTab === 'users' && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                  {[
                    { label: 'Total Users', val: stats.total, icon: <FaUsers/>, color: 'blue' },
                    { label: 'Active Users', val: stats.active, icon: <FaCheckCircle/>, color: 'emerald' },
                    { label: 'Inactive Users', val: stats.inactive, icon: <FaExclamationCircle/>, color: 'rose' }
                  ].map((stat, i) => (
                    <div key={i} className="bg-white/2 border border-white/5 rounded-4xl p-6 flex items-center justify-between group">
                      <div><p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">{stat.label}</p><p className="text-4xl font-black text-white">{stat.val}</p></div>
                      <div className={`size-12 rounded-2xl bg-${stat.color}-500/10 flex items-center justify-center text-${stat.color}-500`}>{stat.icon}</div>
                    </div>
                  ))}
                </div>

                {adminFullData && (
                  <div className="mb-10 bg-linear-to-br from-blue-600/10 to-transparent border border-blue-500/20 rounded-4xl p-6 md:p-8 flex flex-col md:flex-row items-center gap-8 shadow-2xl relative overflow-hidden">
                    <img src={adminFullData.profileImage || `https://ui-avatars.com/api/?name=${adminFullData.firstName}`} className="size-28 md:size-32 rounded-4xl object-cover border-4 border-slate-900 ring-4 ring-blue-500/20" alt="Admin" />
                    <div className="grow text-center md:text-left">
                      <h2 className="text-2xl md:text-3xl font-black text-white tracking-tight">{adminFullData.firstName} {adminFullData.lastName}</h2>
                      <p className="text-blue-500 text-sm font-bold uppercase tracking-widest mt-1">Master Admin • {adminFullData.storeName}</p>
                      <div className="flex flex-wrap justify-center md:justify-start gap-4 mt-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                        <span className="flex items-center gap-2 bg-white/5 px-3 py-1 rounded-lg"><FaEnvelope className="text-blue-500/50"/> {adminFullData.email}</span>
                        <span className="flex items-center gap-2 bg-white/5 px-3 py-1 rounded-lg"><FaPhone className="text-blue-500/50"/> {adminFullData.mobile}</span>
                      </div>
                    </div>
                    <button onClick={() => { setSelectedId(adminFullData.id); setFormData(adminFullData); setModalMode('edit'); setIsModalOpen(true); }} className="p-3 bg-white/5 rounded-xl hover:bg-blue-600 transition-colors self-start"><FaCog/></button>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {stores.filter(s => s.storeName?.toLowerCase().includes(searchTerm.toLowerCase())).map(store => (
                     <div key={store.id} className="bg-white/3 border border-white/5 rounded-4xl overflow-hidden flex flex-col shadow-xl group">
                        <div className="p-6">
                          <div className="flex justify-between items-start mb-4">
                            <div className="size-16 rounded-2xl overflow-hidden bg-slate-900 border-2 border-white/5">
                              {store.profileImage ? <img src={store.profileImage} className="size-full object-cover" alt="p" /> : <div className="size-full flex items-center justify-center text-slate-700"><FaUser size={24}/></div>}
                            </div>
                            <span className={`px-3 py-1.5 rounded-full text-[9px] font-black tracking-widest border ${store.subscriptionStatus === 'active' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border-rose-500/20'}`}>{store.subscriptionStatus.toUpperCase()}</span>
                          </div>
                          <h3 className="font-bold text-white text-lg truncate group-hover:text-blue-400 transition-colors">{store.storeName}</h3>
                          <p className="text-[10px] text-slate-500 font-bold uppercase mt-1">ID: {store.storeId}</p>
                        </div>
                        <div className="px-6 py-4 space-y-3 text-[11px] text-slate-400 border-t border-white/5 bg-black/10">
                          <div className="flex items-center gap-3"><FaUserCircle className="text-blue-500/40" /> <span>{store.firstName} {store.lastName}</span></div>
                          <div className="flex items-center gap-3"><FaEnvelope className="text-blue-500/40" /> <span className="truncate">{store.email}</span></div>
                        </div>
                        <div className="px-6 py-5 bg-black/30 border-t border-white/5 grow">
                          <div className="flex items-center justify-between mb-4 text-[9px] font-black text-slate-500 uppercase tracking-widest">
                              <span className="flex items-center gap-2"><FaHistory/> Ledger</span>
                              <span className="text-blue-500 bg-blue-500/10 px-2 py-0.5 rounded-full">{store.history?.length || 0}</span>
                          </div>
                          <div className="space-y-2 max-h-32 overflow-y-auto custom-scrollbar pr-1">
                            {store.history?.length > 0 ? store.history.map((p, idx) => (
                              <div key={idx} className="flex justify-between items-center bg-white/2 p-2.5 rounded-xl border border-white/5">
                                <div><p className="text-[10px] text-white font-bold">{p.planName}</p><p className="text-[8px] text-slate-500">{p.purchasedAt?.seconds ? new Date(p.purchasedAt.seconds * 1000).toLocaleDateString() : 'N/A'}</p></div>
                                <div className="text-[10px] font-black text-emerald-400">₹{p.amount}</div>
                              </div>
                            )) : <div className="text-[10px] text-slate-600 italic py-4 text-center">No history</div>}
                          </div>
                        </div>
                        <div className="p-4 bg-white/4 border-t border-white/5 flex items-center justify-between">
                          <button onClick={() => updateDoc(doc(db, "adminDetails", store.id), { subscriptionStatus: store.subscriptionStatus === 'active' ? 'inactive' : 'active' })}>
                             {store.subscriptionStatus === 'active' ? <FaToggleOn size={24} className="text-emerald-500" /> : <FaToggleOff size={24} className="text-slate-700" />}
                          </button>
                          <div className="flex gap-2">
                            <button onClick={() => { setSelectedId(store.id); setFormData(store); setModalMode('edit'); setIsModalOpen(true); }} className="p-2 bg-white/5 rounded-lg text-white"><FaEdit/></button>
                            <button onClick={() => deleteDoc(doc(db, "adminDetails", store.id))} className="p-2 bg-white/5 rounded-lg text-rose-500"><FaTrash/></button>
                          </div>
                        </div>
                     </div>
                  ))}
                </div>
              </>
            )}

            {/* --- SUBSCRIPTIONS TAB (DETAILED) --- */}
            {activeTab === 'subscriptions' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {subscriptions.map(sub => (
                  <div key={sub.id} className="bg-white/2 p-6 rounded-4xl border border-white/5 relative overflow-hidden animate-in fade-in slide-in-from-bottom-3">
                    <div className="flex justify-between items-start mb-6">
                      <div className="size-12 bg-emerald-500/10 rounded-2xl flex items-center justify-center text-emerald-500 shadow-inner"><FaCreditCard size={20}/></div>
                      <div className="text-right">
                        <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Transaction Ref</p>
                        <p className="text-[10px] text-white font-mono">#{sub.id.slice(-10)}</p>
                      </div>
                    </div>
                    <p className="text-xs text-blue-500 font-bold uppercase tracking-widest mb-1">{sub.planName}</p>
                    <p className="text-4xl font-black text-white mb-6">₹{sub.amount}</p>
                    <div className="space-y-3 text-[11px] border-t border-white/5 pt-6 text-slate-400">
                      <div className="flex justify-between items-center"><span className="flex items-center gap-2 uppercase font-black text-[9px] text-slate-500 tracking-tighter"><FaStore size={10}/> Store Name</span><span className="text-white font-bold">{sub.storeName}</span></div>
                      <div className="flex justify-between items-center"><span className="flex items-center gap-2 uppercase font-black text-[9px] text-slate-500 tracking-tighter"><FaUserCircle size={10}/> Paid By</span><span className="text-white">{sub.customerName}</span></div>
                      <div className="flex justify-between items-center"><span className="flex items-center gap-2 uppercase font-black text-[9px] text-slate-500 tracking-tighter"><FaCalendarAlt size={10}/> Purchase Date</span><span className="text-white">{sub.purchasedAt?.seconds ? new Date(sub.purchasedAt.seconds * 1000).toLocaleDateString() : 'N/A'}</span></div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* --- MESSAGES TAB (DETAILED) --- */}
            {activeTab === 'messages' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {messages.map(msg => (
                  <div key={msg.id} className="bg-white/2 p-6 rounded-4xl border border-white/5 flex flex-col group transition-all animate-in fade-in slide-in-from-bottom-3">
                    <div className="flex justify-between items-start mb-6">
                      <div className="size-12 bg-blue-600/10 rounded-2xl flex items-center justify-center text-blue-500 shadow-inner"><FaEnvelope size={20}/></div>
                      <a href={`mailto:${msg.email}`} className="size-10 bg-white/5 rounded-xl flex items-center justify-center text-slate-400 hover:text-white transition-all"><FaReply size={14}/></a>
                    </div>
                    <h4 className="text-white font-bold text-lg tracking-tight mb-1 truncate">{msg.subject}</h4>
                    <p className="text-[10px] text-blue-500 font-black uppercase tracking-widest mb-4 truncate">{msg.email}</p>
                    <div className="grow bg-black/40 p-5 rounded-2xl border border-white/5 text-[13px] text-slate-400 italic leading-relaxed">"{msg.message}"</div>
                    <div className="mt-6 flex items-center gap-3 pt-6 border-t border-white/5">
                      <div className="size-10 rounded-xl bg-slate-800 flex items-center justify-center font-black text-white text-xs">{msg.firstName?.charAt(0)}</div>
                      <div>
                        <p className="text-[11px] font-black text-white uppercase leading-none">{msg.firstName}</p>
                        <p className="text-[9px] text-slate-600 font-bold uppercase mt-1 tracking-tighter flex items-center gap-1"><FaIdBadge size={8}/> Inquiry ID: {msg.id.slice(-6)}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* --- Global Modal (Signup Inspired) --- */}
      {isModalOpen && (
        <div className="fixed inset-0 z-100 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 w-full max-w-2xl rounded-4xl border border-white/10 p-8 overflow-y-auto max-h-[90vh]">
            <div className="flex justify-between items-center mb-10">
              <h2 className="text-2xl font-black text-white uppercase tracking-tight">{modalMode === 'add' ? 'New Merchant' : 'Update Record'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="size-10 flex items-center justify-center bg-white/5 rounded-xl text-slate-500 hover:text-white transition-all"><FaTimes size={20}/></button>
            </div>
            <form onSubmit={handleAction} className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <InputField icon={FaUser} type="text" placeholder="First Name" value={formData.firstName} onChange={v => setFormData({...formData, firstName: v})} />
              <InputField icon={FaUser} type="text" placeholder="Last Name" value={formData.lastName} onChange={v => setFormData({...formData, lastName: v})} />
              <InputField icon={FaStore} type="text" placeholder="Store Name" value={formData.storeName} onChange={v => setFormData({...formData, storeName: v})} fullWidth />
              <InputField icon={FaEnvelope} type="email" placeholder="Email Address" value={formData.email} onChange={v => setFormData({...formData, email: v})} />
              <InputField icon={FaPhone} type="tel" placeholder="Mobile Number" value={formData.mobile} onChange={v => setFormData({...formData, mobile: v})} />
              <InputField icon={FaLock} type="password" placeholder="Password" value={formData.password} onChange={v => setFormData({...formData, password: v})} isPassword showPass={showP} setShowPass={setShowP} />
              <InputField icon={FaLock} type="password" placeholder="Confirm" value={formData.confirmPassword} onChange={v => setFormData({...formData, confirmPassword: v})} isPassword showPass={showCP} setShowPass={setShowCP} />
              <div className="md:col-span-2 pt-10">
                <button type="submit" className="w-full py-4 bg-blue-600 text-white rounded-2xl font-black uppercase tracking-widest shadow-lg shadow-blue-600/30">Confirm Registry</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;