import React, { useState } from 'react';
import { Search, MapPin, Sparkles, Map, ShieldCheck, Heart, Star, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Create Airbnb-style price tag markers for real map integration
const createPriceIcon = (price, gender) => {
  const colorClass = 
    gender === 'Girls' ? 'bg-rose-500 text-white' : 
    gender === 'Boys' ? 'bg-blue-600 text-white' : 
    'bg-indigo-600 text-white';
  
  return L.divIcon({
    className: 'custom-price-marker',
    html: `<div class="shadow-lg border border-white/10 font-black text-[10px] px-2.5 py-1 rounded-full whitespace-nowrap transition-transform hover:scale-105 active:scale-95 ${colorClass}">${price}</div>`,
    iconSize: [50, 22],
    iconAnchor: [25, 11]
  });
};

const Hero = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGender, setSelectedGender] = useState('All');

  const popularCities = ['Kota', 'Delhi', 'Bangalore', 'Pune'];

  const handleSearch = (e) => {
    e.preventDefault();
    // Save search details to local storage so search filters match on redirect
    const activeFilters = {
      searchTerm: searchTerm,
      gender: selectedGender === 'All' ? '' : selectedGender,
      occupancy: '',
      priceRange: [0, 25000],
      amenities: [],
      roomType: '',
      minRating: 0
    };
    window.localStorage.setItem('pg_verif_filters', JSON.stringify(activeFilters));
    navigate('/pg');
  };

  const handleQuickSearch = (city) => {
    const activeFilters = {
      searchTerm: city,
      gender: '',
      occupancy: '',
      priceRange: [0, 25000],
      amenities: [],
      roomType: '',
      minRating: 0
    };
    window.localStorage.setItem('pg_verif_filters', JSON.stringify(activeFilters));
    navigate('/pg');
  };

  return (
    <section className="relative min-h-[90vh] bg-gradient-to-b from-indigo-50/20 via-white to-white flex items-center pt-24 md:pt-28 pb-12 overflow-hidden">
      
      {/* Background Grid Pattern (subtle, 50% opacity reduction) */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_24px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-10">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* Left Content (Grid span 7) */}
          <div className="lg:col-span-7 space-y-8 text-left">
            
            {/* Trust Sparkle */}
            <motion.div 
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-full border border-indigo-100 shadow-sm"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
            
            </motion.div>

            {/* Typography Heading */}
            <div className="space-y-4">
              <motion.h1 
                className="text-4xl sm:text-5xl lg:text-6xl font-black text-neutral-900 leading-tight tracking-tight"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
              >
                Find verified PGs <br />
                <span className="text-indigo-600">with zero commission.</span>
              </motion.h1>
              
              <motion.p 
                className="text-base sm:text-lg text-neutral-500 leading-relaxed max-w-xl"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                Hassle-free search for students and professionals. Check genuine reviews, track complain histories, and match flatmates with active lifestyle filters.
              </motion.p>
            </div>

            {/* Premium Booking Search Box (Housing / NoBroker Style) */}
            <motion.div
              className="bg-white rounded-2xl shadow-xl border border-neutral-100 p-4 sm:p-5 max-w-2xl"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              {/* Gender Quick-toggles */}
              <div className="flex gap-1.5 mb-4">
                {['All', 'Boys', 'Girls', 'Unisex'].map((gender) => (
                  <button
                    key={gender}
                    type="button"
                    onClick={() => setSelectedGender(gender)}
                    className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                      selectedGender === gender
                        ? 'bg-neutral-900 text-white shadow-sm'
                        : 'bg-neutral-50 text-neutral-600 hover:bg-neutral-100'
                    }`}
                  >
                    {gender} PG
                  </button>
                ))}
              </div>

              {/* Form Input Group */}
              <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2">
                <div className="flex-1 relative">
                  <MapPin className="absolute left-4 top-1/2 transform -translate-y-1/2 text-neutral-400 w-4 h-4" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    required
                    placeholder="Enter city, locality or PG name..."
                    className="w-full pl-11 pr-4 py-3.5 bg-neutral-50 border border-neutral-200 rounded-xl text-sm text-neutral-800 focus:outline-none focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all outline-none"
                  />
                </div>
                
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-6 py-3.5 rounded-xl transition-all shadow-md shadow-indigo-600/10 hover:shadow-indigo-600/20 active:scale-95 flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <Search className="w-4 h-4" />
                  Find PGs
                </button>
              </form>

              {/* Popular cities shortcut tags */}
              <div className="flex items-center gap-2 mt-4 flex-wrap">
                <span className="text-xs text-neutral-400 font-medium">Popular:</span>
                {popularCities.map((city) => (
                  <button
                    key={city}
                    onClick={() => handleQuickSearch(city)}
                    className="text-xs text-neutral-600 hover:text-indigo-600 font-semibold transition-colors"
                  >
                    {city}
                  </button>
                ))}
              </div>
            </motion.div>

            {/* Quick trust metrics highlights */}
            <motion.div 
              className="flex items-center gap-6 pt-2 border-t border-neutral-100 max-w-md text-neutral-500 text-xs sm:text-sm font-medium"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>100% Admin Audited</span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-indigo-500 shrink-0" />
                <span>Verified Roommates</span>
              </div>
            </motion.div>

          </div>

          {/* Right Map Visual (Grid span 5) - Housing / Airbnb style */}
          <div className="lg:col-span-5 relative z-10 hidden lg:block">
            <motion.div 
              className="relative w-full aspect-[4/3] bg-neutral-100 rounded-3xl overflow-hidden border border-neutral-200 shadow-2xl p-2 z-0"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.2 }}
            >
              {/* Real map rendering styled CartoDB tiles */}
              <div className="absolute inset-0 overflow-hidden z-0">
                <MapContainer 
                  center={[25.217, 75.862]} 
                  zoom={14} 
                  zoomControl={false}
                  scrollWheelZoom={false}
                  dragging={false}
                  doubleClickZoom={false}
                  attributionControl={false}
                  style={{ height: "100%", width: "100%" }}
                >
                  <TileLayer
                    url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
                  />
                  {[
                    { id: 1, lat: 25.218, lng: 75.860, label: '₹8.5K', gender: 'Girls' },
                    { id: 2, lat: 25.210, lng: 75.870, label: '₹6.0K', gender: 'Boys' },
                    { id: 3, lat: 25.223, lng: 75.856, label: '₹9.5K', gender: 'Unisex' }
                  ].map(m => (
                    <Marker 
                      key={m.id} 
                      position={[m.lat, m.lng]} 
                      icon={createPriceIcon(m.label, m.gender)}
                    />
                  ))}
                </MapContainer>
                
                {/* Visual property card overlaying map */}
                 <div className="absolute bottom-4 right-4 left-4 bg-white p-3.5 rounded-2xl shadow-xl border border-neutral-200 flex gap-3.5 z-20">
                   <img 
                     src="https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?q=80&w=300&auto=format&fit=crop" 
                     alt="Map Property Preview"
                     className="w-16 h-16 rounded-lg object-cover shrink-0" 
                   />
                   <div className="flex-1 flex flex-col justify-between text-left">
                     <div>
                       <div className="flex items-center justify-between">
                         <span className="text-[9px] font-bold tracking-wider text-rose-500 uppercase">Girls PG</span>
                         <div className="flex items-center text-amber-500 text-[10px] font-bold">
                           <Star className="w-2.5 h-2.5 mr-0.5 fill-current" />
                           4.8
                         </div>
                       </div>
                       <h4 className="text-xs font-bold text-neutral-800 line-clamp-1">Starlight Elite Residency</h4>
                       <p className="text-[10px] text-neutral-500 line-clamp-1">Talwandi Area, Kota</p>
                     </div>
                     <div className="flex items-center justify-between pt-1 border-t border-neutral-100">
                       <span className="text-xs font-extrabold text-neutral-900">₹8,500<span className="text-[9px] text-neutral-400 font-medium">/mo</span></span>
                       <span className="text-[9px] bg-emerald-50 text-emerald-600 font-bold px-1.5 py-0.5 rounded">✓ Verified stay</span>
                     </div>
                   </div>
                 </div>
               </div>

              {/* Toggle map view button */}
              <button 
                onClick={() => navigate('/pg')}
                className="absolute top-4 right-4 bg-white p-2 rounded-xl shadow-md border border-neutral-200 text-neutral-700 hover:text-indigo-600 transition-colors flex items-center justify-center z-10 cursor-pointer"
                title="View Full Map"
              >
                <Map size={16} />
              </button>
            </motion.div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default Hero;
