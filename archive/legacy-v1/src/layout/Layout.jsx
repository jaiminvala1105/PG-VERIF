import React from "react";
import Navbar from "../components/Navbar";
import { Outlet, useLocation } from "react-router-dom";
import Footer from "../components/Footer";

const Layout = () => {
  const location = useLocation();

  return (
    <div className="w-full max-w-full overflow-x-hidden">
      <Navbar />
      <main className={`${location.pathname === '/' ? '' : 'pt-28'} min-h-screen w-full`}>
        <React.Suspense fallback={
          <div className="min-h-screen flex items-center justify-center bg-gray-950 text-white">
            <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        }>
          <Outlet />
        </React.Suspense>
      </main>

      {location.pathname !== '/pg' && <Footer />}
    </div>
  );
};

export default Layout;
