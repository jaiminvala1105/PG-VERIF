import React from 'react';
import { ShieldAlert, CheckCircle2, Clock, ShieldCheck, ArrowRight, ArrowUpRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

const ComplaintTransparency = () => {
  const navigate = useNavigate();

  const complianceSteps = [
    {
      phase: "Phase 01",
      title: "Ticket Lodged",
      description: "Tenants log issues directly with photo evidence. Auto-notifies owner dashboard.",
      badge: "Instant SLA"
    },
    {
      phase: "Phase 02",
      title: "Owner Response",
      description: "Owners must acknowledge and schedule fix details within standard limits.",
      badge: "Under 4 Hours"
    },
    {
      phase: "Phase 03",
      title: "Audited Resolution",
      description: "Repair is resolved on-site and verified by tenant confirmation status.",
      badge: "Under 12 Hours"
    },
    {
      phase: "Phase 04",
      title: "Compliance Review",
      description: "Unresolved issues get escalated to PG-VERIF admins for active resolution.",
      badge: "Guaranteed SLA"
    }
  ];

  return (
    <section className="bg-white py-20 px-4">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-red-50 text-red-600 rounded-full text-xs font-bold uppercase tracking-wider">
            <ShieldAlert size={14} />
            Active Dispute Resolution
          </div>
          <h2 className="text-3xl md:text-5xl font-black text-neutral-900 tracking-tight leading-tight">
            Transparent compliance logs
          </h2>
          <p className="text-neutral-500 text-sm sm:text-base max-w-xl mx-auto">
            We hold owners accountable. Our platform monitors maintenance resolution speeds and enforces strict SLAs to protect tenant comfort.
          </p>
        </div>

        {/* Dashboard Metrics Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-4xl mx-auto mb-16">
          <div className="bg-slate-50 p-6 rounded-3xl border border-neutral-100/80 flex items-center gap-4 text-left shadow-sm">
            <div className="p-3.5 bg-emerald-50 text-emerald-600 rounded-2xl">
              <CheckCircle2 size={24} />
            </div>
            <div>
              <p className="text-2xl font-black text-neutral-900">100%</p>
              <p className="text-xs text-neutral-400 font-bold tracking-wide uppercase mt-0.5">SLA Compliance Rate</p>
            </div>
          </div>
          
          <div className="bg-slate-50 p-6 rounded-3xl border border-neutral-100/80 flex items-center gap-4 text-left shadow-sm">
            <div className="p-3.5 bg-indigo-50 text-indigo-600 rounded-2xl">
              <Clock size={24} />
            </div>
            <div>
              <p className="text-2xl font-black text-neutral-900">12.4 Hours</p>
              <p className="text-xs text-neutral-400 font-bold tracking-wide uppercase mt-0.5">Avg. Resolution Speed</p>
            </div>
          </div>
          
          <div className="bg-slate-50 p-6 rounded-3xl border border-neutral-100/80 flex items-center gap-4 text-left shadow-sm">
            <div className="p-3.5 bg-indigo-50 text-indigo-600 rounded-2xl">
              <ShieldCheck size={24} />
            </div>
            <div>
              <p className="text-2xl font-black text-neutral-900">₹0 Costs</p>
              <p className="text-xs text-neutral-400 font-bold tracking-wide uppercase mt-0.5">Filing & Escrow Fee</p>
            </div>
          </div>
        </div>

        {/* Compliance Roadmap Pipeline */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 max-w-6xl mx-auto text-left">
          {complianceSteps.map((step, idx) => (
            <motion.div
              key={idx}
              className="bg-white border border-neutral-200/60 hover:border-neutral-300 rounded-3xl p-6 shadow-sm flex flex-col justify-between hover:shadow-md transition-all duration-300 relative group"
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: idx * 0.1 }}
            >
              <div className="space-y-4">
                {/* Phase identifier and timing badge */}
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-black text-neutral-400">
                    {step.phase}
                  </span>
                  <span className="text-[9px] bg-indigo-50 text-indigo-600 font-extrabold px-2 py-0.5 rounded shadow-sm border border-indigo-100/50 uppercase tracking-wide">
                    {step.badge}
                  </span>
                </div>

                <div className="space-y-2">
                  <h3 className="text-base font-bold text-neutral-800 group-hover:text-indigo-600 transition-colors">
                    {step.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-neutral-500 leading-relaxed font-medium">
                    {step.description}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Dynamic Navigation button */}
        <div className="mt-12 text-center">
          <button 
            onClick={() => navigate('/my-complaints')}
            className="inline-flex items-center gap-2 text-sm font-bold text-indigo-600 hover:text-indigo-700 transition-colors group cursor-pointer"
          >
            Monitor live dispute logs
            <ArrowUpRight size={16} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </button>
        </div>

      </div>
    </section>
  );
};

export default ComplaintTransparency;
