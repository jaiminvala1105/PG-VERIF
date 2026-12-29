import React from 'react';
import { User, Heart, Percent, Briefcase, MapPin, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

const RoommateMatchingPreview = () => {
  const navigate = useNavigate();

  const roommates = [
    {
      id: 1,
      name: "Amit Sharma",
      age: 22,
      gender: "Male",
      occupation: "Software Engineer Intern",
      budget: "₹8,000 - ₹12,000",
      compatibilityScore: 96,
      avatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=300",
      locations: ["Koramangala", "Indiranagar"],
      tags: ["Vegetarian", "Non-Smoker", "Early Bird", "Tech Lover"]
    },
    {
      id: 2,
      name: "Sneha Patel",
      age: 21,
      gender: "Female",
      occupation: "Medical Student",
      budget: "₹10,000 - ₹15,000",
      compatibilityScore: 93,
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300",
      locations: ["Talwandi", "Indra Vihar"],
      tags: ["Vegetarian", "Non-Smoker", "Night Owl", "Studious"]
    },
    {
      id: 3,
      name: "Rohan Verma",
      age: 23,
      gender: "Male",
      occupation: "Management Trainee",
      budget: "₹7,000 - ₹10,000",
      compatibilityScore: 89,
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300",
      locations: ["Pune City", "Viman Nagar"],
      tags: ["Co-ed Friendly", "Pet Lover", "Night Owl", "Gym Goer"]
    }
  ];

  return (
    <section className="bg-slate-50 py-16 px-4 border-b border-neutral-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-12 gap-4">
          <div className="text-left space-y-3">
            <h2 className="text-3xl md:text-4xl font-black text-neutral-900 tracking-tight">
              Compatible roommates matched
            </h2>
            <p className="text-neutral-500 text-sm sm:text-base">
              Don't settle for random flatmates. Filter roommate cards by budget, lifestyle options, and compatibility ratios.
            </p>
          </div>
          
          <button 
            onClick={() => navigate('/find-roommates')}
            className="flex items-center gap-1.5 text-sm font-bold text-indigo-600 hover:text-indigo-700 transition-colors group shrink-0"
          >
            Match flatmates now
            <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>

        {/* Roommate Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {roommates.map((person, idx) => (
            <motion.div
              key={person.id}
              className="bg-white border border-neutral-200/50 rounded-[2rem] overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 text-left flex flex-col justify-between h-full group"
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: idx * 0.1 }}
            >
              <div>
                {/* Profile Image & Header Overlays */}
                <div className="relative aspect-[4/3] bg-gradient-to-br from-indigo-100 to-indigo-50 overflow-hidden">
                  <img 
                    src={person.avatar} 
                    alt={person.name} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  
                  {/* Compatibility Rating Score Bubble */}
                  <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-md rounded-full px-3 py-1 shadow-md border border-neutral-200/60 text-indigo-600 font-extrabold text-xs flex items-center gap-1">
                    <Percent size={12} className="stroke-indigo-600" />
                    <span>{person.compatibilityScore}% Match</span>
                  </div>

                  <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-neutral-950/80 via-neutral-900/40 to-transparent p-5">
                    <h3 className="text-base sm:text-lg font-bold text-white leading-tight">{person.name}</h3>
                    <p className="text-white/80 text-[10px] sm:text-xs font-semibold mt-0.5">{person.age} Yrs • {person.gender}</p>
                  </div>
                </div>

                {/* Profile Info Details */}
                <div className="p-6 space-y-4">
                  {/* Occupation */}
                  <div className="flex items-center gap-2 text-neutral-600 text-xs font-semibold">
                    <Briefcase size={14} className="text-neutral-400 shrink-0" />
                    <span>{person.occupation}</span>
                  </div>

                  {/* Locations */}
                  <div className="flex items-start gap-2 text-neutral-600 text-xs font-semibold">
                    <MapPin size={14} className="text-neutral-400 shrink-0 mt-0.5" />
                    <div className="flex flex-wrap gap-1">
                      {person.locations.map((loc, index) => (
                        <span 
                          key={index}
                          className="text-[9px] bg-neutral-50 text-neutral-500 font-black px-2 py-0.5 rounded border border-neutral-200/60"
                        >
                          {loc}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Lifestyle chips */}
                  <div className="flex flex-wrap gap-1 pt-1">
                    {person.tags.map((tag, index) => (
                      <span 
                        key={index}
                        className="text-[9px] bg-indigo-50 text-indigo-600 font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                </div>
              </div>

              {/* Action Trigger */}
              <div className="px-6 pb-6 mt-auto">
                <button 
                  onClick={() => navigate('/find-roommates')}
                  className="w-full bg-neutral-50 hover:bg-neutral-100 border border-neutral-200 text-neutral-800 text-xs font-bold py-3.5 rounded-xl shadow-sm transition-all hover:scale-[1.01] active:scale-95 cursor-pointer text-center block"
                >
                  View Profile & Settle
                </button>
              </div>

            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
};

export default RoommateMatchingPreview;
