import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Edit, Trash2, X, Search, MapPin, Star, ArrowRight, Facebook, Twitter, Instagram, Phone, Mail, Clock, Globe, Leaf, Users2, LogOut, CheckCircle, XCircle, LayoutDashboard, Package, UserCheck, Send, DollarSign, Building, Target, Eye, ChevronDown, Upload } from 'lucide-react';
import axios from 'axios';

// Helper for class names
const cn = (...classes) => classes.filter(Boolean).join(' ');

// --- API Configuration ---
const apiClient = axios.create({
  baseURL: 'http://localhost:5001/api', // Your backend server URL
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers['x-auth-token'] = token;
  }
  return config;
});


// --- UI COMPONENTS ---
const Button = ({ children, className, ...props }) => {
    return (<motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className={cn("px-8 py-3 font-semibold rounded-lg transition-all duration-300 flex items-center justify-center gap-2 shadow-lg", className)} {...props}>{children}</motion.button>);
};

const PackageCard = ({ pkg, index, onViewDetails }) => (
    <motion.div 
        initial={{ opacity: 0, y: 50 }} 
        whileInView={{ opacity: 1, y: 0 }} 
        viewport={{ once: true }} 
        transition={{ duration: 0.5, delay: index * 0.1 }} 
        className="bg-white rounded-2xl shadow-xl overflow-hidden group transform hover:-translate-y-2 transition-transform duration-300 border border-slate-100 flex flex-col"
    >
        <div className="relative overflow-hidden">
            <img 
                src={pkg.image.startsWith('http') ? pkg.image : `http://localhost:5001/${pkg.image}`} 
                alt={pkg.title} 
                className="w-full h-60 object-cover group-hover:scale-110 transition-transform duration-500" 
                onError={(e) => { e.target.onerror = null; e.target.src='https://placehold.co/600x400/cccccc/ffffff?text=Image+Error'; }} 
            />
            <div className="absolute top-0 left-0 right-0 h-full bg-gradient-to-t from-black/60 to-transparent"></div>
            <div className="absolute top-4 right-4 bg-white/90 text-teal-700 px-3 py-1 rounded-full text-sm font-bold backdrop-blur-sm">{pkg.duration || "N/A"}</div>
        </div>
        <div className="p-6 flex flex-col flex-grow">
            <div className="flex justify-between items-start mb-3">
                <h3 className="text-xl font-bold text-slate-800">{pkg.title || "Untitled Package"}</h3>
                <div className="flex items-center gap-1 bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full text-sm font-semibold">
                    <Star size={14} className="fill-current" />
                    <span>{pkg.rating?.toFixed(1) || "N/A"}</span>
                </div>
            </div>
            <p className="text-sm flex items-center text-slate-500 mb-4"><MapPin size={14} className="mr-1.5 flex-shrink-0" /> {pkg.location || "Unknown Location"}</p>
            <p className="text-slate-600 text-sm mb-6 flex-grow">{pkg.description?.substring(0, 90) || "No description available."}...</p>
            <div className="flex justify-between items-center mt-auto">
                <div className="text-2xl font-bold text-slate-800">${pkg.price || 0}<span className="text-sm font-normal text-slate-500">/person</span></div>
                <button onClick={() => onViewDetails(pkg)} className="font-semibold text-teal-600 hover:text-teal-700 flex items-center gap-1 group/link">
                    Details
                    <ArrowRight size={16} className="transition-transform group-hover/link:translate-x-1" />
                </button>
            </div>
        </div>
    </motion.div>
);

// --- LAYOUT COMPONENTS ---
const Navbar = ({ activePage, setActivePage, isAuthenticated, handleLogout }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const isTransparentNav = activePage === 'Home' && !isScrolled;
  useEffect(() => { const handleScroll = () => setIsScrolled(window.scrollY > 10); window.addEventListener('scroll', handleScroll); return () => window.removeEventListener('scroll', handleScroll); }, []);
  const navLinks = ["Home", "Packages", "About", "Contact"];
  if (isAuthenticated) { navLinks.push("Admin"); }
  return (<header className={cn("fixed top-0 left-0 right-0 z-50 transition-all duration-300", isTransparentNav ? "bg-transparent" : "bg-white/80 shadow-md backdrop-blur-lg border-b border-slate-200/50")}><div className="container mx-auto px-6 py-4 flex justify-between items-center"><div className={cn("text-3xl font-bold cursor-pointer transition-colors duration-300", isTransparentNav ? "text-white" : "text-teal-600")} onClick={() => setActivePage('Home')}>Voyage</div><nav className="hidden md:flex items-center space-x-8">{navLinks.map(link => (<a key={link} href="#" className={cn("pb-1 border-b-2 transition-all duration-300 font-medium text-lg relative", activePage === link ? (isTransparentNav ? "border-white text-white" : "border-teal-500 text-teal-600") : (isTransparentNav ? "text-slate-200 border-transparent hover:text-white" : "text-slate-600 border-transparent hover:text-teal-600"))} onClick={(e) => { e.preventDefault(); setActivePage(link); window.scrollTo(0,0); }}>{link}{activePage === link && <motion.div className={cn("absolute -bottom-1 left-0 right-0 h-0.5", isTransparentNav ? "bg-white" : "bg-teal-500")} layoutId="underline" />}</a>))}</nav><div className="flex items-center space-x-2">{isAuthenticated ? (<Button onClick={handleLogout} className="hidden md:flex bg-teal-100 text-teal-700 hover:bg-teal-200 shadow-none">Logout</Button>) : (<Button onClick={() => setActivePage('Login')} className={cn("hidden md:flex", isTransparentNav ? "bg-white text-teal-700 hover:bg-slate-100 shadow-none" : "bg-teal-600 text-white hover:bg-teal-700 shadow-teal-500/30")}>Login</Button>)}</div></div></header>);
};
const Footer = ({ setActivePage }) => {
    const [email, setEmail] = useState('');
    const [subscribed, setSubscribed] = useState(false);
    const handleSubscribe = (e) => { e.preventDefault(); console.log(`Subscribed with email: ${email}`); setSubscribed(true); setEmail(''); setTimeout(() => setSubscribed(false), 3000); };
    const footerLinks = ["Home", "Packages", "About", "Contact"];
    return (<footer className="bg-slate-900 text-slate-300"><div className="container mx-auto px-6 py-16"><div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12"><div><h3 className="text-3xl font-bold mb-4 text-teal-400">Voyage</h3><p className="text-slate-400">Crafting unforgettable journeys to the world's most wondrous destinations.</p><div className="flex space-x-4 mt-6"><a href="#" className="text-slate-400 hover:text-teal-400 transition"><Facebook size={24} /></a><a href="#" className="text-slate-400 hover:text-teal-400 transition"><Twitter size={24} /></a><a href="#" className="text-slate-400 hover:text-teal-400 transition"><Instagram size={24} /></a></div></div><div><h4 className="font-semibold text-lg mb-4 text-white">Quick Links</h4><ul className="space-y-3">{footerLinks.map(link => (<li key={link}><a href="#" onClick={(e) => {e.preventDefault(); setActivePage(link)}} className="text-slate-400 hover:text-teal-400 transition">{link}</a></li>))}</ul></div><div><h4 className="font-semibold text-lg mb-4 text-white">Support</h4><ul className="space-y-3"><li><a href="#" className="text-slate-400 hover:text-teal-400 transition">FAQ</a></li><li><a href="#" className="text-slate-400 hover:text-teal-400 transition">Privacy Policy</a></li><li><a href="#" className="text-slate-400 hover:text-teal-400 transition">Terms of Service</a></li></ul></div><div><h4 className="font-semibold text-lg mb-4 text-white">Stay Connected</h4><p className="text-slate-400 mb-4">Join our newsletter for exclusive deals and travel inspiration.</p><form onSubmit={handleSubscribe}><div className="flex"><input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Your email" className="w-full rounded-l-full px-4 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500" required/><button type="submit" className="bg-teal-500 px-4 rounded-r-full hover:bg-teal-600 text-white">&rarr;</button></div>{subscribed && <p className="text-green-400 text-sm mt-2">Thank you for subscribing!</p>}</form></div></div><div className="border-t border-slate-800 mt-12 pt-8 text-center text-slate-500"><p>&copy; {new Date().getFullYear()} Voyage. All rights reserved.</p></div></div></footer>);
};
const Layout = ({ children, activePage, setActivePage, isAuthenticated, handleLogout }) => {
    const isAdminPage = activePage === 'Admin';
    const isLoginPage = activePage === 'Login';
    if (isAdminPage) { return <>{children}</>; }
    return (<div className="bg-slate-50 text-slate-800 font-sans">
        {!isLoginPage && <Navbar activePage={activePage} setActivePage={setActivePage} isAuthenticated={isAuthenticated} handleLogout={handleLogout} />}
        <main>{children}</main>
        {(!isLoginPage) && <Footer setActivePage={setActivePage} />}
    </div>);
};

// --- PAGE COMPONENTS ---
const HomePage = ({ setActivePage, packages, testimonials, handleAddTestimonial, onViewDetails }) => {
    const [feedbackData, setFeedbackData] = useState({ name: '', feedback: '' });
    const [isSubmitted, setIsSubmitted] = useState(false);
    const handleFeedbackSubmit = (e) => { e.preventDefault(); if(feedbackData.name && feedbackData.feedback) { handleAddTestimonial(feedbackData); setFeedbackData({ name: '', feedback: '' }); setIsSubmitted(true); setTimeout(() => setIsSubmitted(false), 3000); } };
    return (<><section className="relative h-screen text-white flex items-center justify-center"><div className="absolute inset-0 bg-cover bg-center animate-zoom"><div className="absolute inset-0 bg-black bg-opacity-50"></div></div><div className="relative container mx-auto px-6 text-center"><motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} className="text-5xl md:text-7xl font-extrabold leading-tight mb-4 text-shadow-lg">Your Journey Begins Here</motion.h1><motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2 }} className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto text-slate-200 text-shadow">Discover breathtaking destinations and create unforgettable memories.</motion.p><motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.4 }} className="flex gap-4 justify-center"><Button className="text-lg px-8 py-4 bg-teal-600 text-white hover:bg-teal-700 shadow-teal-500/30" onClick={() => setActivePage('Packages')}>Explore Packages</Button><Button className="text-lg px-8 py-4 bg-white text-teal-700 hover:bg-slate-100 shadow-slate-300/30" onClick={() => setActivePage('Contact')}>Contact Us</Button></motion.div></div></section><section className="py-24 bg-white"><div className="container mx-auto px-6"><motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }}><h2 className="text-4xl font-bold text-center mb-4 text-slate-800">Top Destinations</h2><p className="text-lg text-slate-600 text-center mb-16 max-w-2xl mx-auto">Handpicked by our travel experts for an experience of a lifetime.</p></motion.div><div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">{(packages || []).slice(0, 3).map((pkg, index) => <PackageCard key={pkg._id || index} pkg={pkg} index={index} onViewDetails={onViewDetails} />)}</div></div></section><section className="py-24 bg-slate-50"><div className="container mx-auto px-6"><motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }}><h2 className="text-4xl font-bold text-center mb-4 text-slate-800">Why Choose Voyage?</h2><p className="text-lg text-slate-600 text-center mb-16 max-w-2xl mx-auto">We don't just sell trips; we craft experiences that last a lifetime, with a personal touch.</p></motion.div><div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center"><motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: 0.1 }} className="p-6"><div className="mx-auto bg-teal-100 text-teal-600 rounded-full h-20 w-20 flex items-center justify-center mb-6"><Globe size={40} /></div><h3 className="text-xl font-bold mb-2">Expert-Curated Itineraries</h3><p className="text-slate-600">Every destination is handpicked and every itinerary is thoughtfully designed by our travel experts.</p></motion.div><motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: 0.2 }} className="p-6"><div className="mx-auto bg-teal-100 text-teal-600 rounded-full h-20 w-20 flex items-center justify-center mb-6"><Users2 size={40} /></div><h3 className="text-xl font-bold mb-2">Personalized Service</h3><p className="text-slate-600">From the first call to your flight home, we provide 24/7 support and personalized attention.</p></motion.div><motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: 0.3 }} className="p-6"><div className="mx-auto bg-teal-100 text-teal-600 rounded-full h-20 w-20 flex items-center justify-center mb-6"><Leaf size={40} /></div><h3 className="text-xl font-bold mb-2">Sustainable Travel</h3><p className="text-slate-600">We are committed to responsible tourism that respects local cultures and protects the environment.</p></motion.div></div></div></section><section className="py-24 bg-white"><div className="container mx-auto px-6"><motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }}><h2 className="text-4xl font-bold text-center mb-4 text-slate-800">What Our Travelers Say</h2><p className="text-lg text-slate-600 text-center mb-16 max-w-2xl mx-auto">Real stories from our adventurers who have explored the world with us.</p></motion.div><div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">{(testimonials || []).map((testimonial, index) => (<motion.div key={testimonial._id || index} initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: index * 0.1 }} className="bg-slate-50 p-8 rounded-2xl border border-slate-200 flex flex-col items-center text-center transform hover:-translate-y-2 transition-transform duration-300"><svg xmlns="http://www.w3.org/2000/svg" className="w-12 h-12 text-teal-300 mb-6" fill="currentColor" viewBox="0 0 16 16"><path d="M12 12a1 1 0 0 0 1-1V8.558a1 1 0 0 0-1-1h-1.388c0-.351.021-.703.062-1.054.062-.527.21-1.036.465-1.498.254-.462.616-.878 1.08-1.218.463-.34.984-.578 1.572-.698.588-.12 1.236-.144 1.915-.043a1 1 0 0 0 .814-.986V3.364a1 1 0 0 0-.943-.999C13.878 2.267 12.98 2.5 12.28 3.01c-.7.51-1.233 1.21-1.6 2.06-.368.85-.56 1.805-.59 2.834H8.5a1 1 0 0 0-1 1v2.442a1 1 0 0 0 1 1H12zm-8 0a1 1 0 0 0 1-1V8.558a1 1 0 0 0-1-1H2.612c0-.351.021-.703.062-1.054.062-.527.21-1.036.465-1.498.254-.462.616-.878 1.08-1.218.463-.34.984-.578 1.572-.698.588-.12 1.236-.144 1.915-.043a1 1 0 0 0 .814-.986V3.364a1 1 0 0 0-.943-.999C5.878 2.267 4.98 2.5 4.28 3.01c-.7.51-1.233 1.21-1.6 2.06-.368.85-.56 1.805-.59 2.834H.5a1 1 0 0 0-1 1v2.442a1 1 0 0 0 1 1H4z"/></svg><p className="text-slate-600 italic mb-6 text-base">"{testimonial.feedback}"</p><div className="w-12 h-0.5 bg-teal-200 mx-auto"></div><h4 className="font-semibold text-slate-800 mt-5 text-md tracking-wider uppercase">{testimonial.name}</h4></motion.div>))}</div></div></section><section className="py-24 bg-slate-50"><div className="container mx-auto px-6"><motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }} className="bg-teal-600 rounded-3xl p-12 text-white text-center shadow-2xl shadow-teal-500/30 overflow-hidden relative"><div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full"></div><div className="absolute -bottom-16 -left-16 w-56 h-56 bg-white/10 rounded-full"></div><div className="relative z-10"><h2 className="text-4xl font-bold mb-4">Share Your Story</h2><p className="text-lg text-teal-100 mb-8 max-w-2xl mx-auto">Your feedback inspires us and helps other travelers choose their next great adventure.</p><AnimatePresence>{isSubmitted ? (<motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} className="flex flex-col items-center justify-center h-48"><CheckCircle size={64} className="text-white mb-4" /><p className="text-2xl font-semibold">Thank you for your feedback!</p></motion.div>) : (<motion.form onSubmit={handleFeedbackSubmit} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="max-w-xl mx-auto"><div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6"><input type="text" placeholder="Your Name" value={feedbackData.name} onChange={(e) => setFeedbackData({ ...feedbackData, name: e.target.value })} className="w-full bg-white/20 border border-white/30 rounded-lg px-5 py-3 text-white placeholder-teal-100 focus:outline-none focus:ring-2 focus:ring-white transition" required /><input type="email" placeholder="Your Email (Optional)" className="w-full bg-white/20 border border-white/30 rounded-lg px-5 py-3 text-white placeholder-teal-100 focus:outline-none focus:ring-2 focus:ring-white transition" /></div><textarea placeholder="Your Feedback" value={feedbackData.feedback} onChange={(e) => setFeedbackData({ ...feedbackData, feedback: e.target.value })} rows="4" className="w-full bg-white/20 border border-white/30 rounded-2xl px-5 py-3 mb-6 text-white placeholder-teal-100 focus:outline-none focus:ring-2 focus:ring-white transition" required></textarea><Button type="submit" className="bg-white text-teal-600 hover:bg-slate-100 w-full md:w-auto shadow-slate-300/30">Submit Feedback</Button></motion.form>)}</AnimatePresence></div></motion.div></div></section></>);
};
const PackagesPage = ({ packages, onViewDetails }) => { const [activeFilter, setActiveFilter] = useState("All"); const filters = ["All", "Adventure", "Relaxation", "Cultural"]; return (<div className="bg-slate-50 pt-32 pb-24 min-h-screen"><div className="container mx-auto px-6"><h1 className="text-5xl font-extrabold text-center mb-6 text-slate-800">Explore Our Packages</h1><p className="text-xl text-slate-600 text-center mb-16 max-w-3xl mx-auto">Find the perfect adventure that speaks to your soul. We have something for everyone.</p><div className="flex flex-wrap justify-center gap-4 mb-12">{filters.map(filter => (<button key={filter} onClick={() => setActiveFilter(filter)} className={cn("px-6 py-2 font-semibold rounded-full transition-colors duration-300", activeFilter === filter ? "bg-teal-600 text-white shadow-md" : "bg-white text-slate-700 hover:bg-slate-100 border border-slate-200")}>{filter}</button>))} </div><div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">{packages.filter(p => activeFilter === 'All' || p.type === activeFilter).map((pkg, index) => <PackageCard key={pkg._id} pkg={pkg} index={index} onViewDetails={onViewDetails} />)}</div></div></div>); };
const AboutPage = () => (
    <div className="pt-32 pb-24 bg-white min-h-screen">
        <div className="container mx-auto px-6">
            <h1 className="text-5xl font-extrabold text-center mb-6 text-slate-800">About Voyage</h1>
            <p className="text-xl text-slate-600 text-center mb-16 max-w-3xl mx-auto">We believe travel is more than just seeing new places. It's about creating lasting memories, forging new connections, and discovering yourself along the way.</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center mb-24">
                <div><img src="https://placehold.co/600x400/14b8a6/ffffff?text=Our+Story" alt="Our Story" className="rounded-2xl shadow-2xl"/></div>
                <div>
                    <h2 className="text-3xl font-bold mb-4 text-teal-600 flex items-center"><Target className="mr-3" /> Our Mission</h2>
                    <p className="text-slate-600 mb-6 leading-relaxed">To craft unique and immersive travel experiences that go beyond the ordinary. We are dedicated to providing exceptional service, promoting sustainable tourism, and sharing our passion for exploration with the world.</p>
                    <h2 className="text-3xl font-bold mb-4 text-teal-600 flex items-center"><Building className="mr-3" /> Our Story</h2>
                    <p className="text-slate-600 leading-relaxed">Founded in 2010 by a group of passionate travelers, Voyage started with a simple idea: to make authentic travel accessible to everyone. From a small office to a globally recognized brand, our commitment to quality and adventure has never wavered.</p>
                </div>
            </div>

            <h2 className="text-4xl font-bold text-center mb-12 text-slate-800">Meet Our Team</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 text-center">
                {[...Array(4)].map((_, i) => (
                    <div key={i} className="group">
                        <div className="relative overflow-hidden rounded-2xl"><img src={`https://i.pravatar.cc/250?img=${i+10}`} alt="Team Member" className="w-full h-auto rounded-2xl shadow-lg transition-transform duration-500 group-hover:scale-110"/><div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div><div className="absolute bottom-4 left-4 text-white"><h3 className="text-xl font-semibold text-white">{`Person ${i+1}`}</h3><p className="text-teal-300">Travel Specialist</p></div></div>
                    </div>
                ))}
            </div>
        </div>
    </div>
);
const ContactPage = () => {
    const [formData, setFormData] = useState({ name: '', email: '', message: '' });
    const [isSent, setIsSubmitted] = useState(false);
    const handleSubmit = (e) => { e.preventDefault(); console.log('Contact form submitted:', formData); setIsSubmitted(true); setFormData({ name: '', email: '', message: '' }); setTimeout(() => setIsSubmitted(false), 4000); };
    return (
        <div className="pt-32 pb-24 bg-slate-50 min-h-screen">
            <div className="container mx-auto px-6">
                <h1 className="text-5xl font-extrabold text-center mb-6 text-slate-800">Get In Touch</h1>
                <p className="text-xl text-slate-600 text-center mb-16 max-w-3xl mx-auto">Have questions or ready to book your next adventure? We're here to help!</p>
                
                <div className="max-w-6xl mx-auto bg-white p-8 rounded-2xl shadow-2xl grid grid-cols-1 md:grid-cols-2 gap-16">
                    <div>
                        <h2 className="text-3xl font-bold mb-2 text-slate-800">Contact Information</h2>
                        <p className="text-slate-600 mb-8">Fill out the form, or use our contact details below.</p>
                        <div className="space-y-6">
                            <div className="flex items-start"><div className="bg-teal-100 p-3 rounded-full mr-4"><MapPin size={20} className="text-teal-600"/></div><div><h4 className="font-semibold text-lg">Our Office</h4><p className="text-slate-600">123 Voyage Avenue, Wanderlust City</p></div></div>
                            <div className="flex items-start"><div className="bg-teal-100 p-3 rounded-full mr-4"><Mail size={20} className="text-teal-600"/></div><div><h4 className="font-semibold text-lg">Email Us</h4><p className="text-slate-600">hello@voyage.com</p></div></div>
                            <div className="flex items-start"><div className="bg-teal-100 p-3 rounded-full mr-4"><Phone size={20} className="text-teal-600"/></div><div><h4 className="font-semibold text-lg">Call Us</h4><p className="text-slate-600">+1 (234) 567-8901</p></div></div>
                             <div className="flex items-start"><div className="bg-teal-100 p-3 rounded-full mr-4"><Clock size={20} className="text-teal-600"/></div><div><h4 className="font-semibold text-lg">Business Hours</h4><p className="text-slate-600">Mon - Fri: 9am - 6pm</p></div></div>
                        </div>
                    </div>
                    <div>
                        <div className="rounded-lg mb-6 h-48 flex items-center justify-center overflow-hidden">
                             <iframe 
                                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d238132.28829193304!2d72.68413651337423!3d21.15912045558433!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3be04e59411d1563%3A0xfe455829093e10f!2sSurat%2C%20Gujarat%2C%20India!5e0!3m2!1sen!2sus!4v1693131438911!5m2!1sen!2sus" 
                                width="100%" 
                                height="100%" 
                                style={{ border:0 }} 
                                allowFullScreen="" 
                                loading="lazy" 
                                referrerPolicy="no-referrer-when-downgrade">
                            </iframe>
                        </div>
                         <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <InputField name="name" placeholder="Your Name" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                                <InputField name="email" type="email" placeholder="Your Email" required value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
                            </div>
                            <InputField name="subject" placeholder="Subject" required />
                            <div><textarea name="message" rows="5" className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 transition" required value={formData.message} onChange={e => setFormData({...formData, message: e.target.value})} placeholder="Your Message"></textarea></div>
                            <Button type="submit" className="w-full bg-teal-600 text-white hover:bg-teal-700 shadow-teal-500/30">Send Message</Button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};
const LoginPage = ({ handleLogin, setActivePage }) => { const [username, setUsername] = useState(''); const [password, setPassword] = useState(''); const [error, setError] = useState(''); const [isLoading, setIsLoading] = useState(false); const handleSubmit = async (e) => { e.preventDefault(); setIsLoading(true); setError(''); try { const { data } = await apiClient.post('/auth/login', { username, password }); localStorage.setItem('authToken', data.token); handleLogin(); setActivePage('Admin'); } catch (err) { setError('Invalid username or password'); } finally { setIsLoading(false); } }; return (<div className="bg-slate-100 min-h-screen flex items-center justify-center"><motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md p-4"><div className="text-center mb-8"><h1 className="text-3xl font-bold text-teal-600">Voyage Admin</h1></div><form onSubmit={handleSubmit} className="bg-white shadow-2xl rounded-2xl px-8 pt-10 pb-8"><h2 className="text-2xl font-bold text-center text-slate-800 mb-8">Sign in to your account</h2>{error && <p className="bg-red-100 text-red-700 text-center p-3 rounded-lg mb-4">{error}</p>}<div className="mb-6"><label className="block text-slate-700 text-sm font-bold mb-2" htmlFor="username">Username</label><input id="username" type="text" value={username} onChange={(e) => setUsername(e.target.value)} className="shadow-sm appearance-none border rounded-lg w-full py-3 px-4 text-slate-700 leading-tight focus:outline-none focus:ring-2 focus:ring-teal-500" placeholder="admin" /></div><div className="mb-8"><label className="block text-slate-700 text-sm font-bold mb-2" htmlFor="password">Password</label><input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="shadow-sm appearance-none border rounded-lg w-full py-3 px-4 text-slate-700 mb-3 leading-tight focus:outline-none focus:ring-2 focus:ring-teal-500" placeholder="password" /></div><div className="flex items-center justify-center"><Button type="submit" className="w-full text-lg bg-teal-600 text-white hover:bg-teal-700 shadow-teal-500/30" disabled={isLoading}>{isLoading ? 'Signing In...' : 'Sign In'}</Button></div></form></motion.div></div>); };
const PackageDetailsPage = ({ pkg, setActivePage, handleAddRequest }) => {
    const [isSubmitted, setIsSubmitted] = useState(false);
    const handleSubmit = (e) => { e.preventDefault(); const formData = new FormData(e.target); const bookingData = { clientName: formData.get('name'), clientEmail: formData.get('email'), clientPhone: formData.get('phone'), packageName: pkg.title, date: formData.get('date'), guests: formData.get('guests'), requests: formData.get('requests') }; handleAddRequest(bookingData); setIsSubmitted(true); e.target.reset(); setTimeout(() => setIsSubmitted(false), 4000); };
    return (<div className="bg-white pt-32 pb-20"><div className="container mx-auto px-6"><button onClick={() => setActivePage('Packages')} className="flex items-center text-teal-600 font-semibold mb-8 hover:underline"><ArrowRight className="mr-2 transform rotate-180" size={18}/> Back to Packages</button><div className="grid lg:grid-cols-5 gap-12"><div className="lg:col-span-3"><motion.img initial={{ opacity: 0 }} animate={{ opacity: 1 }} src={pkg.image && pkg.image.startsWith('http') ? pkg.image : `http://localhost:5001/${pkg.image}`} alt={pkg.title} className="w-full h-auto object-cover rounded-2xl shadow-2xl mb-8" onError={(e) => { e.target.onerror = null; e.target.src='https://placehold.co/800x600/cccccc/ffffff?text=Image+Unavailable'; }} /><h1 className="text-4xl font-bold mb-4 text-slate-800">{pkg.title}</h1><p className="text-lg text-slate-600 mb-6">{pkg.description}</p><h3 className="text-2xl font-bold mb-4 text-slate-800">Highlights</h3><ul className="list-disc list-inside space-y-2 text-slate-700">{pkg.highlights.map((h, i) => <li key={i}>{h}</li>)}</ul></div><div className="lg:col-span-2"><div className="bg-slate-50 p-8 rounded-xl shadow-lg sticky top-28"><h2 className="text-3xl font-bold mb-6 text-slate-800">Book Your Trip</h2><form onSubmit={handleSubmit}><div className="grid grid-cols-2 gap-4 mb-4"><InputField name="name" label="Full Name" placeholder="John Doe" required/><InputField name="email" label="Email Address" type="email" placeholder="you@example.com" required/></div><div className="mb-4"><InputField name="phone" label="Phone Number" type="tel" placeholder="123-456-7890" required/></div><div className="grid grid-cols-2 gap-4 mb-4"><InputField name="date" label="Date" type="date" required/><InputField name="guests" label="Guests" type="number" defaultValue="2" min="1" required/></div><div className="mb-6"><label className="block text-sm font-medium text-slate-700 mb-1">Special Requests</label><textarea name="requests" rows="3" className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"></textarea></div><Button type="submit" className="w-full text-lg flex items-center justify-center bg-teal-600 text-white hover:bg-teal-700 shadow-teal-500/30"><CheckCircle className="mr-2"/>Request to Book</Button>{isSubmitted && <p className="text-green-600 mt-4 text-center">Request submitted successfully!</p>}</form></div></div></div></div></div>);
};

// --- ADMIN PANEL COMPONENTS ---
const AdminPackageCard = ({ pkg, onEdit, onDelete }) => (<motion.div layout className="bg-white rounded-lg shadow-md flex flex-col md:flex-row items-center overflow-hidden"><img src={pkg.image.startsWith('http') ? pkg.image : `http://localhost:5001/${pkg.image}`} alt={pkg.title} className="w-full md:w-48 h-48 md:h-full object-cover"/><div className="p-4 flex-grow w-full"><h3 className="font-bold text-lg text-slate-800">{pkg.title}</h3><p className="text-sm text-slate-500 flex items-center mb-2"><MapPin size={14} className="mr-1"/>{pkg.location}</p><div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-700"><span>${pkg.price}</span><span>{pkg.duration}</span><span className="flex items-center"><Star size={14} className="mr-1 text-yellow-500"/>{pkg.rating}</span></div></div><div className="p-4 flex-shrink-0 flex md:flex-col items-center justify-around md:justify-center gap-2 w-full md:w-auto border-t md:border-t-0 md:border-l"><button onClick={() => onEdit(pkg)} className="flex items-center justify-center w-full md:w-auto px-3 py-2 text-sm font-medium text-blue-600 hover:bg-blue-100 rounded-md transition-colors"><Edit size={16} className="mr-1"/> Edit</button><button onClick={() => onDelete(pkg._id)} className="flex items-center justify-center w-full md:w-auto px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-100 rounded-md transition-colors"><Trash2 size={16} className="mr-1"/> Delete</button></div></motion.div>);
const AdminPackages = ({ packages, setPackages }) => {
    const [isModalOpen, setIsModalOpen] = useState(false); const [packageToEdit, setPackageToEdit] = useState(null); const [searchTerm, setSearchTerm] = useState('');
    const handleOpenModalForNew = () => { setIsModalOpen(true); setPackageToEdit(null); };
    const handleOpenModalForEdit = (pkg) => { setIsModalOpen(true); setPackageToEdit(pkg); };
    const handleCloseModal = () => setIsModalOpen(false);
    
    const handleSavePackage = async (formData) => {
        const data = new FormData();
        for (const key in formData) {
            if (key === 'highlights') {
                // Highlights are an array, append each one
                formData[key].forEach(h => data.append('highlights', h));
            } else if (formData[key] !== null) {
                data.append(key, formData[key]);
            }
        }

        try {
            if (formData._id) {
                const { data: updated } = await apiClient.post(`/packages/update/${formData._id}`, data, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                setPackages(prev => prev.map(p => p._id === updated._id ? updated : p));
            } else {
                const { data: added } = await apiClient.post('/packages/add', data, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                setPackages(prev => [...prev, added]);
            }
        } catch (error) {
            console.error("Failed to save package:", error);
        }
        handleCloseModal();
    };

    const handleDeletePackage = async (id) => { if (window.confirm('Are you sure?')) { await apiClient.delete(`/packages/${id}`); setPackages(prev => prev.filter(p => p._id !== id)); } };
    const filteredPackages = packages.filter(p => p.title.toLowerCase().includes(searchTerm.toLowerCase()));
    return (<div><div className="flex flex-col md:flex-row justify-between items-center mb-6"><div className="relative w-full md:w-1/3"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} /><input type="text" placeholder="Search packages by title..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500" /></div><Button onClick={handleOpenModalForNew} className="mt-4 md:mt-0 w-full md:w-auto bg-teal-600 text-white hover:bg-teal-700 shadow-teal-500/30"><Plus size={20} className="mr-2" />Add New Package</Button></div><div className="grid grid-cols-1 xl:grid-cols-2 gap-6">{filteredPackages.map(pkg => <AdminPackageCard key={pkg._id} pkg={pkg} onEdit={handleOpenModalForEdit} onDelete={handleDeletePackage} />)}</div><PackageFormModal isOpen={isModalOpen} onClose={handleCloseModal} onSave={handleSavePackage} packageToEdit={packageToEdit} /></div>);
};
const AdminRequests = ({ clientRequests, setClientRequests }) => {
    const handleRequest = async (id, newStatus) => { const { data: updated } = await apiClient.post(`/requests/update/${id}`, { status: newStatus }); setClientRequests(prev => prev.map(req => req._id === updated._id ? updated : req)); };
    return (<div className="bg-white rounded-lg shadow-md overflow-hidden"><div className="overflow-x-auto"><table className="w-full"><thead className="bg-slate-50"><tr><th className="p-4 text-left text-sm font-semibold text-slate-600 uppercase tracking-wider">Client Info</th><th className="p-4 text-left text-sm font-semibold text-slate-600 uppercase tracking-wider">Package Name</th><th className="p-4 text-left text-sm font-semibold text-slate-600 uppercase tracking-wider">Status</th><th className="p-4 text-left text-sm font-semibold text-slate-600 uppercase tracking-wider">Actions</th></tr></thead><tbody className="divide-y divide-slate-200">{clientRequests.map((req, index) => (<tr key={req._id} className={index % 2 === 0 ? 'bg-white' : 'bg-slate-50 hover:bg-slate-100'}><td className="p-4 whitespace-nowrap"><div className="font-medium text-slate-900">{req.clientName}</div><div className="text-sm text-slate-500">{req.clientEmail}</div></td><td className="p-4 whitespace-nowrap text-slate-600">{req.packageName}</td><td className="p-4 whitespace-nowrap"><span className={cn("px-3 py-1 text-xs font-semibold rounded-full", req.status === 'Approved' ? 'bg-green-100 text-green-800' : req.status === 'Rejected' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800')}>{req.status}</span></td><td className="p-4 whitespace-nowrap"><div className="flex space-x-2">{req.status === 'Pending' && (<><button onClick={() => handleRequest(req._id, 'Approved')} className="p-2 text-green-600 hover:bg-green-100 rounded-full" title="Approve"><CheckCircle size={18} /></button><button onClick={() => handleRequest(req._id, 'Rejected')} className="p-2 text-red-600 hover:bg-red-100 rounded-full" title="Reject"><XCircle size={18} /></button></>)}</div></td></tr>))}</tbody></table></div></div>);
};
const AdminDashboard = ({ packages, clientRequests, setAdminView }) => {
    const pendingRequests = clientRequests.filter(r => r.status === 'Pending').length;
    const approvedRequests = clientRequests.filter(r => r.status === 'Approved').length;
    const estimatedRevenue = clientRequests.filter(r => r.status === 'Approved').reduce((acc, req) => { const pkg = packages.find(p => p.title === req.packageName); return acc + (pkg ? pkg.price : 0); }, 0);
    return (<div><div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-md flex items-center"><div className="p-3 bg-blue-100 rounded-full mr-4"><Package size={32} className="text-blue-600"/></div><div><p className="text-sm text-slate-500">Total Packages</p><p className="text-2xl lg:text-3xl font-bold text-slate-800">{packages.length}</p></div></div>
        <div className="bg-white p-6 rounded-lg shadow-md flex items-center"><div className="p-3 bg-yellow-100 rounded-full mr-4"><UserCheck size={32} className="text-yellow-600"/></div><div><p className="text-sm text-slate-500">Pending Requests</p><p className="text-2xl lg:text-3xl font-bold text-slate-800">{pendingRequests}</p></div></div>
        <div className="bg-white p-6 rounded-lg shadow-md flex items-center"><div className="p-3 bg-green-100 rounded-full mr-4"><CheckCircle size={32} className="text-green-600"/></div><div><p className="text-sm text-slate-500">Approved Requests</p><p className="text-2xl lg:text-3xl font-bold text-slate-800">{approvedRequests}</p></div></div>
        <div className="bg-white p-6 rounded-lg shadow-md flex items-center"><div className="p-3 bg-indigo-100 rounded-full mr-4"><DollarSign size={32} className="text-indigo-600"/></div><div><p className="text-sm text-slate-500">Est. Revenue</p><p className="text-2xl xl:text-3xl font-bold text-slate-800">${estimatedRevenue.toLocaleString()}</p></div></div>
    </div><div className="grid grid-cols-1 lg:grid-cols-3 gap-8"><div className="lg:col-span-2 bg-white p-6 rounded-lg shadow-md"><h3 className="font-bold text-xl mb-4 text-slate-700">Recent Activity</h3><div className="space-y-4">{clientRequests.slice(0, 5).map(req => (<div key={req._id} className="flex items-center justify-between text-sm p-2 rounded-md hover:bg-slate-50"><div><span className="font-semibold">{req.clientName}</span> requested <span className="text-slate-600">{req.packageName}</span></div><span className={cn("px-3 py-1 text-xs font-semibold rounded-full", req.status === 'Approved' ? 'bg-green-100 text-green-800' : req.status === 'Rejected' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800')}>{req.status}</span></div>))}</div></div><div className="bg-white p-6 rounded-lg shadow-md"><h3 className="font-bold text-xl mb-4 text-slate-700">Quick Actions</h3><div className="space-y-3"><button onClick={() => setAdminView('Packages')} className="w-full flex items-center px-4 py-2 font-semibold text-teal-700 bg-teal-50 rounded-lg hover:bg-teal-100 transition-colors"><Plus size={18} className="mr-2"/> Add New Package</button><button onClick={() => setAdminView('Requests')} className="w-full flex items-center px-4 py-2 font-semibold text-yellow-700 bg-yellow-50 rounded-lg hover:bg-yellow-100 transition-colors"><UserCheck size={18} className="mr-2"/> Manage Requests</button></div></div></div></div>);
};
const AdminPage = ({ packages, setPackages, clientRequests, setClientRequests, handleLogout }) => {
    const [adminView, setAdminView] = useState('Dashboard');
    const navItems = [{ name: 'Dashboard', icon: LayoutDashboard }, { name: 'Packages', icon: Package }, { name: 'Requests', icon: UserCheck }];
    const renderView = () => { switch (adminView) { case 'Packages': return <AdminPackages packages={packages} setPackages={setPackages} />; case 'Requests': return <AdminRequests clientRequests={clientRequests} setClientRequests={setClientRequests} />; case 'Dashboard': default: return <AdminDashboard packages={packages} clientRequests={clientRequests} setAdminView={setAdminView} />; } };
    return (<div className="bg-slate-50 min-h-screen"><div className="flex"><aside className="w-64 bg-white shadow-lg h-screen sticky top-0 flex flex-col border-r border-slate-200"><div className="p-6 border-b border-slate-200"><h1 className="text-2xl font-bold text-teal-600">Voyage Admin</h1></div><nav className="flex-grow pt-6">{navItems.map(item => (<button key={item.name} onClick={() => setAdminView(item.name)} className={cn("w-full flex items-center px-6 py-3 text-left transition-colors", adminView === item.name ? "bg-teal-50 text-teal-600 border-r-4 border-teal-500 font-semibold" : "text-slate-600 hover:bg-slate-100")}><item.icon size={20} className="mr-3"/><span>{item.name}</span></button>))}</nav><div className="p-6 border-t border-slate-200"><button onClick={handleLogout} className="w-full flex items-center justify-center px-4 py-2 font-semibold text-red-500 bg-red-100 rounded-lg hover:bg-red-200 transition-colors"><LogOut size={20} className="mr-2" />Logout</button></div></aside><main className="flex-1 p-10"><header className="mb-8"><h1 className="text-3xl font-bold text-slate-800">{adminView}</h1></header>{renderView()}</main></div></div>);
};
const PackageFormModal = ({ isOpen, onClose, onSave, packageToEdit }) => {
    const [formData, setFormData] = useState({});
    const [imagePreview, setImagePreview] = useState(null);
    const fileInputRef = useRef(null);

    useEffect(() => { 
        if (packageToEdit) { 
            setFormData(packageToEdit);
            setImagePreview(packageToEdit.image.startsWith('http') ? packageToEdit.image : `http://localhost:5001/${packageToEdit.image}`);
        } else { 
            setFormData({ title: '', location: '', price: '', duration: '', rating: '', imageFile: null, type: 'Adventure', description: '', highlights: [] });
            setImagePreview(null);
        } 
    }, [packageToEdit, isOpen]);

    const handleChange = (e) => { 
        const { name, value } = e.target; 
        setFormData(prev => ({ ...prev, [name]: value })); 
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFormData(prev => ({ ...prev, imageFile: file }));
            setImagePreview(URL.createObjectURL(file));
        }
    };

    const handleHighlightsChange = (e) => { setFormData(prev => ({ ...prev, highlights: e.target.value.split(',').map(h => h.trim()) }))};
    const handleSubmit = (e) => { e.preventDefault(); onSave(formData); };
    if (!isOpen) return null;
    const isEditing = !!packageToEdit;
    return (<AnimatePresence>{isOpen && (<motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"><motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} transition={{ duration: 0.3 }} className="bg-white rounded-lg shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"><div className="p-6"><div className="flex justify-between items-center mb-6"><h2 className="text-2xl font-bold text-gray-800">{isEditing ? 'Edit Package' : 'Add New Package'}</h2><button onClick={onClose} className="text-gray-500 hover:text-gray-800"><X size={24} /></button></div><form onSubmit={handleSubmit}><div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <InputField name="title" value={formData.title || ''} onChange={handleChange} label="Package Title" required />
        <InputField name="location" value={formData.location || ''} onChange={handleChange} label="Location" required />
        <InputField name="price" type="number" value={formData.price || ''} onChange={handleChange} label="Price ($)" required />
        <InputField name="duration" value={formData.duration || ''} onChange={handleChange} label="Duration" required />
        <InputField name="rating" type="number" step="0.1" min="0" max="5" value={formData.rating || ''} onChange={handleChange} label="Rating (0-5)" required />
        
        <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Package Image</label>
            <div className="mt-1 flex items-center gap-4">
                <div className="w-24 h-24 rounded-lg bg-slate-100 overflow-hidden">
                    {imagePreview && <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />}
                </div>
                <button type="button" onClick={() => fileInputRef.current.click()} className="px-4 py-2 text-sm font-semibold text-teal-700 bg-teal-100 rounded-lg hover:bg-teal-200">
                    <Upload size={16} className="inline mr-2"/> Upload Image
                </button>
                <input ref={fileInputRef} type="file" name="image" onChange={handleFileChange} className="hidden" accept="image/*" />
            </div>
        </div>
        
        <div className="md:col-span-2"><label className="block text-sm font-medium text-gray-700 mb-1">Description</label><textarea name="description" value={formData.description || ''} onChange={handleChange} rows="3" className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500" required></textarea></div>
        <div className="md:col-span-2"><label className="block text-sm font-medium text-gray-700 mb-1">Highlights (comma-separated)</label><input name="highlights" type="text" value={(formData.highlights || []).join(', ')} onChange={handleHighlightsChange} className="w-full p-3 border rounded-lg" required/></div>
        <div><label className="block text-sm font-medium text-gray-700 mb-1">Travel Type</label><select name="type" value={formData.type || 'Adventure'} onChange={handleChange} className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"><option>Adventure</option><option>Relaxation</option><option>Cultural</option></select></div>
    </div><div className="mt-8 flex justify-end space-x-4"><button type="button" onClick={onClose} className="px-6 py-2 font-semibold text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300">Cancel</button><button type="submit" className="px-6 py-2 font-semibold text-white bg-teal-500 rounded-lg hover:bg-teal-600">{isEditing ? 'Save Changes' : 'Add Package'}</button></div></form></div></motion.div></motion.div>)}</AnimatePresence>);
};
const InputField = ({ label, ...props }) => (<div>{label && <label className="block text-sm font-medium text-slate-700 mb-1">{label}</label>}<input {...props} className="w-full mt-1 px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 transition" /></div>);

// --- MAIN APP COMPONENT ---
export default function App() {
  const [activePage, setActivePage] = useState('Home');
  const [packages, setPackages] = useState([]);
  const [clientRequests, setClientRequests] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedPackage, setSelectedPackage] = useState(null);

  // Fetch all initial data
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        const [pkgsRes, testsRes] = await Promise.all([
          apiClient.get('/packages'),
          apiClient.get('/testimonials')
        ]);
        setPackages(pkgsRes.data);
        setTestimonials(testsRes.data);

        if (isAuthenticated) {
            const reqsRes = await apiClient.get('/requests');
            setClientRequests(reqsRes.data);
        }
      } catch (error) {
        console.error("Failed to load data", error);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, [isAuthenticated]);

  const handleLogin = () => {
      setIsAuthenticated(true);
  };
  const handleLogout = () => { localStorage.removeItem('authToken'); setIsAuthenticated(false); setActivePage('Home'); };

  const handleAddTestimonial = async (testimonialData) => {
      const { data: newTestimonial } = await apiClient.post('/testimonials/add', testimonialData);
      setTestimonials(prev => [...prev, newTestimonial]);
  };
  
  const handleAddRequest = async (requestData) => {
      const { data: newRequest } = await apiClient.post('/requests/add', requestData);
      setClientRequests(prev => [newRequest, ...prev]);
  };

  const handleViewDetails = (pkg) => {
      setSelectedPackage(pkg);
      setActivePage('PackageDetails');
  };

  const renderPage = () => {
    if (isLoading) {
        return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-32 w-32 border-t-2 border-b-2 border-teal-500"></div></div>
    }
    if (activePage === 'Login') { return <LoginPage handleLogin={handleLogin} setActivePage={setActivePage} />; }
    if (activePage === 'Admin' && !isAuthenticated) { return <LoginPage handleLogin={handleLogin} setActivePage={setActivePage} />; }
    switch (activePage) {
      case 'Packages': return <PackagesPage packages={packages} onViewDetails={handleViewDetails} />;
      case 'About': return <AboutPage />;
      case 'Contact': return <ContactPage />;
      case 'Admin': return <AdminPage packages={packages} setPackages={setPackages} clientRequests={clientRequests} setClientRequests={setClientRequests} handleLogout={handleLogout} />;
      case 'PackageDetails': return <PackageDetailsPage pkg={selectedPackage} setActivePage={setActivePage} handleAddRequest={handleAddRequest} />;
      case 'Home': default: return <HomePage setActivePage={setActivePage} packages={packages} testimonials={testimonials} handleAddTestimonial={handleAddTestimonial} onViewDetails={handleViewDetails} />;
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap');
        body {
          font-family: 'Manrope', sans-serif;
        }
        .text-shadow {
          text-shadow: 0 2px 4px rgba(0,0,0,0.4);
        }
        .text-shadow-lg {
          text-shadow: 0 4px 10px rgba(0,0,0,0.5);
        }
        .animate-zoom {
          background-image: url('https://placehold.co/1920x1080/0d9488/ffffff?text=Explore');
          animation: zoom 20s infinite;
        }
        @keyframes zoom {
          0% { transform: scale(1); }
          50% { transform: scale(1.1); }
          100% { transform: scale(1); }
        }
      `}</style>
      <Layout activePage={activePage} setActivePage={setActivePage} isAuthenticated={isAuthenticated} handleLogout={handleLogout}>
        <AnimatePresence mode="wait">
          <motion.div key={activePage} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
            {renderPage()}
          </motion.div>
        </AnimatePresence>
      </Layout>
    </>
  );
}
