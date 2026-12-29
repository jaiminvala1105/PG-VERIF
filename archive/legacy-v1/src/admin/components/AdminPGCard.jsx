import React, { useState } from 'react';
import { CheckCircle, Trash2, Edit, MapPin, ChevronDown, ChevronUp } from 'lucide-react';
import PGImage from '../../components/PGImage.jsx';

const getStartingPrice = (pricing, legacyPrice) => {
  if (!pricing) {
    return legacyPrice ? legacyPrice.toString() : "0"; 
  }
  
  const prices = [];
  if (pricing.ac) Object.values(pricing.ac).forEach(p => p && prices.push(parseFloat(p)));
  if (pricing.nonAc) Object.values(pricing.nonAc).forEach(p => p && prices.push(parseFloat(p)));
  
  if (prices.length === 0) return "N/A";
  
  const minPrice = Math.min(...prices);
  return minPrice.toLocaleString('en-IN');
};

const PricingTable = ({ pricing }) => {
  if (!pricing) return null;
  
  return (
    <div className="mt-4 bg-slate-50 rounded-2xl p-4 text-xs border border-neutral-200/60 animate-in fade-in slide-in-from-top-1 duration-200">
      <div className="grid grid-cols-3 gap-2 mb-2 pb-2 border-b border-neutral-200/60 font-bold text-neutral-800">
        <div className="text-left">Sharing</div>
        <div className="text-center">AC</div>
        <div className="text-right">Non-AC</div>
      </div>
      {['sharing2', 'sharing3', 'sharing4'].map((key) => (
        <div key={key} className="grid grid-cols-3 gap-2 py-1 text-neutral-500 font-medium">
          <div className="text-left capitalize">{key.replace('sharing', '')}-sharing</div>
          <div className="text-center font-bold text-emerald-600">
            {pricing.ac?.[key] ? `₹${pricing.ac[key]}` : '-'}
          </div>
          <div className="text-right font-bold text-neutral-700">
            {pricing.nonAc?.[key] ? `₹${pricing.nonAc[key]}` : '-'}
          </div>
        </div>
      ))}
    </div>
  );
};

const AdminPGCard = ({ pg, onEdit, onDelete, onVerify }) => {
  const [showAllAmenities, setShowAllAmenities] = useState(false);
  const [showPricing, setShowPricing] = useState(false);

  const visibleAmenities = showAllAmenities ? pg.amenities : pg.amenities?.slice(0, 3);
  const remainingCount = pg.amenities ? pg.amenities.length - 3 : 0;
  const startPrice = getStartingPrice(pg.pricing, pg.price);

  return (
    <div className="group bg-white border border-neutral-200/60 hover:border-indigo-500/50 rounded-3xl overflow-hidden flex flex-col transition-all duration-300 hover:shadow-md text-left">
      
      {/* Image Area */}
      <div className="relative aspect-[4/3] overflow-hidden bg-neutral-100 shrink-0">
        <PGImage
          src={pg.image}
          alt={pg.name}
          className="group-hover:scale-102 transition-transform duration-500"
          aspectRatio="aspect-auto"
        />
        
        {/* Verification Status Badge overlay */}
        <div className="absolute top-4 right-4 z-10 select-none">
          {pg.status === 'verified' ? (
            <span className="bg-emerald-500 text-white text-[10px] px-3 py-1.5 rounded-full font-bold shadow-md shadow-emerald-500/10 flex items-center gap-1">
              <CheckCircle size={12} className="stroke-[3]" /> VERIFIED
            </span>
          ) : (
            <span className="bg-amber-500 text-white text-[10px] px-3 py-1.5 rounded-full font-bold shadow-md shadow-amber-500/10 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" /> PENDING
            </span>
          )}
        </div>
      </div>

      {/* Content Area */}
      <div className="p-6 flex-grow flex flex-col justify-between">
        <div className="space-y-4">
          
          {/* Card Title & Location */}
          <div className="space-y-1">
            <h3 className="text-base sm:text-lg font-bold text-neutral-800 line-clamp-1 group-hover:text-indigo-600 transition-colors" title={pg.name}>
              {pg.name || 'Unnamed PG'}
            </h3>
            
            <div className="flex items-start gap-1.5 text-neutral-400 text-xs font-semibold">
              <MapPin size={14} className="mt-0.5 text-indigo-500 shrink-0" />
              <span className="line-clamp-2 leading-relaxed">{pg.location || 'No address details provided'}</span>
            </div>
          </div>

          {/* Pricing Info */}
          <div className="space-y-2">
            <div className="flex items-baseline gap-1 text-neutral-500">
              <span className="text-[10px] font-bold uppercase tracking-wide mr-1">Starts</span>
              <span className="text-xl sm:text-2xl font-black text-neutral-900 tracking-tight">
                ₹{startPrice}
              </span>
              <span className="text-xs font-medium">/mo</span>
            </div>

            {pg.pricing && (
              <button 
                onClick={(e) => { e.stopPropagation(); setShowPricing(!showPricing); }}
                className="flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-700 font-bold transition-colors"
              >
                <span>{showPricing ? 'Hide Pricing Plan' : 'View Room Pricing'}</span>
                {showPricing ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
              </button>
            )}

            <div className={`overflow-hidden transition-all duration-300 ${showPricing ? 'max-h-48 opacity-100' : 'max-h-0 opacity-0'}`}>
               <PricingTable pricing={pg.pricing} />
            </div>
          </div>

          {/* Amenities tags */}
          <div className="flex flex-wrap gap-1.5 min-h-[26px]">
            {visibleAmenities && visibleAmenities.map((amenity, index) => (
              <span 
                key={index} 
                className="text-[10px] font-bold bg-slate-50 text-neutral-500 px-2 py-0.5 rounded-md border border-neutral-200/50"
              >
                {amenity}
              </span>
            ))}
            {pg.amenities && pg.amenities.length > 3 && (
              <button 
                onClick={(e) => { e.stopPropagation(); setShowAllAmenities(!showAllAmenities); }}
                className="text-[10px] font-bold bg-neutral-100 hover:bg-neutral-200 text-neutral-500 px-2 py-0.5 rounded-md transition-colors"
              >
                {showAllAmenities ? "Show Less" : `+${remainingCount} more`}
              </button>
            )}
          </div>

        </div>

        {/* Actions Footer */}
        <div className="mt-6 pt-4 border-t border-neutral-100 flex justify-between items-center select-none">
          <div className="flex gap-2">
            {pg.status !== 'verified' && (
              <button 
                onClick={(e) => onVerify(pg.id, e)}
                className="flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 rounded-xl text-xs font-bold transition-all shadow-sm shadow-emerald-100 border border-emerald-100"
              >
                <CheckCircle size={14} className="stroke-[2.5]" /> Verify PG
              </button>
            )}
          </div>
          
          <div className="flex gap-1.5 ml-auto">
            <button
              onClick={() => onEdit(pg)}
              className="p-2 text-neutral-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all border border-transparent hover:border-indigo-100"
              aria-label="Edit PG Details"
            >
              <Edit size={16} aria-hidden="true" />
            </button>
            <button
              onClick={(e) => onDelete(pg.id, e)}
              className="p-2 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all border border-transparent hover:border-red-100"
              aria-label="Delete PG Listing"
            >
              <Trash2 size={16} aria-hidden="true" />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default AdminPGCard;
