import React, { useContext, useState, useEffect } from "react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import pgveriflogo from "../assets/pg-verif.png";

const defaultAvatar = "https://cdn-icons-png.flaticon.com/512/149/149071.png";
import { AuthUser } from "../context/AuthuserContext";
import { FetchDataFromBackend } from "../context/BackendUserContext";
import { FavoritesContext } from "../context/FavoritesContext";
import { Search, Bell, Menu, X, LogOut, Heart, FileText, User as UserIcon, LayoutDashboard, HelpCircle } from "lucide-react";

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  let { authusers, logout } = useContext(AuthUser);
  let { userData } = useContext(FetchDataFromBackend);
  let { savedItems } = useContext(FavoritesContext);

  // Handle Scroll Effect
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    if (location.pathname === '/') {
      window.addEventListener("scroll", handleScroll);
      handleScroll(); 
    } else {
      setIsScrolled(true); 
    }

    return () => window.removeEventListener("scroll", handleScroll);
  }, [location.pathname]);

  const linkClasses = ({ isActive }) => {
    return `${
      isActive
        ? "bg-indigo-50 text-indigo-600"
        : "text-neutral-600 hover:text-indigo-600 hover:bg-neutral-50"
    } block w-full text-left md:text-center px-4 py-2 text-sm cursor-pointer rounded-lg transition-all duration-200 font-semibold`;
  };

  const buttonClasses = "text-neutral-600 hover:text-indigo-600 hover:bg-neutral-50 px-4 py-2 text-sm cursor-pointer rounded-lg transition-all duration-200 font-semibold bg-transparent border-none w-full text-left md:text-center";

  const loginClasses = ({ isActive }) => {
    return `${
      isActive
        ? "text-indigo-600 font-bold bg-indigo-50"
        : "text-neutral-700 hover:text-indigo-600 hover:bg-neutral-50"
    } block w-full text-left md:text-center px-4 py-2 text-sm cursor-pointer rounded-lg transition-all duration-200 font-semibold`;
  };

  const signUpClasses = ({ isActive }) => {
    return `block w-full text-center px-5 py-2 text-sm text-white cursor-pointer rounded-full transition-all duration-200 font-semibold shadow-sm ${
      isActive
        ? "bg-indigo-700"
        : "bg-indigo-600 hover:bg-indigo-700 hover:shadow-indigo-100"
    }`;
  };

  const AnonymousUser = () => {
    return (
      <div className="flex flex-col md:flex-row items-start md:items-center w-full md:w-auto gap-2 mt-4 md:mt-0">
        <div className="w-full md:w-auto">
          <NavLink to={"/auth/login"} className={loginClasses} onClick={() => setIsMenuOpen(false)}>
            Login
          </NavLink>
        </div>
        <div className="w-full md:w-auto">
          <NavLink to={"/auth/sign-up"} className={signUpClasses} onClick={() => setIsMenuOpen(false)}>
            Sign Up
          </NavLink>
        </div>
      </div>
    );
  };

  const AuthenticatedUser = () => {
    return (
      <>
        {userData?.role === "admin" && (
          <li className="w-full md:w-auto">
            <NavLink to={"/admin"} className={linkClasses} onClick={() => setIsMenuOpen(false)}>
              Dashboard
            </NavLink>
          </li>
        )}
        <li className="w-full md:w-auto">
          <NavLink to={'/help-center'} className={linkClasses} onClick={() => setIsMenuOpen(false)}>
            Help Center
          </NavLink>
        </li>
        <li className="w-full md:w-auto">
          <NavLink to={"/pg"} className={linkClasses} onClick={() => setIsMenuOpen(false)}>
            Browse PGs
          </NavLink>
        </li>
        <li className="w-full md:w-auto">
          <NavLink to={"/find-roommates"} className={linkClasses} onClick={() => setIsMenuOpen(false)}>
            Find Roommates
          </NavLink>
        </li>
        <li className="w-full md:w-auto">
          <NavLink to={"/compare-pgs"} className={linkClasses} onClick={() => setIsMenuOpen(false)}>
            Compare
          </NavLink>
        </li>
      </>
    );
  };

  const isTransparent = location.pathname === '/' && !isScrolled && !isMenuOpen;

  return (
    <nav className={`fixed w-full z-30 top-0 start-0 transition-all duration-300 ${
      isTransparent
        ? "bg-transparent border-transparent shadow-none"
        : "bg-white/90 backdrop-blur-md shadow-sm border-b border-neutral-100/80"
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between">
        
        {/* Logo Section */}
        <NavLink to="/" className="flex items-center space-x-2 shrink-0">
          <img
            src={pgveriflogo}
            alt="PG-VERIF Logo"
            className="h-10 sm:h-12 w-auto object-contain"
          />
        </NavLink>

        {/* Dynamic Search (Airbnb Style, hidden on top Hero if transparent) */}
        {!isTransparent && (
          <div className="hidden md:flex items-center flex-1 max-w-xs mx-6">
            <div className="relative w-full group">
              <input
                type="text"
                onClick={() => navigate('/pg')}
                className="bg-neutral-50 hover:bg-neutral-100 border border-neutral-200 text-neutral-800 text-xs rounded-full focus:ring-1 focus:ring-indigo-500 focus:bg-white block w-full ps-9 p-2 placeholder-neutral-400 cursor-pointer transition-all"
                placeholder="Find city or area..."
              />
              <div className="absolute inset-y-0 start-0 flex items-center ps-3 pointer-events-none">
                <Search size={14} className="text-neutral-400" />
              </div>
            </div>
          </div>
        )}

        {/* Navigation Links (Desktop) */}
        <div className="hidden md:flex items-center space-x-2 md:order-1">
          <ul className="flex items-center space-x-1 lg:space-x-2 font-medium">
            <li className="w-auto">
              <NavLink to="/" className={linkClasses} end>
                Home
              </NavLink>
            </li>
            {authusers ? <AuthenticatedUser /> : <AnonymousUser />}
          </ul>
        </div>

        {/* Right side items: Notifications, Profile Dropdown, Mobile menu toggles */}
        <div className="flex items-center space-x-3 md:order-2 shrink-0">
          {/* Notifications */}
          <button className={`p-2 rounded-full relative transition-colors ${
            isTransparent 
              ? "text-white hover:bg-white/10" 
              : "text-neutral-600 hover:bg-neutral-50"
          }`}>
            <Bell size={20} />
            <span className="absolute top-1.5 right-1.5 block h-2 w-2 rounded-full bg-red-500 ring-2 ring-white"></span>
          </button>

          {/* User Profile Trigger */}
          <div className="relative">
            <button
              type="button"
              className="flex text-sm rounded-full focus:ring-2 focus:ring-indigo-500 overflow-hidden"
              onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
            >
              {authusers?.photoURL ? (
                <img
                  className="w-8 h-8 rounded-full object-cover border border-neutral-200"
                  src={authusers.photoURL}
                  alt="User"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-600 font-bold flex items-center justify-center border border-indigo-100 text-xs shrink-0 select-none">
                  {userData?.name ? userData.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : (authusers?.displayName ? authusers.displayName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : <UserIcon size={14} />)}
                </div>
              )}
            </button>

            {isUserDropdownOpen && (
              <div className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-lg py-1.5 z-50 text-neutral-700 border border-neutral-100 animate-in fade-in slide-in-from-top-1 duration-200">
                <div className="px-4 py-2 border-b border-neutral-50">
                  <p className="text-xs font-semibold text-neutral-400">Signed in as</p>
                  <p className="text-sm font-bold text-neutral-800 truncate">{userData?.name || authusers?.displayName || "User"}</p>
                </div>
                
                <NavLink
                  to="/profile"
                  className="px-4 py-2 hover:bg-neutral-50 flex items-center gap-2 text-sm text-neutral-600 hover:text-neutral-800 transition-colors"
                  onClick={() => setIsUserDropdownOpen(false)}
                >
                  <UserIcon size={16} />
                  My Profile
                </NavLink>
                
                <NavLink
                  to="/saved-pgs"
                  className="px-4 py-2 hover:bg-neutral-50 flex items-center justify-between text-sm text-neutral-600 hover:text-neutral-800 transition-colors"
                  onClick={() => setIsUserDropdownOpen(false)}
                >
                  <span className="flex items-center gap-2">
                    <Heart size={16} />
                    Saved PGs
                  </span>
                  {savedItems && savedItems.length > 0 && (
                    <span className="bg-indigo-600 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                      {savedItems.length}
                    </span>
                  )}
                </NavLink>
                
                <NavLink
                  to="/my-complaints"
                  className="px-4 py-2 hover:bg-neutral-50 flex items-center gap-2 text-sm text-neutral-600 hover:text-neutral-800 transition-colors"
                  onClick={() => setIsUserDropdownOpen(false)}
                >
                  <FileText size={16} />
                  My Complaints
                </NavLink>

                {userData?.role === "admin" && (
                  <NavLink
                    to="/admin"
                    className="px-4 py-2 hover:bg-neutral-50 flex items-center gap-2 text-sm text-neutral-600 hover:text-neutral-800 transition-colors"
                    onClick={() => setIsUserDropdownOpen(false)}
                  >
                    <LayoutDashboard size={16} />
                    Dashboard
                  </NavLink>
                )}
                
                <div className="border-t border-neutral-100 my-1"></div>
                
                <button
                  onClick={() => {
                    setIsUserDropdownOpen(false);
                    logout();
                  }}
                  className="w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 flex items-center gap-2 text-sm transition-colors font-medium"
                >
                  <LogOut size={16} />
                  Logout
                </button>
              </div>
            )}
          </div>

          {/* Mobile menu toggle */}
          <button
            className={`md:hidden p-2 rounded-full transition-colors ${
              isTransparent 
                ? "text-white hover:bg-white/10" 
                : "text-neutral-600 hover:bg-neutral-50"
            }`}
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer (Clean light neutral) */}
      {isMenuOpen && (
        <div className="md:hidden bg-white border-t border-neutral-100 shadow-lg px-4 py-4 animate-in slide-in-from-top duration-300">
          <ul className="flex flex-col space-y-2">
            <li>
              <NavLink to="/" className={linkClasses} end onClick={() => setIsMenuOpen(false)}>
                Home
              </NavLink>
            </li>
            {authusers ? <AuthenticatedUser /> : <AnonymousUser />}
          </ul>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
