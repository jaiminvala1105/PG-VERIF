import React from 'react';
import { Building, CheckCircle2, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

const OwnerCTA = () => {
  const navigate = useNavigate();

  const benefits = [
    "Zero Brokerage & Zero Commissions",
    "On-site verification badge to build trust",
    "Dashboard access to track listings & bookings",
    "Real-time roommate matching inquiries"
  ];

  return (
    <section className="bg-white py-16 px-4">
      <div className="max-w-5xl mx-auto">
        <motion.div 
          className="relative bg-gradient-to-br from-indigo-900 to-indigo-950 rounded-[2.5rem] p-8 sm:p-12 overflow-hidden shadow-xl text-left text-white"
          initial={{ opacity: 0, scale: 0.98 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          {/* Subtle background circles for depth */}
          <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-indigo-800/20 rounded-full blur-3xl pointer-events-none -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-indigo-500/10 rounded-full blur-3xl pointer-events-none translate-y-1/2 -translate-x-1/2" />

          <div className="relative z-10 grid md:grid-cols-12 gap-8 items-center">
            
            {/* Left text content (Grid span 7) */}
            <div className="md:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-800/40 border border-indigo-700/50 rounded-full">
                <Building className="w-3.5 h-3.5 text-indigo-300" />
                <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-indigo-200">For Property Owners</span>
              </div>
              
              <h2 className="text-3xl sm:text-4xl font-black leading-tight tracking-tight">
                Multiply your bookings <br />
                <span className="text-indigo-300">with zero commission.</span>
              </h2>
              
              <p className="text-sm sm:text-base text-indigo-100/80 leading-relaxed max-w-md">
                List your PG accommodation, get audited by administrators, and receive booking leads directly on your dashboard.
              </p>

              {/* Check features */}
              <ul className="space-y-2.5 text-xs sm:text-sm text-indigo-100">
                {benefits.map((benefit, index) => (
                  <li key={index} className="flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Right Action side (Grid span 5) */}
            <div className="md:col-span-5 flex flex-col items-center md:items-end justify-center">
              <button
                onClick={() => navigate('/list-your-pg')}
                className="group relative inline-flex items-center justify-center px-8 py-4 text-sm font-bold text-indigo-900 bg-white hover:bg-neutral-50 rounded-full transition-all duration-300 shadow-xl hover:shadow-white/10 active:scale-95 whitespace-nowrap"
              >
                List Your PG Now
                <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-0.5 transition-transform text-indigo-900" />
              </button>
              
              <p className="text-[10px] text-indigo-300/80 mt-3 font-semibold">
                Takes less than 5 minutes to create an account
              </p>
            </div>

          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default OwnerCTA;
