import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import AdminSidebar from '../components/AdminSidebar';
import Navbar from '../../components/Navbar';
import { Menu, X } from 'lucide-react';

const AdminLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen bg-slate-50 text-neutral-800 overflow-hidden relative">
      <Navbar /> {/* Add Universal Navbar */}
      
      {/* Floating Mobile/Tablet Toggle Trigger Button */}
      <div className="md:hidden fixed bottom-6 right-6 z-40">
        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white p-3.5 rounded-full shadow-xl flex items-center justify-center transition-all active:scale-95 border border-indigo-500/20"
          aria-label="Toggle Sidebar"
        >
          {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      <div className="flex flex-1 w-full pt-20 relative">
        {/* Semi-transparent blur backdrop overlay on mobile */}
        {isSidebarOpen && (
          <div 
            onClick={() => setIsSidebarOpen(false)}
            className="md:hidden fixed inset-0 bg-neutral-900/50 backdrop-blur-sm z-40 transition-opacity"
          />
        )}
        
        {/* Sidebar wrapper with translation transition */}
        <div className={`
          fixed md:relative inset-y-0 left-0 z-50 md:z-auto
          transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0
          transition-transform duration-300 ease-in-out h-full shrink-0
        `}>
          <AdminSidebar onCloseMobile={() => setIsSidebarOpen(false)} />
        </div>

        {/* Dashboard Main Viewport */}
        <main className="flex-1 overflow-auto p-4 sm:p-6 relative w-full">
          <div className="max-w-7xl mx-auto w-full">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
