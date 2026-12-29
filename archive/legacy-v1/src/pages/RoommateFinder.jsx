import React, { useEffect, useState, useContext } from 'react';
import { useRoommate } from '../context/RoommateContext';
import { AuthUser } from '../context/AuthuserContext';
import { useNavigate } from 'react-router-dom';
import { User, MapPin, DollarSign, Briefcase, Heart, Search, SlidersHorizontal, Percent } from 'lucide-react';
import SEO from '../components/SEO';

const RoommateFinder = () => {
  const { roommateProfile, allProfiles, loading, fetchAllProfiles, getBestMatches } = useRoommate();
  const { authusers, loading: authLoading } = useContext(AuthUser);
  const navigate = useNavigate();

  const [viewMode, setViewMode] = useState('all'); // 'all' or 'matches'
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    gender: '',
    minBudget: 0,
    maxBudget: 50000,
    occupation: '',
    location: '',
    // Lifestyle filters
    smoker: null, // null = all, true = smoker, false = non-smoker
    vegetarian: null,
    petOwner: null,
    nightOwl: null,
    minAge: 18,
    maxAge: 60,
  });

  useEffect(() => {
    if (authusers?.uid) {
      fetchAllProfiles();
    }
  }, [authusers?.uid]);

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-black flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full" />
          <p className="text-gray-500 font-medium animate-pulse">Initializing Roommate Finder...</p>
        </div>
      </div>
    );
  }

  if (!authusers) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-black flex items-center justify-center px-4">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Login Required</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">Please login to find roommates</p>
          <button
            onClick={() => navigate('/auth/login')}
            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg"
          >
            Login
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-black flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  const displayProfiles = viewMode === 'matches' && roommateProfile ? getBestMatches() : allProfiles;

  // Apply search and filters
  const filteredProfiles = displayProfiles.filter(profile => {
    const matchesSearch = !searchTerm || 
      profile.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      profile.occupation?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesGender = !filters.gender || profile.gender === filters.gender;
    const matchesBudget =
      (!filters.minBudget || (profile.budget?.max || 0) >= filters.minBudget) &&
      (!filters.maxBudget || (profile.budget?.min || 0) <= filters.maxBudget);
    const matchesOccupation = !filters.occupation || 
      profile.occupation?.toLowerCase().includes(filters.occupation.toLowerCase());
    const matchesLocation = !filters.location || 
      (profile.preferredLocations || []).some(loc => 
        loc.toLowerCase().includes(filters.location.toLowerCase())
      );

    const matchesLifestyle = 
      (filters.smoker === null || (profile.lifestyle?.smoker === filters.smoker)) &&
      (filters.vegetarian === null || (profile.lifestyle?.vegetarian === filters.vegetarian)) &&
      (filters.petOwner === null || (profile.lifestyle?.petOwner === filters.petOwner)) &&
      (filters.nightOwl === null || (profile.lifestyle?.nightOwl === filters.nightOwl));

    const matchesAge = 
      (!filters.minAge || profile.age >= filters.minAge) &&
      (!filters.maxAge || profile.age <= filters.maxAge);

    return matchesSearch && matchesGender && matchesBudget && matchesOccupation && matchesLocation && matchesLifestyle && matchesAge;
  });

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-black pb-20 px-4 sm:px-6 lg:px-8 pt-24 md:pt-28">
      <SEO 
        title="Find Roommates" 
        description="Connect with compatible roommates based on lifestyle, budget, and preferences. Start your search for the perfect flatmate today."
        path="/find-roommates"
      />
      <div className="max-w-7xl mx-auto py-12">
        {/* Header */}
        <div className="text-center mb-8">
            <h1 className="text-4xl md:text-5xl font-black text-gray-900 dark:text-white mb-2">
            Find Your <span className="text-indigo-500">Perfect Roommate</span>
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Connect with compatible roommates based on lifestyle and preferences
          </p>
        </div>

        {/* Profile CTA */}
        {!roommateProfile && (
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl p-6 mb-8 text-white">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div>
                <h3 className="text-xl font-bold mb-2">Create Your Profile</h3>
                <p className="text-indigo-100">Get better matches by creating your roommate profile</p>
              </div>
              <button
                onClick={() => navigate('/my-roommate-profile')}
                className="px-6 py-3 bg-white text-indigo-600 font-semibold rounded-lg hover:bg-indigo-50 transition-colors whitespace-nowrap"
              >
                Create Profile
              </button>
            </div>
          </div>
        )}

        {/* View Toggle & Search */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          {/* View Mode Toggle */}
          {roommateProfile && (
            <div className="flex bg-white dark:bg-gray-900 rounded-lg p-1 border border-gray-200 dark:border-gray-700">
              <button
                onClick={() => setViewMode('all')}
                className={`px-4 py-2 rounded-md font-medium transition-colors ${
                  viewMode === 'all'
                    ? 'bg-indigo-600 text-white'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                All Profiles
              </button>
              <button
                onClick={() => setViewMode('matches')}
                className={`px-4 py-2 rounded-md font-medium transition-colors ${
                  viewMode === 'matches'
                    ? 'bg-indigo-600 text-white'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                Best Matches
              </button>
            </div>
          )}

          {/* Search Bar */}
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by name, occupation..."
              className="w-full pl-12 pr-4 py-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none shadow-sm transition-all"
            />
          </div>

          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all shadow-sm border ${
              showFilters 
                ? 'bg-indigo-600 border-indigo-600 text-white' 
                : 'bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50'
            }`}
          >
            <SlidersHorizontal className="w-5 h-5" />
            Filters
          </button>
        </div>

        {/* Advanced Filters Panel */}
        {showFilters && (
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 p-6 mb-8 animate-in fade-in slide-in-from-top-4 duration-300">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Gender */}
              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Gender</label>
                <select
                  value={filters.gender}
                  onChange={(e) => setFilters({...filters, gender: e.target.value})}
                  className="w-full p-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm"
                >
                  <option value="">All Genders</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {/* Age Range */}
              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Age Range</label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    placeholder="Min"
                    value={filters.minAge}
                    onChange={(e) => setFilters({...filters, minAge: parseInt(e.target.value)})}
                    className="w-full p-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm"
                  />
                  <span className="text-gray-400">-</span>
                  <input
                    type="number"
                    placeholder="Max"
                    value={filters.maxAge}
                    onChange={(e) => setFilters({...filters, maxAge: parseInt(e.target.value)})}
                    className="w-full p-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm"
                  />
                </div>
              </div>

              {/* Budget Max */}
              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Max Budget (₹)</label>
                <input
                  type="number"
                  step="1000"
                  value={filters.maxBudget}
                  onChange={(e) => setFilters({...filters, maxBudget: parseInt(e.target.value)})}
                  className="w-full p-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm"
                />
              </div>

              {/* Location */}
              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Location</label>
                <input
                  type="text"
                  placeholder="Area, City..."
                  value={filters.location}
                  onChange={(e) => setFilters({...filters, location: e.target.value})}
                  className="w-full p-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm"
                />
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-gray-100 dark:border-gray-800">
              <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-4">Lifestyle Preferences</label>
              <div className="flex flex-wrap gap-4">
                {[
                  { key: 'smoker', label: 'Non-Smokers Only', invert: true },
                  { key: 'vegetarian', label: 'Vegetarians Only' },
                  { key: 'petOwner', label: 'Pet Friendly' },
                  { key: 'nightOwl', label: 'Night Owls' },
                ].map(({ key, label, invert }) => (
                  <button
                    key={key}
                    onClick={() => setFilters({
                      ...filters, 
                      [key]: filters[key] === null ? (invert ? false : true) : null 
                    })}
                    className={`px-4 py-2 rounded-full text-xs font-bold transition-all border ${
                      filters[key] !== null
                        ? 'bg-indigo-600 border-indigo-600 text-white'
                        : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-indigo-400'
                    }`}
                  >
                    {label}
                  </button>
                ))}
                
                <button
                  onClick={() => setFilters({
                    gender: '', minBudget: 0, maxBudget: 50000, occupation: '', location: '',
                    smoker: null, vegetarian: null, petOwner: null, nightOwl: null, minAge: 18, maxAge: 60
                  })}
                  className="px-4 py-2 text-xs font-bold text-red-500 hover:text-red-600 transition-colors ml-auto"
                >
                  Reset All Filters
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Results Count */}
        <div className="mb-6">
          <p className="text-gray-600 dark:text-gray-400">
            Found <span className="font-bold text-indigo-600">{filteredProfiles.length}</span> profile
            {filteredProfiles.length !== 1 ? 's' : ''}
          </p>
        </div>

        {/* Profiles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProfiles.map(profile => (
            <RoommateCard 
              key={profile.id} 
              profile={profile}
              currentUserProfile={roommateProfile}
              showCompatibility={viewMode === 'matches' && roommateProfile}
            />
          ))}
        </div>

        {/* Empty State */}
        {filteredProfiles.length === 0 && (
          <div className="text-center py-20">
            <User className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">No Profiles Found</h3>
            <p className="text-gray-600 dark:text-gray-400">Try adjusting your search or filters</p>
          </div>
        )}
      </div>
    </div>
  );
};
// Roommate Card Component
const RoommateCard = ({ profile, currentUserProfile, showCompatibility }) => {
  // Calculate common traits for breakdown
  const getCommonTraits = () => {
    if (!currentUserProfile || !profile) return [];
    const traits = [];
    
    // Lifestyle overlap
    const lifestyleKeys = [
      { key: 'vegetarian', label: 'Vegetarian' },
      { key: 'smoker', label: 'Non-Smoker', invert: true },
      { key: 'petOwner', label: 'Pet Owner' },
      { key: 'nightOwl', label: 'Night Owl' }
    ];

    lifestyleKeys.forEach(({ key, label, invert }) => {
      const val1 = currentUserProfile.lifestyle?.[key];
      const val2 = profile.lifestyle?.[key];
      if (val1 === val2) {
        if (invert) {
            if (val1 === false) traits.push(label);
        } else if (val1 === true) {
            traits.push(label);
        }
      }
    });

    // Interest overlap
    const commonInterests = (currentUserProfile.interests || []).filter(i => 
      (profile.interests || []).includes(i)
    );
    commonInterests.forEach(i => traits.push(i));

    return traits;
  };

  const commonTraits = getCommonTraits();

  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg overflow-hidden border border-gray-200 dark:border-gray-800 hover:shadow-xl transition-all duration-300 group flex flex-col h-full">
      {/* Profile Image */}
      <div className="relative h-48 bg-gradient-to-br from-indigo-500 to-purple-600 shrink-0">
        {profile.profileImage ? (
          <img
            src={profile.profileImage}
            alt={profile.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <User className="w-20 h-20 text-white/50" />
          </div>
        )}
        
        {showCompatibility && profile.compatibilityScore !== undefined && (
          <div className="absolute top-4 right-4 bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm rounded-full px-3 py-1.5 shadow-lg flex items-center gap-1.5 border border-indigo-100 dark:border-indigo-900">
            <Percent className="w-4 h-4 text-indigo-600" />
            <span className="font-bold text-indigo-600">{profile.compatibilityScore}% Match</span>
          </div>
        )}

        <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/60 to-transparent p-4">
             <h3 className="text-xl font-bold text-white mb-0">{profile.name}</h3>
             <p className="text-white/80 text-xs font-medium">{profile.age} years • {profile.gender}</p>
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex flex-col flex-grow">
        {/* Match Breakdown (Detailed Tags) */}
        {showCompatibility && commonTraits.length > 0 && (
          <div className="mb-4">
            <p className="text-[10px] uppercase tracking-wider font-bold text-indigo-500 mb-2">Why you match:</p>
            <div className="flex flex-wrap gap-1.5">
              {commonTraits.slice(0, 4).map((trait, idx) => (
                <span key={idx} className="bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 text-[10px] font-bold px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800/50">
                  Both {trait}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Occupation & Bio */}
        <div className="space-y-3 mb-4">
          {profile.occupation && (
            <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
              <Briefcase className="w-4 h-4 text-gray-400" />
              <span className="text-sm font-medium">{profile.occupation}</span>
            </div>
          )}
          {profile.bio && (
            <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-3 italic">
              "{profile.bio}"
            </p>
          )}
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-1 gap-3 mb-6 mt-auto">
            {/* Budget */}
            {profile.budget && (
              <div className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-800/50 rounded-lg border border-gray-100 dark:border-gray-800">
                <div className="flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-emerald-500" />
                  <span className="text-xs text-gray-500">Budget</span>
                </div>
                <span className="text-xs font-bold text-gray-900 dark:text-white">
                  ₹{profile.budget.min?.toLocaleString()} - ₹{profile.budget.max?.toLocaleString()}
                </span>
              </div>
            )}

            {/* Location */}
            {profile.preferredLocations && profile.preferredLocations.length > 0 && (
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                <div className="flex flex-wrap gap-1">
                  {profile.preferredLocations.slice(0, 3).map((loc, idx) => (
                    <span key={idx} className="text-[10px] px-2 py-0.5 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 rounded-md border border-indigo-100 dark:border-indigo-800/50">
                      {loc}
                    </span>
                  ))}
                </div>
              </div>
            )}
        </div>

        {/* Connect Button */}
        <button className="w-full px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold rounded-xl transition-all shadow-md active:scale-[0.98]">
          View Full Profile & Connect
        </button>
      </div>
    </div>
  );
};

export default RoommateFinder;
