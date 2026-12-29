import React, { useEffect, useState } from 'react';
import { collection, getDocs, doc, deleteDoc } from 'firebase/firestore';
import { __DB } from '../../backend/firebaseConfig';
import { Trash2, User, ArrowLeft, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    try {
      const querySnapshot = await getDocs(collection(__DB, 'users'));
      const usersData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setUsers(usersData);
    } catch (error) {
      console.error("Error fetching Users:", error);
      toast.error("Failed to fetch Users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleDelete = (id) => {
    toast.custom((t) => (
      <div
        className={`${
          t.visible ? 'animate-enter' : 'animate-leave'
        } max-w-sm w-full bg-white shadow-lg rounded-2xl pointer-events-auto ring-1 ring-black/5 overflow-hidden border border-neutral-200`}
      >
        <div className="p-5">
          <div className="flex items-start">
            <div className="flex-shrink-0">
               <div className="h-10 w-10 rounded-full bg-red-50 flex items-center justify-center text-red-600">
                 <Trash2 className="h-5 w-5" aria-hidden="true" />
               </div>
            </div>
            <div className="ml-3 flex-1 pt-0.5 text-left">
              <p className="text-sm font-bold text-neutral-900">
                Delete User Account
              </p>
              <p className="mt-1 text-xs text-neutral-500 font-semibold leading-relaxed">
                Are you sure you want to delete this user? This profile removal cannot be undone.
              </p>
            </div>
          </div>
        </div>
        <div className="flex bg-neutral-50 px-4 py-3 gap-2 justify-end border-t border-neutral-100">
          <button
            onClick={() => toast.dismiss(t.id)}
            className="px-3.5 py-1.5 bg-white border border-neutral-200 rounded-lg text-xs font-bold text-neutral-600 hover:bg-neutral-50 focus:outline-none"
          >
            Cancel
          </button>
          <button
            onClick={async () => {
              toast.dismiss(t.id);
              try {
                await deleteDoc(doc(__DB, 'users', id));
                toast.success("User Profile Deleted Successfully!");
                fetchUsers();
              } catch (error) {
                console.error("Error deleting user:", error);
                toast.error("Failed to delete user");
              }
            }}
            className="px-3.5 py-1.5 bg-red-600 border border-transparent rounded-lg text-xs font-bold text-white hover:bg-red-700 focus:outline-none"
          >
            Delete
          </button>
        </div>
      </div>
    ), { duration: 5000 });
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
        <span className="text-xs text-neutral-400 font-semibold animate-pulse">Loading registered users...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 text-left pb-12">
      
      {/* Header and Back Link */}
      <div className="flex items-center justify-between border-b border-neutral-200/60 pb-5">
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
              Manage Users
            </h1>
            <p className="text-xs sm:text-sm text-neutral-400 font-medium mt-0.5">
              {users.length} registered accounts found
            </p>
          </div>
        </div>
      </div>
      
      {/* Users Data Table (Vercel Style) */}
      <div className="bg-white border border-neutral-200/60 rounded-3xl overflow-hidden shadow-sm">
        {users.length === 0 ? (
          <div className="p-12 text-center text-neutral-500 font-semibold">
            No users registered on the platform yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-neutral-600">
              <thead className="bg-neutral-50 text-neutral-800 border-b border-neutral-200/60 uppercase text-[10px] font-bold tracking-wider select-none">
                <tr>
                  <th className="px-6 py-4">User Details</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Phone</th>
                  <th className="px-6 py-4">Account Role</th>
                  <th className="px-6 py-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 text-xs sm:text-sm">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-neutral-50/40 transition-colors">
                    
                    {/* User profile with initials fallback */}
                    <td className="px-6 py-4 flex items-center gap-3">
                      {user.photoURL ? (
                        <img src={user.photoURL} alt={`${user.fullName || user.name || user.displayName || 'User'} profile photo`} className="w-8 h-8 rounded-full object-cover border border-neutral-200" />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100">
                          <User size={14} aria-hidden="true" />
                        </div>
                      )}
                      <span className="font-bold text-neutral-800">{user.fullName || user.name || user.displayName || 'Unnamed User'}</span>
                    </td>
                    
                    <td className="px-6 py-4 font-medium text-neutral-500">{user.email || 'N/A'}</td>
                    
                    <td className="px-6 py-4 font-semibold text-neutral-500">{user.contactNumber || user.phone || 'N/A'}</td>
                    
                    <td className="px-6 py-4">
                      {user.role === 'admin' ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-100">
                          Admin
                        </span>
                      ) : user.role === 'owner' ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-100">
                          Owner
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-100">
                          User
                        </span>
                      )}
                    </td>
                    
                    <td className="px-6 py-4 text-center">
                      <button
                        onClick={() => handleDelete(user.id)}
                        className={`p-2 rounded-xl transition-colors ${
                          user.role === 'admin' 
                            ? 'text-neutral-300 cursor-not-allowed bg-neutral-50' 
                            : 'bg-red-50 text-red-600 hover:bg-red-100'
                        }`}
                        title={user.role === 'admin' ? "Cannot delete administrative account" : "Delete User Account"}
                        disabled={user.role === 'admin'} 
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                    
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
};

export default AdminUsers;
