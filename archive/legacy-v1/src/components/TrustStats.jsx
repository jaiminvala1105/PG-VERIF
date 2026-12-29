import React from 'react';
import { Home, ShieldCheck, Clock, Star } from 'lucide-react';
import { motion } from 'framer-motion';

const TrustStats = () => {
  const stats = [
    {
      id: 1,
      icon: <Home className="w-5 h-5 text-indigo-600" />,
      value: "2,500+",
      label: "Verified PGs listed"
    },
    {
      id: 2,
      icon: <ShieldCheck className="w-5 h-5 text-indigo-600" />,
      value: "12,000+",
      label: "Happy tenants matched"
    },
    {
      id: 3,
      icon: <Clock className="w-5 h-5 text-indigo-600" />,
      value: "< 24 Hours",
      label: "Avg. complaint resolution"
    },
    {
      id: 4,
      icon: <Star className="w-5 h-5 text-indigo-600" />,
      value: "4.8 / 5.0",
      label: "Average user review rating"
    }
  ];

  return (
    <div className="bg-white py-10 border-y border-neutral-100 relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12">
          {stats.map((stat, idx) => (
            <motion.div
              key={stat.id}
              className={`flex flex-col sm:flex-row items-center text-center sm:text-left gap-3.5 ${
                idx !== 0 ? 'lg:border-l lg:border-neutral-100 lg:pl-10' : ''
              }`}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: idx * 0.1 }}
            >
              {/* Icon Bubble */}
              <div className="p-3 bg-indigo-50 rounded-2xl text-indigo-600 shrink-0">
                {stat.icon}
              </div>
              
              <div>
                <p className="text-2xl sm:text-3xl font-black text-neutral-900 leading-none">
                  {stat.value}
                </p>
                <p className="text-xs text-neutral-400 font-semibold mt-1">
                  {stat.label}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TrustStats;
