export interface AdminDashboardStats {
  totalUsers: number;
  totalOwners: number;
  totalAdmins: number;
  totalPGs: number;
  pendingPGs: number;
  verifiedPGs: number;
  totalComplaints: number;
  activeComplaints: number;
}

export type ManageableUserRole = 'user' | 'owner';

export interface AdminUserFilterCriteria {
  searchQuery?: string;
  roleFilter?: 'all' | 'user' | 'owner' | 'admin';
}

export interface AdminPGFilterCriteria {
  searchQuery?: string;
  statusFilter?: 'all' | 'pending' | 'verified' | 'rejected';
}

