import React, { useState, useEffect } from 'react';
import { MapPin, Star, Wifi, Utensils, Zap, Loader2, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { collection, getDocs, query, orderBy, limit, where } from 'firebase/firestore';
import { __DB } from '../backend/firebaseConfig';
import { motion } from 'framer-motion';
import PGImage from './PGImage.jsx';

const FeaturedPGs = () => {
  const navigate = useNavigate();
  const [pgs, setPgs] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch 4 most recent verified PGs from Firestore
  useEffect(() => {
    const fetchRecentPGs = async () => {
      try {
        const pgsRef = collection(__DB, 'pgs');
        const q = query(
          pgsRef, 
          where('verified', '==', true),
          orderBy('createdAt', 'desc'),
          limit(4)
        );
        const querySnapshot = await getDocs(q);
        
        const pgsData = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        
        console.log('Fetched verified PGs:', pgsData.length); 
        setPgs(pgsData);
      } catch (error) {
        console.error('Error fetching PGs:', error);
        // Fallback to any 4 PGs if query fails
        try {
          const fallbackQ = query(collection(__DB, 'pgs'), limit(4));
          const fallbackSnapshot = await getDocs(fallbackQ);
          const fallbackData = fallbackSnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          }));
          setPgs(fallbackData);
        } catch (fallbackError) {
          console.error('Fallback query failed:', fallbackError);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchRecentPGs();
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.05
      }
    }
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.4, ease: "easeOut" }
    }
  };

  const handlePgClick = (pg) => {
    navigate(`/pg/${pg.id}`);
  };

  return (
    <section className="bg-white py-16 px-4">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-12 gap-4">
          <div className="text-left space-y-3">
            <h2 className="text-3xl md:text-4xl font-black text-neutral-900 tracking-tight">
              Featured Stays
            </h2>
            <p className="text-neutral-500 text-sm sm:text-base">
              Explore our handpicked collection of on-site verified paying guest accommodations.
            </p>
          </div>
          
          <button 
            onClick={() => navigate('/pg')}
            className="flex items-center gap-1.5 text-sm font-bold text-indigo-600 hover:text-indigo-700 transition-colors group shrink-0"
          >
            View all accommodations
            <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-3">
            <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
            <span className="text-xs text-neutral-400 font-semibold animate-pulse">Loading verified properties...</span>
          </div>
        ) : pgs.length === 0 ? (
          <div className="text-center py-20 bg-neutral-50 rounded-3xl border border-dashed border-neutral-200">
            <p className="text-neutral-500 font-medium">No verified PGs listed yet.</p>
          </div>
        ) : (
          <motion.div 
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            {pgs.map((pg) => {
              // Helper function to get lowest price
              const getLowestPrice = (pricing) => {
                if (!pricing) return null;
                const allPrices = [];
                if (pricing.ac) {
                  Object.values(pricing.ac).forEach(price => {
                    if (price && price !== '') allPrices.push(parseInt(price));
                  });
                }
                if (pricing.nonAc) {
                  Object.values(pricing.nonAc).forEach(price => {
                    if (price && price !== '') allPrices.push(parseInt(price));
                  });
                }
                return allPrices.length > 0 ? Math.min(...allPrices) : null;
              };

              // Check AC / Non-AC availability
              const hasAC = pg.pricing?.ac && Object.values(pg.pricing.ac).some(p => p !== '');
              const hasNonAC = pg.pricing?.nonAc && Object.values(pg.pricing.nonAc).some(p => p !== '');

              const lowestPrice = getLowestPrice(pg.pricing) || pg.price;
              
              return (
                <motion.div 
                  key={pg.id} 
                  className="bg-white rounded-2xl overflow-hidden border border-neutral-200/60 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 group cursor-pointer"
                  variants={cardVariants}
                  onClick={() => handlePgClick(pg)}
                >
                  
                  {/* Image Container (Airbnb Ratio) */}
                  <div className="relative aspect-[4/3] overflow-hidden bg-neutral-100">
                    <PGImage 
                      src={pg.image} 
                      alt={pg.name} 
                      className="group-hover:scale-105 transition-transform duration-500"
                      aspectRatio="aspect-auto"
                    />
                    
                    {/* Top Overlays */}
                    <div className="absolute top-3 left-3 right-3 flex justify-between items-start">
                      {/* Gender Badge */}
                      <span className={`text-[10px] font-extrabold tracking-wider uppercase px-2.5 py-1 rounded-full shadow-sm ${
                        pg.gender?.toLowerCase() === 'girls' 
                          ? 'bg-rose-500 text-white' 
                          : pg.gender?.toLowerCase() === 'boys'
                            ? 'bg-blue-500 text-white'
                            : 'bg-indigo-600 text-white'
                      }`}>
                        {pg.gender || 'Unisex'}
                      </span>
                      
                      {/* Verified Badge */}
                      {pg.verified && (
                        <span className="bg-emerald-500 text-white text-[9px] font-extrabold uppercase px-2.5 py-1 rounded-full shadow-sm flex items-center gap-1">
                          ✓ Verified
                        </span>
                      )}
                    </div>

                    {/* AC overlay badge */}
                    {(hasAC || hasNonAC) && (
                      <div className="absolute bottom-3 left-3 flex gap-1">
                        {hasAC && (
                          <span className="bg-white border border-neutral-200 text-neutral-800 text-[9px] font-extrabold px-1.5 py-0.5 rounded shadow-sm">
                            AC
                          </span>
                        )}
                        {hasNonAC && (
                          <span className="bg-neutral-900/90 text-white text-[9px] font-extrabold px-1.5 py-0.5 rounded shadow-sm">
                            NON-AC
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Content (Slightly padded and clean) */}
                  <div className="p-4 flex flex-col justify-between text-left">
                    
                    {/* Card Title & Ratings */}
                    <div className="space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm sm:text-base font-bold text-neutral-800 line-clamp-1 group-hover:text-indigo-600 transition-colors">
                          {pg.name || 'Unnamed PG'}
                        </h3>
                        
                        <div className="flex items-center gap-1 text-xs text-neutral-800 font-bold shrink-0">
                          <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                          <span>{pg.ratings?.average?.toFixed(1) || pg.rating || '4.5'}</span>
                        </div>
                      </div>

                      {/* Location details */}
                      <p className="flex items-center text-xs text-neutral-400 font-medium">
                        <MapPin className="w-3.5 h-3.5 mr-0.5 shrink-0" />
                        <span className="line-clamp-1">{pg.location || 'Location not specified'}</span>
                      </p>
                    </div>

                    {/* Amenities tag row */}
                    {pg.amenities && pg.amenities.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-3">
                        {pg.amenities.slice(0, 3).map((amenity, index) => (
                          <span 
                            key={index}
                            className="text-[9px] bg-neutral-50 text-neutral-500 font-bold px-1.5 py-0.5 rounded border border-neutral-100"
                          >
                            {amenity}
                          </span>
                        ))}
                        {pg.amenities.length > 3 && (
                          <span className="text-[9px] text-neutral-400 font-semibold px-1 py-0.5">
                            +{pg.amenities.length - 3} more
                          </span>
                        )}
                      </div>
                    )}

                    {/* Pricing element */}
                    <div className="flex items-center justify-between border-t border-neutral-100 pt-3 mt-4">
                      <div>
                        <span className="text-base sm:text-lg font-black text-neutral-900">
                          ₹{lowestPrice ? lowestPrice.toLocaleString('en-IN') : 'N/A'}
                        </span>
                        <span className="text-[10px] text-neutral-400 font-medium ml-0.5">/mo</span>
                      </div>
                      
                      <span className="text-[10px] text-indigo-600 font-bold bg-indigo-50 px-2 py-0.5 rounded-full">
                        Starting Rate
                      </span>
                    </div>

                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}

      </div>
    </section>
  );
};

export default FeaturedPGs;
