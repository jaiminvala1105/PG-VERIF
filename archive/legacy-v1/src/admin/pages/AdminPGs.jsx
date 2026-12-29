import React, { useEffect, useState } from 'react';
import { collection, getDocs, doc, updateDoc, deleteDoc, addDoc, query, orderBy, limit, startAfter } from 'firebase/firestore';
import { __DB } from '../../backend/firebaseConfig';
import { Plus, Search, ArrowLeft, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useSearchParams, Link } from 'react-router-dom';
import PGFormModal from '../components/PGFormModal';
import AdminPGCard from '../components/AdminPGCard';

const AdminPGs = () => {
  const [pgs, setPgs] = useState([]);
  const [filteredPgs, setFilteredPgs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchParams, setSearchParams] = useSearchParams();
  const [hasMore, setHasMore] = useState(false);
  const [lastDoc, setLastDoc] = useState(null);
  const [loadingMore, setLoadingMore] = useState(false);
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPg, setEditingPg] = useState(null);

  const fetchPGs = async (loadMore = false) => {
    try {
      if (loadMore) setLoadingMore(true);
      
      let q;
      if (loadMore && lastDoc) {
        q = query(
          collection(__DB, 'pgs'),
          orderBy('createdAt', 'desc'),
          startAfter(lastDoc),
          limit(31) 
        );
      } else {
        q = query(
          collection(__DB, 'pgs'),
          orderBy('createdAt', 'desc'),
          limit(31) 
        );
      }

      const querySnapshot = await getDocs(q);
      const hasMoreData = querySnapshot.docs.length > 30;
      const pgsData = querySnapshot.docs
        .slice(0, 30) 
        .map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
      
      // Store last document for pagination
      if (pgsData.length > 0) {
        setLastDoc(querySnapshot.docs[pgsData.length - 1]);
      }
      
      if (loadMore) {
        setPgs(prev => [...prev, ...pgsData]);
        setFilteredPgs(prev => [...prev, ...pgsData]);
      } else {
        setPgs(pgsData);
        setFilteredPgs(pgsData);
      }
      
      setHasMore(hasMoreData);
    } catch (error) {
      console.error("Error fetching PGs:", error);
      toast.error("Failed to fetch PGs");
    } finally {
      setLoading(false);
      if (loadMore) setLoadingMore(false);
    }
  };

  useEffect(() => {
    fetchPGs();
    
    // Check for openAdd param
    if (searchParams.get('openAdd') === 'true') {
      handleAddClick();
      searchParams.delete('openAdd');
      setSearchParams(searchParams);
    }
  }, []);

  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredPgs(pgs);
    } else {
      const lowerQuery = searchQuery.toLowerCase();
      const filtered = pgs.filter(pg => 
        (pg.location && pg.location.toLowerCase().includes(lowerQuery)) ||
        (pg.name && pg.name.toLowerCase().includes(lowerQuery))
      );
      setFilteredPgs(filtered);
    }
  }, [searchQuery, pgs]);

  const handleVerify = async (id, e) => {
    e.stopPropagation();
    try {
      await updateDoc(doc(__DB, 'pgs', id), {
        status: 'verified',
        verified: true 
      });
      toast.success("PG Verified Successfully!");
      fetchPGs();
    } catch (error) {
      console.error("Error verifying PG:", error);
      toast.error("Failed to verify PG");
    }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    
    // Custom toast confirmation with clean styling
    toast((t) => (
      <div className="flex flex-col gap-3">
        <div className="text-left">
          <p className="font-bold text-neutral-900">Delete PG listing</p>
          <p className="text-xs text-neutral-500 mt-1 font-semibold leading-relaxed">
            Are you sure you want to delete this PG? This action cannot be undone.
          </p>
        </div>
        <div className="flex gap-2 justify-end pt-1 border-t border-neutral-50">
          <button
            onClick={() => toast.dismiss(t.id)}
            className="px-3.5 py-1.5 text-xs font-bold text-neutral-600 bg-white border border-neutral-200 rounded-lg hover:bg-neutral-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={async () => {
              toast.dismiss(t.id);
              try {
                await deleteDoc(doc(__DB, 'pgs', id));
                toast.success("PG Deleted Successfully!");
                fetchPGs();
              } catch (error) {
                console.error("Error deleting PG:", error);
                toast.error("Failed to delete PG");
              }
            }}
            className="px-3.5 py-1.5 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
          >
            Delete
          </button>
        </div>
      </div>
    ), {
      duration: Infinity,
      position: 'top-center',
      style: {
        maxWidth: '500px',
        borderRadius: '1rem',
        border: '1px solid #e5e7eb'
      }
    });
  };

  const handleEditClick = (pg) => {
    setEditingPg(pg);
    setIsModalOpen(true);
  };

  const handleAddClick = () => {
    setEditingPg(null);
    setIsModalOpen(true);
  };

  const handleFormSubmit = async (formData) => {
    try {
      if (editingPg) {
        // Update existing PG
        await updateDoc(doc(__DB, 'pgs', editingPg.id), formData);
        toast.success("PG Updated Successfully!");
      } else {
        // Add new PG
        await addDoc(collection(__DB, 'pgs'), {
          ...formData,
          status: 'pending', 
          verified: false,
          createdAt: new Date().toISOString()
        });
        toast.success("New PG Added Successfully!");
      }
      setIsModalOpen(false);
      fetchPGs();
    } catch (error) {
      console.error("Error saving PG:", error);
      toast.error("Failed to save PG details");
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
        <span className="text-xs text-neutral-400 font-semibold animate-pulse">Loading PG directory...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 text-left pb-12">
      
      {/* Header and Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-neutral-200/60 pb-5">
        <div className="flex items-center gap-3.5">
          <Link 
            to="/admin" 
            className="bg-white p-2.5 rounded-xl text-neutral-400 hover:text-indigo-600 hover:bg-indigo-50 transition-all shadow-sm border border-neutral-200" 
            title="Back to Dashboard"
          >
            <ArrowLeft size={18} />
          </Link>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-neutral-900 tracking-tight">
              Manage PGs
            </h1>
            <p className="text-xs sm:text-sm text-neutral-400 font-medium mt-0.5">
              {filteredPgs.length} property listings found
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" size={16} />
            <input 
              type="text" 
              placeholder="Search area, locality..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2.5 bg-white border border-neutral-200 rounded-xl text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 w-full sm:w-64 outline-none text-xs sm:text-sm"
            />
          </div>
          
          <button 
            onClick={handleAddClick}
            className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl transition-all font-bold shadow-md shadow-indigo-600/10 active:scale-95 text-xs sm:text-sm"
          >
            <Plus size={16} />
            <span>Add New PG</span>
          </button>
        </div>
      </div>

      {/* Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 pt-4">
        
        {/* Add New PG Card - Clean dashed visual card */}
        <div 
          onClick={handleAddClick}
          className="group relative bg-indigo-50/20 border-2 border-dashed border-indigo-200 hover:border-indigo-500 rounded-3xl overflow-hidden transition-all duration-300 flex flex-col items-center justify-center cursor-pointer min-h-[340px] hover:shadow-sm"
        >
          <div className="w-16 h-16 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center group-hover:scale-105 transition-transform shadow-md shadow-indigo-100 border border-indigo-100 mb-5">
            <Plus size={24} />
          </div>
          <h3 className="text-base font-bold text-indigo-900 mb-1">
            Add New PG
          </h3>
          <p className="text-indigo-700/60 text-xs text-center max-w-[70%] font-semibold leading-relaxed">
            List a new managed property on the platform database.
          </p>
        </div>

        {filteredPgs.length === 0 && searchQuery !== '' ? (
          <div className="col-span-full py-12 text-center text-neutral-400 font-semibold">
            No PGs found matching "{searchQuery}"
          </div>
        ) : (
          filteredPgs.map((pg) => (
             <AdminPGCard 
               key={pg.id}
               pg={pg}
               onEdit={handleEditClick}
               onDelete={handleDelete}
               onVerify={handleVerify}
             />
          ))
        )}
      </div>

      {/* Load More Button */}
      {hasMore && !searchQuery && (
        <div className="mt-8 flex justify-center">
          <button
            onClick={() => fetchPGs(true)}
            disabled={loadingMore}
            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-neutral-300 text-white rounded-xl font-bold transition-all shadow-md active:scale-95 disabled:cursor-not-allowed flex items-center gap-2 text-xs sm:text-sm"
          >
            {loadingMore ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Loading more...</span>
              </>
            ) : (
              <span>Load More Properties</span>
            )}
          </button>
        </div>
      )}

      {/* PG Form Modal */}
      <PGFormModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleFormSubmit}
        initialData={editingPg}
        isEditing={!!editingPg}
      />
    </div>
  );
};

export default AdminPGs;
