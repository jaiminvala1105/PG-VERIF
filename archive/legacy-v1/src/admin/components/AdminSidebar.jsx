import { useContext } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { LayoutDashboard, Home, Users, LogOut, ArrowLeft, AlertCircle, Shield, MessageSquare, BarChart3, Settings } from 'lucide-react';
import { AuthUser } from '../../context/AuthuserContext'; 
import { FetchDataFromBackend } from '../../context/BackendUserContext';

const AdminSidebar = ({ onCloseMobile }) => {
  const { logout } = useContext(AuthUser);
  const { userData } = useContext(FetchDataFromBackend);

  const defaultAvatar = "https://cdn-icons-png.flaticon.com/512/149/149071.png";

  const navItems = [
    { 
      path: '/admin', 
      icon: LayoutDashboard, 
      label: 'Dashboard', 
      end: true,
      allowedRoles: ['admin', 'owner']
    },
    { 
      path: '/admin/pgs', 
      icon: Home, 
      label: userData?.role === 'owner' ? 'My PGs' : 'Manage PGs',
      allowedRoles: ['admin', 'owner']
    },
    { 
      path: '/admin/users', 
      icon: Users, 
      label: 'Manage Users',
      allowedRoles: ['admin'] 
    },
    { 
      path: '/admin/complaints', 
      icon: AlertCircle, 
      label: 'Complaints',
      allowedRoles: ['admin', 'owner']
    },
  ];

  // Static items just for UI visual completeness matching the mockup
  const placeholderItems = [
    { icon: MessageSquare, label: 'Messages' },
    { icon: BarChart3, label: 'Reports' },
    { icon: Settings, label: 'Settings' }
  ];

  return (
    <aside className="w-64 bg-[#080d19] text-neutral-200 h-full flex flex-col p-5 border-r border-neutral-800/40 select-none shrink-0">
      
      {/* Brand Header Section */}
      <div className="mb-8 flex items-center justify-between pb-4 border-b border-neutral-800/40">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-indigo-600/10 rounded-xl border border-indigo-500/20 text-indigo-400">
            <Shield size={20} />
          </div>
          <div className="text-left">
            <h2 className="text-sm font-black tracking-wider text-white uppercase leading-none">
              PG-VERIF
            </h2>
            <span className="text-[10px] text-neutral-500 font-bold uppercase mt-0.5 block">
              {userData?.role === 'owner' ? 'Owner Panel' : 'Admin Panel'}
            </span>
          </div>
        </div>
        
        <Link 
          to="/"
          onClick={() => onCloseMobile && onCloseMobile()}
          className="p-2 bg-neutral-800/50 hover:bg-neutral-800 rounded-xl text-neutral-400 hover:text-white transition-all border border-neutral-800/30"
          title="Back to Home"
        >
          <ArrowLeft size={16} />
        </Link>
      </div>
      
      {/* Navigation List */}
      <nav className="flex-1 space-y-1 overflow-y-auto pr-1 custom-scrollbar">
        {navItems
          .filter(item => item.allowedRoles.includes(userData?.role || ''))
          .map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
              onClick={() => onCloseMobile && onCloseMobile()}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-sm font-semibold ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/10'
                    : 'text-neutral-400 hover:bg-neutral-800/30 hover:text-neutral-100'
                }`
              }
            >
              <item.icon size={18} className="shrink-0" />
              <span>{item.label}</span>
            </NavLink>
        ))}

        {/* Placeholders for UI parity */}
        {placeholderItems.map((item, idx) => (
          <div
            key={idx}
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-neutral-500 hover:text-neutral-400 cursor-not-allowed text-sm font-semibold transition-colors"
            title="Module coming soon"
          >
            <item.icon size={18} className="shrink-0" />
            <span>{item.label}</span>
          </div>
        ))}
      </nav>

      {/* Admin Profile & Logout Block */}
      <div className="mt-auto pt-4 border-t border-neutral-800/40">
        <div className="flex items-center gap-3 mb-4 p-1">
          <img 
            src={userData?.profileImage || defaultAvatar}
            alt="Admin User" 
            className="w-9 h-9 rounded-full object-cover border border-neutral-800"
          />
          <div className="text-left min-w-0 flex-1">
            <p className="text-xs font-bold text-white truncate leading-none">
              {userData?.name || "Administrator"}
            </p>
            <span className="text-[10px] text-neutral-500 font-semibold truncate block mt-1">
              {userData?.email || "admin@pgverif.com"}
            </span>
          </div>
        </div>

        <button 
          onClick={() => {
            if (onCloseMobile) onCloseMobile();
            logout();
          }} 
          className="flex items-center gap-3 px-4 py-2.5 w-full rounded-xl text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 text-sm font-semibold transition-all duration-200"
        >
          <LogOut size={16} />
          <span>Logout</span>
        </button>
      </div>

    </aside>
  );
};

export default AdminSidebar;
