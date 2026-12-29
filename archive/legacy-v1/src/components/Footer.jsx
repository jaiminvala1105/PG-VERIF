import React, { useState } from 'react';
import { Facebook, Twitter, Instagram, Linkedin, Send, Building, ShieldCheck, Mail, Phone, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import pgveriflogo from "../assets/pg-verif.png";
import { addDoc, collection } from "firebase/firestore";
import { __DB } from "../backend/firebaseConfig";
import toast from "react-hot-toast";
import { motion } from 'framer-motion';

const Footer = () => {
  const [feedbackData, setFeedbackData] = useState({
    email: '',
    message: ''
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFeedbackData({ ...feedbackData, [e.target.name]: e.target.value });
  };

  const handleFeedback = async (e) => {
    e.preventDefault();
    if (!feedbackData.email || !feedbackData.message) {
      toast.error("Please fill in all fields.");
      return;
    }

    setLoading(true);
    try {
      await addDoc(collection(__DB, "feedbacks"), {
        ...feedbackData,
        createdAt: new Date().toISOString()
      });
      toast.success("Feedback sent successfully!");
      setFeedbackData({ email: '', message: '' });
    } catch (error) {
      console.error("Error sending feedback: ", error);
      toast.error("Failed to send feedback.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <footer className="bg-slate-50 text-neutral-600 relative pt-16 pb-8 border-t border-neutral-200/60 overflow-hidden">
      
      {/* Background Decor Elements matching theme (50% opacity reduction) */}
      <div className="absolute top-0 inset-x-0 h-0.5 bg-gradient-to-r from-transparent via-neutral-200 to-transparent"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          
          {/* Column 1: Brand */}
          <div className="space-y-6 text-left">
            <Link to="/" className="flex items-center space-x-2 shrink-0">
              <img 
                src={pgveriflogo} 
                alt="PG Verify Logo" 
                className="h-10 sm:h-12 w-auto object-contain"
              />
            </Link>
            
            <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed max-w-xs">
              India's smart paying guest marketplace. Finding premium stays verified on-site by admin compliance auditors, with 0% brokerage.
            </p>

            {/* Contact Information */}
            <div className="space-y-3 pt-1 text-xs sm:text-sm text-neutral-500 font-medium">
              <a href="mailto:jaiminvala1111@gmail.com" className="flex items-center gap-2.5 hover:text-indigo-600 transition-colors w-fit">
                <Mail size={14} className="text-indigo-500 shrink-0" />
                <span>jaiminvala1111@gmail.com</span>
              </a>
              <a href="tel:+919099361105" className="flex items-center gap-2.5 hover:text-indigo-600 transition-colors w-fit">
                <Phone size={14} className="text-indigo-500 shrink-0" />
                <span>+91- 9099361105</span>
              </a>
              <div className="flex items-start gap-2.5 text-neutral-500">
                <MapPin size={14} className="text-indigo-500 shrink-0 mt-0.5" />
                <span>Ahmedabad-Gujarat</span>
              </div>
            </div>
            
            <div className="flex space-x-3.5">
              {[Facebook, Twitter, Instagram, Linkedin].map((Icon, index) => {
                const iconLabels = {
                  Facebook: 'Facebook',
                  Twitter: 'Twitter',
                  Instagram: 'Instagram',
                  Linkedin: 'LinkedIn'
                };
                return (
                  <a
                    key={index}
                    href="#"
                    aria-label={iconLabels[Icon.name] || 'Social media link'}
                    className="bg-white p-2.5 rounded-xl border border-neutral-200 hover:border-indigo-500 hover:text-indigo-600 transition-all shadow-sm flex items-center justify-center"
                  >
                    <Icon size={16} aria-hidden="true" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="text-left">
            <h3 className="text-neutral-800 font-bold text-sm tracking-wider uppercase mb-6 flex items-center">
              Quick Links
            </h3>
            <ul className="space-y-3.5 text-xs sm:text-sm font-medium">
              {[
                { name: 'Home Stays', path: '/' },
                { name: 'Browse verified PGs', path: '/pg' },
                { name: 'Find compatible roommate', path: '/find-roommates' },
                { name: 'Compare accommodations', path: '/compare-pgs' }
              ].map((link) => (
                <li key={link.name}>
                  <Link 
                    to={link.path} 
                    className="text-neutral-500 hover:text-indigo-600 transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: For Owners */}
          <div className="text-left">
            <h3 className="text-neutral-800 font-bold text-sm tracking-wider uppercase mb-6 flex items-center">
              For Landlords
            </h3>
            <ul className="space-y-3.5 text-xs sm:text-sm font-medium">
              {[
                { name: 'List your property', path: '/list-your-pg' },
                { name: 'Admin dashboard login', path: '/admin' },
                { name: 'Resolution help center', path: '/help-center' }
              ].map((link) => (
                <li key={link.name}>
                  <Link 
                    to={link.path} 
                    className="text-neutral-500 hover:text-indigo-600 transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Feedback Form */}
          <div className="text-left">
            <h3 className="text-neutral-800 font-bold text-sm tracking-wider uppercase mb-6 flex items-center">
              Share Feedback
            </h3>
            
            <form onSubmit={handleFeedback} className="space-y-3 max-w-xs">
              <div>
                <input 
                  type="email" 
                  name="email"
                  required
                  value={feedbackData.email}
                  onChange={handleChange}
                  placeholder="Enter email address" 
                  className="w-full bg-white border border-neutral-200 rounded-xl px-4 py-2.5 text-xs text-neutral-800 placeholder-neutral-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all outline-none"
                />
              </div>
              
              <div>
                <textarea 
                  name="message"
                  required
                  value={feedbackData.message}
                  onChange={handleChange}
                  placeholder="Share feedback or inquiries..." 
                  rows="3"
                  className="w-full bg-white border border-neutral-200 rounded-xl px-4 py-2.5 text-xs text-neutral-800 placeholder-neutral-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all outline-none resize-none"
                ></textarea>
              </div>
              
              <button 
                type="submit" 
                disabled={loading}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 px-4 rounded-xl transition-all flex items-center justify-center space-x-2 shadow-sm disabled:opacity-70 disabled:cursor-not-allowed"
              >
                <span className="text-xs">{loading ? 'Sending...' : 'Send Feedback'}</span>
                {!loading && <Send size={12} />}
              </button>
            </form>
          </div>
        </div>

        {/* copyright */}
        <div className="border-t border-neutral-200/60 pt-8 mt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-neutral-400 font-medium gap-4">
          <p>© 2026 PG-VERIF Platform. All rights reserved.</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-indigo-600 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-indigo-600 transition-colors">Terms of Service</a>
          </div>
        </div>

      </div>
    </footer>
  );
};

export default Footer;
