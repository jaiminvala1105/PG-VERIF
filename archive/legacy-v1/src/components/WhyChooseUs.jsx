import React from 'react';
import { Check, X, Shield, ArrowRight, Info } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

const WhyChooseUs = () => {
  const navigate = useNavigate();

  const comparisonRows = [
    {
      feature: "Brokerage Fee",
      pgVerif: "₹0 Commission (Direct Owner Contact)",
      traditional: "1 Month Rent (Heavy Brokerage Charges)",
      success: true
    },
    {
      feature: "Listing Verifications",
      pgVerif: "100% On-site audited by administrators",
      traditional: "Self-Uploaded unverified pictures (Fake/stale listings)",
      success: true
    },
    {
      feature: "Roommate Matching",
      pgVerif: "Compatibility engine (%) matching lifestyle filters",
      traditional: "Random room allocation with zero compatibility checking",
      success: true
    },
    {
      feature: "Complaint Desk",
      pgVerif: "Automated ticket tracking (resolved under 24h avg.)",
      traditional: "No escalation desk (tenants are ignored)",
      success: true
    }
  ];

  return (
    <section className="bg-neutral-50/50 py-16 px-4 border-b border-neutral-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
          <h2 className="text-3xl md:text-4xl font-black text-neutral-900 tracking-tight">
            Why PG-VERIF is different
          </h2>
          <p className="text-neutral-500 text-sm sm:text-base">
            We put security, transparency, and tenant comfort first. See how we contrast against traditional methods.
          </p>
        </div>

        {/* Side-by-Side Comparison Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-5xl mx-auto mb-12">
          {/* PG-VERIF Card */}
          <motion.div 
            className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 border border-neutral-800 shadow-xl shadow-indigo-950/10 flex flex-col justify-between"
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <div>
              <div className="flex items-center gap-2 mb-6 text-indigo-400 font-extrabold text-xs uppercase tracking-wider">
                <Shield className="w-4.5 h-4.5 text-indigo-500" />
                The PG-VERIF Way
              </div>
              <ul className="space-y-6 text-left">
                {comparisonRows.map((row, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <Check className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-bold text-sm text-neutral-300">{row.feature}</h4>
                      <p className="text-sm font-semibold text-white mt-1">{row.pgVerif}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>

          {/* Traditional Portals Card */}
          <motion.div 
            className="bg-white text-neutral-800 rounded-3xl p-6 sm:p-8 border border-neutral-200/80 shadow-md flex flex-col justify-between"
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <div>
              <div className="flex items-center gap-2 mb-6 text-neutral-400 font-extrabold text-xs uppercase tracking-wider">
                <X className="w-4.5 h-4.5 text-neutral-400" />
                Traditional Portals & Brokers
              </div>
              <ul className="space-y-6 text-left">
                {comparisonRows.map((row, idx) => (
                  <li key={idx} className="flex items-start gap-3 opacity-70">
                    <X className="w-5 h-5 text-neutral-300 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-bold text-sm text-neutral-500">{row.feature}</h4>
                      <p className="text-sm text-neutral-600 mt-1">{row.traditional}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        </div>

        {/* Call to Action Bar */}
        <div className="bg-indigo-50 p-5 rounded-3xl border border-neutral-100 max-w-5xl mx-auto text-center flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs sm:text-sm text-neutral-500 font-semibold flex items-center gap-1.5 justify-center">
            <Info className="w-4.5 h-4.5 text-indigo-500 shrink-0" />
            Experience premium paying guest bookings with zero hassle.
          </p>
          <button
            onClick={() => navigate('/pg')}
            className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-5 py-2.5 rounded-xl shadow-sm transition-all hover:scale-[1.02] active:scale-95 flex items-center gap-1 cursor-pointer shrink-0"
          >
            Start Searching Now
            <ArrowRight size={14} />
          </button>
        </div>

      </div>
    </section>
  );
};

export default WhyChooseUs;
