import React from 'react';
import { Link } from 'react-router-dom';
import { FaRocket, FaLock, FaChartLine, FaCogs, FaMobileAlt, FaCreditCard, FaArrowRight } from 'react-icons/fa';

const Home = () => {
  return (
    <div className="bg-slate-950 min-h-screen text-white font-sans selection:bg-blue-500 selection:text-white overflow-x-hidden">
      
      {/* --- HERO SECTION --- */}
      <section className="relative min-h-screen flex flex-col justify-center items-center text-center px-4 pt-32 pb-20 overflow-hidden">
        
        {/* Animated Background Glows */}
        {/* Updated: w-[500px] -> w-125, h-[500px] -> h-125 */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-125 h-125 bg-blue-600/20 rounded-full blur-[120px] -z-10 animate-pulse"></div>
        {/* Updated: w-[400px] -> w-100, h-[400px] -> h-100 */}
        <div className="absolute bottom-0 right-0 w-100 h-100 bg-purple-600/10 rounded-full blur-[100px] -z-10"></div>

        <div className="animate-fade-in-up max-w-5xl mx-auto z-10">
            <span className="inline-flex items-center gap-2 py-1 px-4 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs md:text-sm font-bold mb-8 hover:bg-blue-500/20 transition-colors cursor-default">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                </span>
                Version 2.0 is Live
            </span>
            
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-extrabold mb-8 tracking-tight leading-[1.1]">
                Manage Your Store <br />
                <span className="bg-linear-to-r from-blue-400 via-purple-400 to-emerald-400 bg-clip-text text-transparent">
                    From The Cloud.
                </span>
            </h1>
            
            <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto mb-12 leading-relaxed px-4">
                Get instant access to a powerful <strong>Admin Dashboard</strong> and <strong>User POS App</strong>. 
                Subscribe once, deploy everywhere. No servers to manage.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center w-full sm:w-auto px-4">
                <Link 
                    to="/services" 
                    className="w-full sm:w-auto px-8 py-4 bg-blue-600 hover:bg-blue-500 rounded-xl font-bold text-lg shadow-lg shadow-blue-600/25 transition-all transform hover:-translate-y-1 hover:shadow-blue-600/40"
                >
                    Start Free Trial
                </Link>
                <a 
                    href="https://social-project-mauve.vercel.app/" 
                    target="_blank" 
                    rel="noreferrer" 
                    className="w-full sm:w-auto px-8 py-4 border border-slate-700 hover:bg-slate-800 hover:border-slate-600 rounded-xl font-bold text-lg text-slate-300 transition-all flex justify-center items-center gap-2 group"
                >
                    Live Demo <FaArrowRight className="group-hover:translate-x-1 transition-transform text-sm" />
                </a>
            </div>
        </div>

        {/* --- HERO IMAGE (3D TILT EFFECT) --- */}
        <div className="mt-20 relative w-full max-w-6xl mx-auto px-4 md:px-8 perspective-1000">
            <div className="relative rounded-2xl border border-slate-800 p-2 bg-slate-900/50 shadow-2xl backdrop-blur-sm transform hover:scale-[1.01] hover:-rotate-1 transition-all duration-700 ease-out group">
                <div className="absolute -inset-1 bg-linear-to-r from-blue-600 to-purple-600 rounded-2xl blur opacity-20 group-hover:opacity-40 transition duration-1000"></div>
                <div className="relative overflow-hidden rounded-xl bg-slate-950">
                    <img 
                      src="/Admindashboard.png" 
                      alt="GSH Admin Dashboard Analytics" 
                      className="w-full h-auto object-cover"
                      loading="eager"
                    />
                    {/* Glossy Reflection Overlay */}
                    <div className="absolute inset-0 bg-linear-to-tr from-white/5 to-transparent pointer-events-none"></div>
                </div>
            </div>
        </div>
      </section>

      {/* --- TRUST BADGES --- */}
      <section className="py-12 border-y border-slate-800/50 bg-slate-950/50 relative">
        <div className="max-w-7xl mx-auto px-6 text-center">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-8">Trusted by Modern Retailers</p>
            <div className="flex flex-wrap justify-center items-center gap-8 md:gap-16 opacity-60 grayscale hover:grayscale-0 transition-all duration-500">
                <div className="flex items-center gap-2 text-xl md:text-2xl font-bold text-slate-300"><FaRocket className="text-blue-500"/> Retail<span className="text-white">Pro</span></div>
                <div className="hidden md:block w-px h-8 bg-slate-800"></div>
                <div className="flex items-center gap-2 text-xl md:text-2xl font-bold text-slate-300"><FaCogs className="text-purple-500"/> Shop<span className="text-white">Flow</span></div>
                <div className="hidden md:block w-px h-8 bg-slate-800"></div>
                <div className="flex items-center gap-2 text-xl md:text-2xl font-bold text-slate-300"><FaChartLine className="text-emerald-500"/> Inventory<span className="text-white">X</span></div>
            </div>
        </div>
      </section>

      {/* --- APP SHOWCASE (GRID) --- */}
      <section className="py-24 px-4 bg-slate-900/30">
        <div className="max-w-7xl mx-auto">
            <div className="text-center mb-20">
                <h2 className="text-blue-500 font-bold tracking-wider uppercase mb-3 text-sm">The Ecosystem</h2>
                <h3 className="text-3xl md:text-5xl font-bold text-white mb-6">Complete Digital Experience</h3>
                <p className="text-slate-400 max-w-2xl mx-auto text-lg">
                    Your subscription includes a stunning, customer-facing storefront and mobile-ready user apps.
                </p>
            </div>

            {/* Responsive Grid: 1 col mobile, 2 col tablet/desktop */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
                
                {/* Card 1 */}
                <div className="group rounded-3xl overflow-hidden border border-slate-800 bg-slate-950 shadow-2xl hover:border-blue-500/40 hover:shadow-blue-900/10 transition-all duration-500 relative">
                    <div className="p-6 border-b border-slate-800 bg-slate-900/50 flex items-center justify-between">
                        <h4 className="text-xl font-bold flex items-center gap-3"><FaRocket className="text-blue-400"/> Landing Page</h4>
                        <div className="flex gap-1.5">
                            <div className="w-3 h-3 rounded-full bg-red-500/20 border border-red-500/50"></div>
                            <div className="w-3 h-3 rounded-full bg-yellow-500/20 border border-yellow-500/50"></div>
                            <div className="w-3 h-3 rounded-full bg-green-500/20 border border-green-500/50"></div>
                        </div>
                    </div>
                    {/* Updated: aspect-[16/10] -> aspect-16/10 */}
                    <div className="relative overflow-hidden aspect-16/10">
                        <img src="/Landing.png" alt="Store Landing Page" className="w-full h-full object-cover object-top opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700" />
                        <div className="absolute inset-0 bg-linear-to-t from-slate-950 via-transparent to-transparent opacity-60"></div>
                    </div>
                </div>

                {/* Card 2 */}
                <div className="group rounded-3xl overflow-hidden border border-slate-800 bg-slate-950 shadow-2xl hover:border-purple-500/40 hover:shadow-purple-900/10 transition-all duration-500 relative">
                    <div className="p-6 border-b border-slate-800 bg-slate-900/50 flex items-center justify-between">
                        <h4 className="text-xl font-bold flex items-center gap-3"><FaMobileAlt className="text-purple-400"/> User Dashboard</h4>
                        <div className="flex gap-1.5">
                            <div className="w-3 h-3 rounded-full bg-slate-700"></div>
                            <div className="w-3 h-3 rounded-full bg-slate-700"></div>
                        </div>
                    </div>
                    {/* Updated: aspect-[16/10] -> aspect-16/10 */}
                    <div className="relative overflow-hidden aspect-16/10">
                        <img src="/Userdashboard.png" alt="User Products Page" className="w-full h-full object-cover object-top opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700" />
                        <div className="absolute inset-0 bg-linear-to-t from-slate-950 via-transparent to-transparent opacity-60"></div>
                    </div>
                </div>

                {/* Card 3 */}
                <div className="group rounded-3xl overflow-hidden border border-slate-800 bg-slate-950 shadow-2xl hover:border-emerald-500/40 hover:shadow-emerald-900/10 transition-all duration-500 relative">
                     <div className="p-6 border-b border-slate-800 bg-slate-900/50 flex items-center justify-between">
                        <h4 className="text-xl font-bold flex items-center gap-3"><FaCogs className="text-emerald-400"/> Smart Cart</h4>
                        <div className="flex gap-1.5">
                            <div className="w-3 h-3 rounded-full bg-slate-700"></div>
                            <div className="w-3 h-3 rounded-full bg-slate-700"></div>
                        </div>
                    </div>
                    {/* Updated: aspect-[16/10] -> aspect-16/10 */}
                    <div className="relative overflow-hidden aspect-16/10">
                        <img src="/Screenshot 2026-01-21 141732.png" alt="Shopping Cart" className="w-full h-full object-cover object-top opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700" />
                        <div className="absolute inset-0 bg-linear-to-t from-slate-950 via-transparent to-transparent opacity-60"></div>
                    </div>
                </div>

                {/* Card 4 */}
                <div className="group rounded-3xl overflow-hidden border border-slate-800 bg-slate-950 shadow-2xl hover:border-pink-500/40 hover:shadow-pink-900/10 transition-all duration-500 relative">
                     <div className="p-6 border-b border-slate-800 bg-slate-900/50 flex items-center justify-between">
                        <h4 className="text-xl font-bold flex items-center gap-3"><FaCreditCard className="text-pink-400"/> Payments</h4>
                        <div className="flex gap-1.5">
                            <div className="w-3 h-3 rounded-full bg-slate-700"></div>
                            <div className="w-3 h-3 rounded-full bg-slate-700"></div>
                        </div>
                    </div>
                    {/* Updated: aspect-[16/10] -> aspect-16/10 */}
                    <div className="relative overflow-hidden aspect-16/10">
                        <img src="/Screenshot 2026-01-21 141822.png" alt="Secure Payment" className="w-full h-full object-cover object-top opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700" />
                        <div className="absolute inset-0 bg-linear-to-t from-slate-950 via-transparent to-transparent opacity-60"></div>
                    </div>
                </div>

            </div>
        </div>
      </section>

      {/* --- HOW IT WORKS (CARDS) --- */}
      <section className="py-24 px-6 bg-slate-950 relative overflow-hidden">
        {/* Background blobs */}
        <div className="absolute -right-20 top-20 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -left-20 bottom-20 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="max-w-7xl mx-auto relative z-10">
            <div className="text-center mb-16">
                <h2 className="text-blue-500 font-bold tracking-wider uppercase mb-3 text-sm">Workflow</h2>
                <h3 className="text-3xl md:text-5xl font-bold text-white">How It Works</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Step 1 */}
                <div className="p-8 rounded-2xl bg-slate-900/50 backdrop-blur-sm border border-slate-800 hover:border-blue-500/50 transition-all duration-300 relative group hover:-translate-y-2">
                    <div className="absolute top-4 right-6 text-6xl font-black text-slate-800/50 -z-10 group-hover:text-blue-900/20 transition-colors select-none">01</div>
                    <div className="w-16 h-16 bg-blue-500/20 rounded-2xl flex items-center justify-center text-3xl mb-6 text-blue-400 group-hover:bg-blue-500 group-hover:text-white transition-all shadow-lg shadow-blue-500/10">💳</div>
                    <h4 className="text-xl font-bold mb-3">Subscribe to a Plan</h4>
                    <p className="text-slate-400 text-sm leading-relaxed">Choose the package that fits your store. From single POS terminals to full Enterprise admin access.</p>
                </div>

                {/* Step 2 */}
                <div className="p-8 rounded-2xl bg-slate-900/50 backdrop-blur-sm border border-slate-800 hover:border-emerald-500/50 transition-all duration-300 relative group hover:-translate-y-2">
                    <div className="absolute top-4 right-6 text-6xl font-black text-slate-800/50 -z-10 group-hover:text-emerald-900/20 transition-colors select-none">02</div>
                    <div className="w-16 h-16 bg-emerald-500/20 rounded-2xl flex items-center justify-center text-3xl mb-6 text-emerald-400 group-hover:bg-emerald-500 group-hover:text-white transition-all shadow-lg shadow-emerald-500/10">🔑</div>
                    <h4 className="text-xl font-bold mb-3">Get Credentials</h4>
                    <p className="text-slate-400 text-sm leading-relaxed">Instantly receive your secure Admin and User Login IDs via email. Your dedicated database is created automatically.</p>
                </div>

                {/* Step 3 */}
                <div className="p-8 rounded-2xl bg-slate-900/50 backdrop-blur-sm border border-slate-800 hover:border-purple-500/50 transition-all duration-300 relative group hover:-translate-y-2">
                    <div className="absolute top-4 right-6 text-6xl font-black text-slate-800/50 -z-10 group-hover:text-purple-900/20 transition-colors select-none">03</div>
                    <div className="w-16 h-16 bg-purple-500/20 rounded-2xl flex items-center justify-center text-3xl mb-6 text-purple-400 group-hover:bg-purple-500 group-hover:text-white transition-all shadow-lg shadow-purple-500/10">🚀</div>
                    <h4 className="text-xl font-bold mb-3">Login & Manage</h4>
                    <p className="text-slate-400 text-sm leading-relaxed">Visit our cloud platform, log in, and start managing inventory, sales, and employees immediately.</p>
                </div>
            </div>
        </div>
      </section>

      {/* --- FEATURES & CONTACT PREVIEW --- */}
      <section className="py-24 px-6 bg-slate-900/20">
        <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
                <div className="order-2 md:order-1">
                    <h2 className="text-4xl md:text-5xl font-bold mb-6 leading-tight">Support when <br/> <span className="text-blue-500">you need it.</span></h2>
                    <p className="text-slate-400 text-lg mb-10 leading-relaxed">We don't just provide software; we provide a partnership. Our support channels are always open to ensure your business never stops.</p>
                    
                    <div className="space-y-8">
                        <div className="flex gap-5 group">
                            <div className="w-14 h-14 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-400 shrink-0 group-hover:bg-blue-500 group-hover:text-white transition-all"><FaChartLine size={24} /></div>
                            <div>
                                <h4 className="text-xl font-bold mb-1 group-hover:text-blue-400 transition-colors">Real-time Analytics</h4>
                                <p className="text-slate-400 text-sm">Track daily sales, profits, and top-performing items instantly.</p>
                            </div>
                        </div>
                        <div className="flex gap-5 group">
                            <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 shrink-0 group-hover:bg-emerald-500 group-hover:text-white transition-all"><FaLock size={24} /></div>
                            <div>
                                <h4 className="text-xl font-bold mb-1 group-hover:text-emerald-400 transition-colors">Enterprise Security</h4>
                                <p className="text-slate-400 text-sm">Role-based access control keeps your sensitive data safe.</p>
                            </div>
                        </div>
                    </div>
                </div>
                
                {/* Contact Image Feature */}
                <div className="relative order-1 md:order-2">
                    <div className="absolute -inset-2 bg-linear-to-r from-blue-600 to-emerald-600 rounded-2xl opacity-20 blur-2xl"></div>
                    <img 
                        src="/Screenshot 2026-01-21 141714.png" 
                        alt="Contact Support Page" 
                        className="relative rounded-2xl border border-slate-700 shadow-2xl w-full h-auto transform md:rotate-3 hover:rotate-0 transition-all duration-500"
                    />
                </div>
            </div>
        </div>
      </section>

      {/* --- CTA BOTTOM --- */}
      <section className="py-20 px-4">
        <div className="max-w-5xl mx-auto bg-linear-to-br from-blue-900/40 to-slate-900 border border-blue-500/30 rounded-3xl p-8 md:p-16 text-center relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/20 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/3"></div>
            
            <h2 className="text-3xl md:text-5xl font-bold mb-6 relative z-10">Ready to modernize your store?</h2>
            <p className="text-slate-300 text-lg mb-10 max-w-xl mx-auto relative z-10">Join hundreds of retailers who have switched to GSH Services for better control and higher profits.</p>
            
            <div className="relative z-10 flex flex-col sm:flex-row justify-center gap-4">
                <Link to="/services" className="inline-block px-10 py-4 bg-white text-slate-950 font-bold text-lg rounded-xl hover:bg-blue-50 transition-all hover:scale-105 shadow-xl">
                    View Pricing & Plans
                </Link>
                <Link to="/contact" className="inline-block px-10 py-4 bg-transparent border border-white/20 text-white font-bold text-lg rounded-xl hover:bg-white/5 transition-all">
                    Contact Sales
                </Link>
            </div>
        </div>
      </section>

    </div>
  );
};

export default Home;