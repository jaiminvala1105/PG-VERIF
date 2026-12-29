import React from 'react';
import { Search, Sparkles, Sliders, Users, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';

const HowItWorks = () => {
  const steps = [
    {
      id: "01",
      icon: <Search className="w-6 h-6 text-indigo-600" />,
      title: "Explore Verified PGs",
      description: "Browse properties verified on-site by admins. No generic placeholders or fake listings."
    },
    {
      id: "02",
      icon: <Sliders className="w-6 h-6 text-indigo-600" />,
      title: "Compare Side-by-Side",
      description: "Inspect multi-tier AC/Non-AC pricing and download comprehensive PDF comparisons."
    },
    {
      id: "03",
      icon: <Users className="w-6 h-6 text-indigo-600" />,
      title: "Pair & Settle In",
      description: "Check flatmate lifestyle compatibilities and file tracking complaints if issues arise."
    }
  ];

  return (
    <section className="bg-slate-50 py-16 px-4 border-b border-neutral-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
          <h2 className="text-3xl md:text-4xl font-black text-neutral-900 tracking-tight">
            How PG-VERIF works
          </h2>
          <p className="text-neutral-500 text-sm sm:text-base">
            We've simplified the entire Paying Guest journey in three clear, practical steps.
          </p>
        </div>

        {/* Steps Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          {steps.map((step, idx) => (
            <motion.div
              key={step.id}
              className="relative flex flex-col items-center md:items-start text-center md:text-left bg-white p-6 sm:p-8 rounded-3xl border border-neutral-200/50 shadow-sm group hover:shadow-md hover:-translate-y-1 transition-all duration-300"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.15 }}
            >
              {/* Step Pill */}
              <span className="text-[10px] bg-indigo-50 text-indigo-600 font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider mb-6">
                Step {step.id}
              </span>

              {/* Icon Bubble */}
              <div className="p-4 bg-indigo-50/50 rounded-2xl text-indigo-600 mb-6 shrink-0 group-hover:scale-105 transition-transform">
                {step.icon}
              </div>

              <h3 className="text-base sm:text-lg font-bold text-neutral-800 mb-3 group-hover:text-indigo-600 transition-colors">
                {step.title}
              </h3>
              
              <p className="text-neutral-500 text-xs sm:text-sm leading-relaxed">
                {step.description}
              </p>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
};

export default HowItWorks;
