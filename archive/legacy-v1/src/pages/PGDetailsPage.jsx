import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { __DB } from '../backend/firebaseConfig';
import { 
  X, MapPin, Users, IndianRupee, Wifi, UtensilsCrossed, 
  Dumbbell, Wind, Droplets, Zap, Home, Star, MessageSquare, 
  AlertCircle, ArrowLeft, Heart, GitCompare, Calendar, Phone, Mail, CheckCircle2 
} from 'lucide-react';
import { FavoritesContext } from '../context/FavoritesContext';
import { useComparison } from '../context/ComparisonContext';
import StarRating from '../components/StarRating.jsx';
import ReviewModal from '../components/ReviewModal.jsx';
import ReviewsList from '../components/ReviewsList.jsx';
import ComplaintModal from '../components/ComplaintModal.jsx';
import ScheduleVisitModal from '../components/ScheduleVisitModal.jsx';
import MapComponent from '../components/MapComponent.jsx';
import { formatRatingBreakdown } from '../helper/ratingUtils.js';
import SEO from '../components/SEO';
import PGImage from '../components/PGImage.jsx';

const PGDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [pg, setPg] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedPricingTab, setSelectedPricingTab] = useState('ac');
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [showComplaintModal, setShowComplaintModal] = useState(false);
  const [showVisitModal, setShowVisitModal] = useState(false);
  const [visitModalTab, setVisitModalTab] = useState('visit');

  const { toggleSave, isSaved } = useContext(FavoritesContext);
  const { addToComparison, removeFromComparison, isInComparison, isMaxReached } = useComparison();

  useEffect(() => {
    const fetchPG = async () => {
      try {
        setLoading(true);
        const docRef = doc(__DB, 'pgs', id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = { id: docSnap.id, ...docSnap.data() };
          setPg(data);

          // Select default pricing tab
          if (data.pricing) {
            const hasAC = data.pricing.ac && Object.values(data.pricing.ac).some(p => p && p !== '' && p !== '0');
            const hasNonAC = data.pricing.nonAc && Object.values(data.pricing.nonAc).some(p => p && p !== '' && p !== '0');
            if (hasAC) {
              setSelectedPricingTab('ac');
            } else if (hasNonAC) {
              setSelectedPricingTab('nonAc');
            }
          }
        } else {
          console.error("No such document!");
        }
      } catch (error) {
        console.error("Error fetching PG details:", error);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchPG();
    }
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-black pt-32 pb-20 flex items-center justify-center">
        <div className="flex flex-col items-center justify-center gap-4">
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-gray-500 font-semibold animate-pulse">Loading property details...</span>
        </div>
      </div>
    );
  }

  if (!pg) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-black pt-32 pb-20 flex items-center justify-center px-4">
        <div className="text-center max-w-md bg-white dark:bg-gray-900 p-8 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-800">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Property Not Found</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-6">The property you are looking for might have been removed or is currently unavailable.</p>
          <Link to="/pg" className="inline-flex items-center justify-center px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl transition-all">
            Back to Listings
          </Link>
        </div>
      </div>
    );
  }

  const saved = isSaved(pg.id);
  const inComparison = isInComparison(pg.id);

  const getPricingDisplay = () => {
    if (!pg.pricing) return <p className="text-gray-400 text-sm">No pricing details specified</p>;
    
    const categories = [
      { key: 'ac', label: 'With AC', icon: <Wind className="w-4 h-4" /> },
      { key: 'nonAc', label: 'Without AC', icon: <Home className="w-4 h-4" /> }
    ];

    const sharingTypes = [
      { key: 'sharing2', label: 'Double Sharing' },
      { key: 'sharing3', label: 'Triple Sharing' },
      { key: 'sharing4', label: 'Quad Sharing' }
    ];

    return (
      <div className="space-y-4">
        {/* Tab Buttons */}
        <div className="flex gap-2 p-1 bg-gray-100 dark:bg-gray-800 rounded-xl">
          <button
            onClick={() => setSelectedPricingTab('ac')}
            className={`flex-1 py-2 px-3 rounded-lg font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 ${
              selectedPricingTab === 'ac'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            <Wind className="w-4 h-4" />
            AC Room
          </button>
          <button
            onClick={() => setSelectedPricingTab('nonAc')}
            className={`flex-1 py-2 px-3 rounded-lg font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 ${
              selectedPricingTab === 'nonAc'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            <Home className="w-4 h-4" />
            Non-AC Room
          </button>
        </div>

        {/* Selected Pricing Card list */}
        {categories.map(category => {
          if (category.key !== selectedPricingTab) return null;
          const prices = pg.pricing[category.key];
          const hasPrices = prices && Object.values(prices).some(p => p && p !== '' && p !== '0');
          
          if (!hasPrices) {
            return (
              <div key={category.key} className="bg-gray-50 dark:bg-gray-800/40 rounded-xl p-6 text-center border border-gray-100 dark:border-gray-800">
                <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">No rooms available for this selection</p>
              </div>
            );
          }

          return (
            <div key={category.key} className="space-y-3">
              {sharingTypes.map(sharing => {
                const price = prices[sharing.key];
                if (!price || price === '' || price === '0') return null;
                return (
                  <div key={sharing.key} className="flex items-center justify-between bg-white dark:bg-gray-900 p-4 rounded-xl border border-gray-100 dark:border-gray-800/60 shadow-sm hover:border-indigo-500/50 transition-colors duration-200">
                    <div>
                      <p className="font-bold text-gray-900 dark:text-white">{sharing.label}</p>
                      <p className="text-xs text-gray-400 dark:text-gray-500">Includes basic utilities & housekeeping</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-black text-indigo-600 dark:text-indigo-400">₹{parseInt(price).toLocaleString('en-IN')}</p>
                      <p className="text-[10px] text-gray-400">per month</p>
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    );
  };

  const getAmenityIcon = (amenity) => {
    const lower = amenity.toLowerCase();
    if (lower.includes('wifi') || lower.includes('internet')) return <Wifi className="w-5 h-5 text-indigo-500" />;
    if (lower.includes('food') || lower.includes('meal') || lower.includes('mess')) return <UtensilsCrossed className="w-5 h-5 text-indigo-500" />;
    if (lower.includes('gym') || lower.includes('fitness')) return <Dumbbell className="w-5 h-5 text-indigo-500" />;
    if (lower.includes('ac') || lower.includes('cooler')) return <Wind className="w-5 h-5 text-indigo-500" />;
    if (lower.includes('water') || lower.includes('ro')) return <Droplets className="w-5 h-5 text-indigo-500" />;
    return <Zap className="w-5 h-5 text-indigo-500" />;
  };

  const handleOpenVisitModal = (tab) => {
    setVisitModalTab(tab);
    setShowVisitModal(true);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-black pb-24 transition-colors duration-300">
      <SEO 
        title={`${pg.name} | PG Details`} 
        description={`Detailed information about ${pg.name} located in ${pg.location}. Verify pricing, reviews, amenities, and contact details.`}
        path={`/pg/${pg.id}`}
      />
      
      {/* Header Spacer for Fixed Navbars */}
      <div className="h-24 md:h-28"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Navigation & Actions Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <button 
            onClick={() => navigate(-1)} 
            className="flex items-center gap-2 text-sm font-bold text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors w-fit"
          >
            <ArrowLeft size={16} /> Back to listings
          </button>
          
          <div className="flex items-center gap-3">
            {/* Compare Button */}
            <button
              onClick={() => {
                if (inComparison) {
                  removeFromComparison(pg.id);
                } else if (!isMaxReached()) {
                  addToComparison(pg);
                }
              }}
              disabled={!inComparison && isMaxReached()}
              className={`flex items-center gap-2 px-4 py-2 text-sm font-bold rounded-xl border transition-all duration-200 ${
                inComparison 
                  ? "bg-indigo-600 border-indigo-600 text-white" 
                  : "bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300 hover:border-indigo-600 dark:hover:border-indigo-500 hover:text-indigo-600"
              } ${!inComparison && isMaxReached() ? "opacity-50 cursor-not-allowed" : ""}`}
            >
              <GitCompare size={16} />
              {inComparison ? "In Comparison" : "Compare Stay"}
            </button>

            {/* Favorite Button */}
            <button
              onClick={() => toggleSave(pg.id)}
              className={`flex items-center gap-2 px-4 py-2 text-sm font-bold rounded-xl border transition-all duration-200 ${
                saved 
                  ? "bg-orange-500/10 border-orange-500/30 text-orange-600 dark:text-orange-400" 
                  : "bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300 hover:border-orange-500 dark:hover:border-orange-500 hover:text-orange-500"
              }`}
            >
              <Heart size={16} className={saved ? "fill-orange-500 text-orange-500" : ""} />
              {saved ? "Saved" : "Save Listing"}
            </button>
          </div>
        </div>

        {/* PG Image & Banner Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Cover image (70% width) */}
          <div className="lg:col-span-2 relative h-[320px] sm:h-[450px] rounded-3xl overflow-hidden shadow-md group border border-gray-200 dark:border-gray-800">
            <PGImage 
              src={pg.image} 
              alt={pg.name}
              className="group-hover:scale-[1.02] transition-transform duration-700"
              aspectRatio="aspect-auto"
            />
            {/* Dark overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/30 to-transparent"></div>
            
            {/* Preferred Student Stay overlay badge */}
            <div className="absolute top-6 left-6 bg-amber-600 text-white text-xs sm:text-sm font-extrabold px-4 py-1.5 rounded-full shadow-lg flex items-center gap-1.5">
              <Star size={14} className="fill-white text-white" /> Preferred by Students
            </div>
          </div>

          {/* Quick Info Panel (30% width) */}
          <div className="bg-white dark:bg-gray-900 p-6 rounded-3xl border border-gray-200 dark:border-gray-800/80 shadow-md flex flex-col justify-between">
            <div className="space-y-4">
              <div>
                <span className={`inline-block text-[10px] font-extrabold tracking-wider uppercase px-3 py-1 rounded-full shadow-sm mb-2 ${
                  pg.gender?.toLowerCase() === 'girls' 
                    ? 'bg-rose-500 text-white' 
                    : pg.gender?.toLowerCase() === 'boys'
                      ? 'bg-blue-500 text-white'
                      : 'bg-indigo-600 text-white'
                }`}>
                  {pg.gender || 'Unisex'} Only
                </span>
                <h1 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white tracking-tight leading-tight mb-2">
                  {pg.name}
                </h1>
                <p className="text-gray-500 dark:text-gray-400 text-sm flex items-center gap-1">
                  <MapPin className="w-4 h-4 shrink-0 text-indigo-500" />
                  {pg.location}
                </p>
              </div>

              {/* Status and Verification */}
              <div className="flex items-center gap-3 p-4 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30 rounded-2xl">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <div>
                  <h4 className="text-sm font-bold text-emerald-900 dark:text-emerald-300">Verified Stay</h4>
                  <p className="text-xs text-emerald-700 dark:text-emerald-400">This property was physically verified by a PG-VERIF inspection team.</p>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-400 mb-0.5">Contact Host</p>
                <p className="text-sm font-bold text-gray-800 dark:text-gray-200">Owner Managed</p>
              </div>
              <button 
                onClick={() => handleOpenVisitModal('callback')}
                className="p-3 bg-indigo-50 hover:bg-indigo-100 dark:bg-gray-800 dark:hover:bg-gray-700 text-indigo-600 dark:text-indigo-400 rounded-full transition-colors"
                title="Request Call"
              >
                <Phone className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Main Content Details Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column - Detail specs (66% width on desktop) */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Overview / About */}
            <div className="bg-white dark:bg-gray-900 p-6 sm:p-8 rounded-3xl border border-gray-200 dark:border-gray-800/80 shadow-sm">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">About the Property</h2>
              <p className="text-gray-600 dark:text-gray-300 text-sm sm:text-base leading-relaxed">
                Welcome to {pg.name}, a premium, fully-managed living accommodation designed for students and working professionals. 
                Located in a secure neighborhood in {pg.location}, the PG features modern design, top-tier amenities, and professional daily housekeeping.
                With curated menus and safety-first protocols, this property guarantees a seamless and comfortable stay experience.
              </p>
            </div>

            {/* Amenities Section */}
            {pg.amenities && pg.amenities.length > 0 && (
              <div className="bg-white dark:bg-gray-900 p-6 sm:p-8 rounded-3xl border border-gray-200 dark:border-gray-800/80 shadow-sm">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Offered Amenities</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {pg.amenities.map((amenity, idx) => (
                    <div 
                      key={idx}
                      className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-800/40 rounded-2xl border border-gray-100 dark:border-gray-800/40 hover:border-indigo-500/30 transition-colors"
                    >
                      <div className="p-2.5 bg-indigo-50 dark:bg-gray-800 rounded-xl">
                        {getAmenityIcon(amenity)}
                      </div>
                      <span className="text-sm font-bold text-gray-700 dark:text-gray-300">{amenity}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Maps & Neighborhood Details */}
            <div className="bg-white dark:bg-gray-900 p-6 sm:p-8 rounded-3xl border border-gray-200 dark:border-gray-800/80 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">Location Map</h2>
                  <p className="text-xs text-gray-500 mt-1">Easily find your way or direct your drivers to the hostel location.</p>
                </div>
                <button
                  onClick={() => {
                    if (pg.locationCoords?.lat && pg.locationCoords?.lng) {
                      window.open(`https://www.google.com/maps/dir/?api=1&destination=${pg.locationCoords.lat},${pg.locationCoords.lng}`, '_blank');
                    } else {
                      window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(pg.location)}`, '_blank');
                    }
                  }}
                  className="px-4 py-2 border border-gray-200 dark:border-gray-800 hover:border-indigo-600 text-gray-700 dark:text-gray-300 hover:text-indigo-600 font-bold text-sm rounded-xl transition-all flex items-center justify-center gap-2"
                >
                  <MapPin className="w-4 h-4 text-indigo-500" />
                  Get External Directions
                </button>
              </div>
              <div className="h-[320px] w-full rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-850">
                <MapComponent pgs={[pg]} activePgId={pg.id} />
              </div>
            </div>

            {/* Ratings & Reviews Section */}
            <div className="bg-white dark:bg-gray-900 p-6 sm:p-8 rounded-3xl border border-gray-200 dark:border-gray-800/80 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-6 border-b border-gray-100 dark:border-gray-800">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">Resident Reviews</h2>
                  <p className="text-xs text-gray-500 mt-1">Read honest feedback shared by verified former and current residents.</p>
                </div>
                <button
                  onClick={() => setShowReviewModal(true)}
                  className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/20"
                >
                  <MessageSquare className="w-4 h-4" />
                  Write Review
                </button>
              </div>

              {/* Rating Summary Card */}
              {pg.ratings && pg.ratings.totalReviews > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 p-6 bg-gray-50 dark:bg-gray-800/25 border border-gray-100 dark:border-gray-800 rounded-3xl mb-8">
                  {/* Avg Score */}
                  <div className="flex flex-col items-center justify-center text-center sm:border-r border-gray-200 dark:border-gray-800 py-2">
                    <p className="text-5xl font-black text-gray-900 dark:text-white mb-2">
                      {pg.ratings.average.toFixed(1)}
                    </p>
                    <StarRating rating={pg.ratings.average} size={18} />
                    <p className="text-gray-400 text-xs mt-2 font-medium">
                      Based on {pg.ratings.totalReviews} student review{pg.ratings.totalReviews !== 1 ? 's' : ''}
                    </p>
                  </div>

                  {/* Rating Progress Bars */}
                  <div className="sm:col-span-2 flex flex-col justify-center">
                    {formatRatingBreakdown(pg.ratings.breakdown, pg.ratings.totalReviews).map(({ rating, percentage }) => (
                      <div key={rating} className="flex items-center gap-3 mb-2 last:mb-0">
                        <span className="text-gray-500 dark:text-gray-400 text-xs font-bold w-6">{rating}★</span>
                        <div className="flex-1 h-2 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-yellow-500 rounded-full transition-all duration-300"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                        <span className="text-gray-450 dark:text-gray-550 text-[10px] font-semibold w-10 text-right">{percentage.toFixed(0)}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-12 bg-gray-50 dark:bg-gray-800/20 rounded-3xl border border-dashed border-gray-200 dark:border-gray-800 mb-8">
                  <Star className="w-12 h-12 text-gray-300 dark:text-gray-700 mx-auto mb-3" />
                  <p className="text-gray-650 dark:text-gray-450 font-bold mb-4">No reviews recorded yet</p>
                  <button
                    onClick={() => setShowReviewModal(true)}
                    className="px-5 py-2 border border-indigo-600 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded-xl font-bold text-sm transition-all"
                  >
                    Be the first to rate
                  </button>
                </div>
              )}

              {/* Reviews List */}
              <ReviewsList pgId={pg.id} />
            </div>

          </div>

          {/* Right Column - Sticky Sidebar Card (33% width on desktop) */}
          <div className="space-y-6">
            
            {/* Sticky Card Wrapper */}
            <div className="lg:sticky lg:top-28 bg-white dark:bg-gray-900 p-6 rounded-3xl border border-gray-200 dark:border-gray-800/80 shadow-md space-y-6">
              
              <div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <IndianRupee className="w-5 h-5 text-indigo-500" />
                  Available Sharing & Rent
                </h3>
                {getPricingDisplay()}
              </div>

              {/* CTA Booking Triggers */}
              <div className="space-y-3 pt-4 border-t border-gray-150 dark:border-gray-850">
                <button
                  onClick={() => handleOpenVisitModal('visit')}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3.5 px-4 rounded-xl transition-all shadow-lg shadow-indigo-500/20 active:scale-98 flex items-center justify-center gap-2"
                >
                  <Calendar className="w-4 h-4" />
                  Schedule Site Visit
                </button>
                
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => handleOpenVisitModal('callback')}
                    className="py-3 px-3 border border-indigo-600 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 text-xs sm:text-sm font-bold rounded-xl transition-all text-center"
                  >
                    Request Callback
                  </button>
                  <button
                    onClick={() => setShowComplaintModal(true)}
                    className="py-3 px-3 border border-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 text-red-650 dark:text-red-400 text-xs sm:text-sm font-bold rounded-xl transition-all text-center flex items-center justify-center gap-1"
                  >
                    <AlertCircle className="w-3.5 h-3.5" />
                    File Complaint
                  </button>
                </div>
              </div>

              {/* Safe Inspection Disclaimer */}
              <div className="text-[10px] text-gray-450 dark:text-gray-500 text-center leading-relaxed">
                * Rents mentioned are initial rates and subject to occupancy changes. Electricity bills and deposit conditions are governed strictly as per landlord norms.
              </div>

            </div>

          </div>

        </div>

      </div>

      {/* Booking/Visit Modal */}
      <ScheduleVisitModal 
        isOpen={showVisitModal} 
        onClose={() => setShowVisitModal(false)} 
        pgName={pg.name}
        initialTab={visitModalTab}
      />

      {/* Review Modal */}
      <ReviewModal
        isOpen={showReviewModal}
        onClose={() => setShowReviewModal(false)}
        pg={pg}
      />

      {/* Complaint Modal */}
      <ComplaintModal
        isOpen={showComplaintModal}
        onClose={() => setShowComplaintModal(false)}
        pgId={pg.id}
        pgName={pg.name}
      />
    </div>
  );
};

export default PGDetailsPage;
