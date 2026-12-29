import React from 'react';
import Hero from '../components/Hero';
import TrustStats from '../components/TrustStats';
import HowItWorks from '../components/HowItWorks';
import FeaturedPGs from '../components/FeaturedPGs';
import WhyChooseUs from '../components/WhyChooseUs';
import ComplaintTransparency from '../components/ComplaintTransparency';
import RoommateMatchingPreview from '../components/RoommateMatchingPreview';
import OwnerCTA from '../components/OwnerCTA';
import SEO from '../components/SEO';

const Home = () => {
  return (
    <div className="bg-white min-h-screen">
      <SEO 
        title="Verified PG Accommodations & Flatmates" 
        description="Find verified paying guest (PG) accommodations, hostels, and compatible flatmates with transparent pricing, active dispute logs, and zero brokerage."
        path="/"
      />
      
      {/* 1. Hero Section with Search + Map Preview */}
      <Hero />
      
      {/* 2. Trust Statistics Section */}
      <TrustStats />
      
      {/* 3. How It Works Walkthrough */}
      <HowItWorks />
      
      {/* 4. Featured Verified PG Listings (Airbnb Style) */}
      <FeaturedPGs />
      
      {/* 5. Why PG-VERIF is Different Comparison Table */}
      <WhyChooseUs />
      
      {/* 6. Complaint Transparency Logs Panel */}
      <ComplaintTransparency />
      
      {/* 7. Roommate Compatibility Matching Previews */}
      <RoommateMatchingPreview />
      
      {/* 8. PG Owner CTA Onboarding */}
      <OwnerCTA />
    </div>
  );
};

export default Home;
