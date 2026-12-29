import React, { useEffect, useState } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { __DB } from '../../backend/firebaseConfig';
import { Users, Home, ClipboardList, ArrowLeft, TrendingUp, Sparkles, MessageSquare, ChevronRight, Activity, Clock, ShieldAlert } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const DashboardOverview = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalUsers: 0,
    activePGs: 0,
    pendingPGs: 0,
    totalComplaints: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        // Fetch Users
        const usersSnapshot = await getDocs(collection(__DB, 'users'));
        const totalUsers = usersSnapshot.size;

        // Fetch PGs
        const pgsSnapshot = await getDocs(collection(__DB, 'pgs'));
        const activePGs = pgsSnapshot.docs.filter(doc => doc.data().status === 'verified').length;
        const pendingPGs = pgsSnapshot.docs.filter(doc => doc.data().status === 'pending').length;

        // Fetch Complaints
        const complaintsSnapshot = await getDocs(collection(__DB, 'complaints'));
        const totalComplaints = complaintsSnapshot.size;

        setStats({
          totalUsers,
          activePGs,
          pendingPGs,
          totalComplaints,
        });
      } catch (error) {
        console.error("Error fetching dashboard stats:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <div className="animate-spin w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full" />
        <span className="text-xs text-neutral-400 font-semibold animate-pulse">Loading platform statistics...</span>
      </div>
    );
  }

  const recentActivities = [
    {
      id: 1,
      type: "pg",
      icon: <Home size={14} className="text-emerald-600" />,
      bg: "bg-emerald-50",
      title: 'New PG "Comfort Living" added',
      subtitle: "By Admin",
      time: "2h ago"
    },
    {
      id: 2,
      type: "user",
      icon: <Users size={14} className="text-indigo-600" />,
      bg: "bg-indigo-50",
      title: "User John Doe registered",
      subtitle: "New student user registration",
      time: "5h ago"
    },
    {
      id: 3,
      type: "update",
      icon: <Activity size={14} className="text-amber-600" />,
      bg: "bg-amber-50",
      title: 'PG "Sunshine Residency" updated',
      subtitle: "Listing accommodation details modified",
      time: "1d ago"
    },
    {
      id: 4,
      type: "info",
      icon: <Clock size={14} className="text-neutral-500" />,
      bg: "bg-neutral-100",
      title: "No new pending requests",
      subtitle: "Great! You're all caught up.",
      time: "2d ago"
    }
  ];

  return (
    <div className="space-y-6 text-left pb-12">
      
      {/* 1. Dashboard Header area */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-200/60 pb-5">
        <div className="flex items-center gap-3.5">
          <Link 
            to="/" 
            className="bg-white p-2.5 rounded-xl text-neutral-400 hover:text-indigo-600 hover:bg-indigo-50 transition-all shadow-sm border border-neutral-200" 
            title="Back to Home"
          >
            <ArrowLeft size={18} />
          </Link>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-neutral-900 tracking-tight">
              Dashboard Overview
            </h1>
            <p className="text-xs sm:text-sm text-neutral-400 font-medium mt-0.5">
              Welcome back! Here's a real-time summary of the platform.
            </p>
          </div>
        </div>

        {/* Search & Actions shortcut */}
        <div className="flex items-center gap-3">
          <button 
            onClick={() => navigate('/admin/pgs')}
            className="bg-white hover:bg-neutral-50 border border-neutral-200 text-neutral-700 text-xs font-bold px-4 py-2.5 rounded-xl shadow-sm transition-colors flex items-center gap-2"
          >
            <Home size={14} />
            Manage properties
          </button>
        </div>
      </div>

      {/* 2. KPI Cards Grid (Vercel Style) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Total Users */}
        <div className="bg-white border border-neutral-200/60 p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow relative overflow-hidden flex items-center justify-between">
          <div className="space-y-3.5 z-10">
            <div className="flex items-center gap-2">
              <div className="p-2.5 bg-indigo-50 rounded-xl text-indigo-600">
                <Users size={18} />
              </div>
              <h3 className="text-neutral-400 text-xs font-semibold uppercase tracking-wider">Total Users</h3>
            </div>
            
            <div>
              <p className="text-3xl font-black text-neutral-900 leading-none">{stats.totalUsers}</p>
              <span className="text-[10px] text-neutral-400 font-bold block mt-2">All registered accounts</span>
            </div>
          </div>

          <div className="flex flex-col items-end gap-1.5 z-10 self-end">
            <span className="text-[10px] bg-emerald-50 text-emerald-600 font-extrabold px-2 py-0.5 rounded-full flex items-center gap-0.5">
              <TrendingUp size={10} />
              +12%
            </span>
            <span className="text-[9px] text-neutral-400 font-medium">vs last month</span>
          </div>
        </div>

        {/* Active PGs */}
        <div className="bg-white border border-neutral-200/60 p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow relative overflow-hidden flex items-center justify-between">
          <div className="space-y-3.5 z-10">
            <div className="flex items-center gap-2">
              <div className="p-2.5 bg-emerald-50 rounded-xl text-emerald-600">
                <Home size={18} />
              </div>
              <h3 className="text-neutral-400 text-xs font-semibold uppercase tracking-wider">Active PGs</h3>
            </div>
            
            <div>
              <p className="text-3xl font-black text-neutral-900 leading-none">{stats.activePGs}</p>
              <span className="text-[10px] text-neutral-400 font-bold block mt-2">Verified live listings</span>
            </div>
          </div>

          <div className="flex flex-col items-end gap-1.5 z-10 self-end">
            <span className="text-[10px] bg-emerald-50 text-emerald-600 font-extrabold px-2 py-0.5 rounded-full flex items-center gap-0.5">
              <TrendingUp size={10} />
              +8%
            </span>
            <span className="text-[9px] text-neutral-400 font-medium">vs last month</span>
          </div>
        </div>

        {/* Pending Requests */}
        <div className="bg-white border border-neutral-200/60 p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow relative overflow-hidden flex items-center justify-between">
          <div className="space-y-3.5 z-10">
            <div className="flex items-center gap-2">
              <div className="p-2.5 bg-amber-50 rounded-xl text-amber-600">
                <ClipboardList size={18} />
              </div>
              <h3 className="text-neutral-400 text-xs font-semibold uppercase tracking-wider">Pending Requests</h3>
            </div>
            
            <div>
              <p className="text-3xl font-black text-neutral-900 leading-none">{stats.pendingPGs}</p>
              <span className="text-[10px] text-neutral-400 font-bold block mt-2">Awaiting approval audit</span>
            </div>
          </div>

          <div className="flex flex-col items-end gap-1.5 z-10 self-end">
            <span className="text-[10px] bg-neutral-50 text-neutral-500 font-extrabold px-2 py-0.5 rounded-full">
              0%
            </span>
            <span className="text-[9px] text-neutral-400 font-medium">vs last month</span>
          </div>
        </div>

      </div>

      {/* 3. Action Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Manage PGs Action */}
        <div 
          onClick={() => navigate('/admin/pgs')}
          className="bg-white border border-neutral-200/60 p-5 rounded-2xl shadow-sm hover:shadow-md hover:border-indigo-200 transition-all group cursor-pointer flex items-center justify-between"
        >
          <div className="flex items-center gap-4">
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl group-hover:scale-105 transition-transform shrink-0">
              <ClipboardList size={20} />
            </div>
            <div>
              <h4 className="text-sm font-bold text-neutral-800">Manage PGs</h4>
              <p className="text-xs text-neutral-400 font-semibold mt-0.5">View and edit all listings</p>
            </div>
          </div>
          <ChevronRight size={18} className="text-neutral-400 group-hover:translate-x-0.5 transition-transform" />
        </div>

        {/* Add New PG Action */}
        <div 
          onClick={() => navigate('/admin/pgs?openAdd=true')}
          className="bg-white border border-neutral-200/60 p-5 rounded-2xl shadow-sm hover:shadow-md hover:border-emerald-200 transition-all group cursor-pointer flex items-center justify-between"
        >
          <div className="flex items-center gap-4">
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl group-hover:scale-105 transition-transform shrink-0">
              <Home size={20} />
            </div>
            <div>
              <h4 className="text-sm font-bold text-neutral-800">Add New PG</h4>
              <p className="text-xs text-neutral-400 font-semibold mt-0.5">Create a new listing</p>
            </div>
          </div>
          <ChevronRight size={18} className="text-neutral-400 group-hover:translate-x-0.5 transition-transform" />
        </div>

        {/* Manage Users Action */}
        <div 
          onClick={() => navigate('/admin/users')}
          className="bg-white border border-neutral-200/60 p-5 rounded-2xl shadow-sm hover:shadow-md hover:border-purple-200 transition-all group cursor-pointer flex items-center justify-between"
        >
          <div className="flex items-center gap-4">
            <div className="p-3 bg-purple-50 text-purple-600 rounded-xl group-hover:scale-105 transition-transform shrink-0">
              <Users size={20} />
            </div>
            <div>
              <h4 className="text-sm font-bold text-neutral-800">Manage Users</h4>
              <p className="text-xs text-neutral-400 font-semibold mt-0.5">View Registered Users</p>
            </div>
          </div>
          <ChevronRight size={18} className="text-neutral-400 group-hover:translate-x-0.5 transition-transform" />
        </div>

      </div>

      {/* 4. Platform Overview & Recent Activity Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-4">
        
        {/* Left Side: Platform Overview & SVG Area Chart (Grid span 7) */}
        <div className="lg:col-span-7 bg-white border border-neutral-200/60 p-6 rounded-3xl shadow-sm flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-neutral-800">Platform Overview</h3>
                <p className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider mt-0.5">Monthly registrations</p>
              </div>
              
              <span className="text-xs bg-neutral-50 border border-neutral-200 text-neutral-600 font-bold px-3 py-1.5 rounded-lg select-none">
                This Month
              </span>
            </div>

            {/* High-Fidelity SVG Area Chart */}
            <div className="relative aspect-[16/7] w-full pt-4">
              <svg className="w-full h-full" viewBox="0 0 100 40" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#4f46e5" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                
                {/* Horizontal grid lines */}
                <line x1="0" y1="10" x2="100" y2="10" stroke="#f1f5f9" strokeWidth="0.5" />
                <line x1="0" y1="20" x2="100" y2="20" stroke="#f1f5f9" strokeWidth="0.5" />
                <line x1="0" y1="30" x2="100" y2="30" stroke="#f1f5f9" strokeWidth="0.5" />
                <line x1="0" y1="38" x2="100" y2="38" stroke="#cbd5e1" strokeWidth="0.5" />
                
                {/* Chart Area Fills */}
                <path 
                  d="M 0,32 C 15,25 25,28 40,22 C 55,16 65,18 80,12 C 90,8 100,5 100,5 L 100,38 L 0,38 Z" 
                  fill="url(#chartGrad)" 
                />
                
                {/* Chart line stroke */}
                <path 
                  d="M 0,32 C 15,25 25,28 40,22 C 55,16 65,18 80,12 C 90,8 100,5 100,5" 
                  fill="none" 
                  stroke="#4f46e5" 
                  strokeWidth="1.2" 
                  strokeLinecap="round"
                />

                {/* Node Circles */}
                <circle cx="0" cy="32" r="1" fill="#4f46e5" stroke="#ffffff" strokeWidth="0.5" />
                <circle cx="20" cy="28.5" r="1" fill="#4f46e5" stroke="#ffffff" strokeWidth="0.5" />
                <circle cx="40" cy="22" r="1" fill="#4f46e5" stroke="#ffffff" strokeWidth="0.5" />
                <circle cx="60" cy="18.5" r="1" fill="#4f46e5" stroke="#ffffff" strokeWidth="0.5" />
                <circle cx="80" cy="12" r="1" fill="#4f46e5" stroke="#ffffff" strokeWidth="0.5" />
                <circle cx="100" cy="5" r="1.2" fill="#4f46e5" stroke="#ffffff" strokeWidth="0.5" />
              </svg>
              
              {/* X Axis dates label */}
              <div className="flex justify-between text-[9px] text-neutral-400 font-bold pt-2 border-t border-neutral-100 mt-1 select-none">
                <span>May 1</span>
                <span>May 6</span>
                <span>May 11</span>
                <span>May 16</span>
                <span>May 21</span>
                <span>May 26</span>
                <span>May 31</span>
              </div>
            </div>
          </div>

          {/* Substats tabular footer */}
          <div className="grid grid-cols-4 gap-4 border-t border-neutral-100 pt-6 mt-6 select-none">
            <div>
              <p className="text-[10px] text-neutral-400 font-bold uppercase">New Users</p>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-base font-extrabold text-neutral-900">{stats.totalUsers}</span>
                <span className="text-[9px] text-emerald-600 font-extrabold">+12%</span>
              </div>
            </div>
            
            <div>
              <p className="text-[10px] text-neutral-400 font-bold uppercase">Active PGs</p>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-base font-extrabold text-neutral-900">{stats.activePGs}</span>
                <span className="text-[9px] text-emerald-600 font-extrabold">+8%</span>
              </div>
            </div>
            
            <div>
              <p className="text-[10px] text-neutral-400 font-bold uppercase">Pending</p>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-base font-extrabold text-neutral-900">{stats.pendingPGs}</span>
                <span className="text-[9px] text-neutral-400 font-extrabold">0%</span>
              </div>
            </div>

            <div>
              <p className="text-[10px] text-neutral-400 font-bold uppercase">Complaints</p>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-base font-extrabold text-neutral-900">{stats.totalComplaints}</span>
                <span className="text-[9px] text-rose-500 font-extrabold">↓ 0%</span>
              </div>
            </div>
          </div>

        </div>

        {/* Right Side: Recent Activity Feed (Grid span 5) */}
        <div className="lg:col-span-5 bg-white border border-neutral-200/60 p-6 rounded-3xl shadow-sm flex flex-col">
          
          {/* Header */}
          <div className="flex items-center justify-between mb-6 pb-2">
            <div>
              <h3 className="text-base font-bold text-neutral-800">Recent Activity</h3>
              <p className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider mt-0.5">Platform logs</p>
            </div>
            <Link 
              to="/admin/pgs" 
              className="text-xs font-bold text-indigo-600 hover:text-indigo-700 transition-colors"
            >
              View All
            </Link>
          </div>

          {/* Activity Timeline List */}
          <div className="space-y-6 flex-1 flex flex-col justify-between">
            {recentActivities.map((act) => (
              <div key={act.id} className="flex items-start gap-4">
                {/* Icon Bubble inside line */}
                <div className={`p-2 rounded-xl shrink-0 ${act.bg}`}>
                  {act.icon}
                </div>
                
                {/* Text Context */}
                <div className="flex-1 min-w-0 text-left">
                  <h4 className="text-xs sm:text-sm font-bold text-neutral-800 truncate">
                    {act.title}
                  </h4>
                  <p className="text-[10px] sm:text-xs text-neutral-400 font-semibold mt-0.5">
                    {act.subtitle}
                  </p>
                </div>

                {/* Time Stamp */}
                <span className="text-[10px] text-neutral-400 font-bold shrink-0 self-start mt-0.5">
                  {act.time}
                </span>
              </div>
            ))}
          </div>

        </div>

      </div>

    </div>
  );
};

export default DashboardOverview;
