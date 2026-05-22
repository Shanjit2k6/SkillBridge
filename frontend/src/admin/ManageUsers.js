import React, { useEffect, useState } from 'react';
import { endpoints, getProfilePicUrl } from '../api';


function ManageUsers() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [showEditModal, setShowEditModal] = useState(false);
    const [showViewModal, setShowViewModal] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [viewingUser, setViewingUser] = useState(null);
    const [confirmModal, setConfirmModal] = useState({ isOpen: false, user: null, type: '' });

    const fetchUsers = () => {
        setLoading(true);
        fetch(endpoints.admin.users)
            .then(res => res.json())
            .then(data => {
                setUsers(data);
                setLoading(false);
            })
            .catch(err => {
                console.error("Error fetching users:", err);
                setLoading(false);
            });
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleView = (user) => {
        setViewingUser(user);
        setShowViewModal(true);
    };

    const handleEdit = (user) => {
        setEditingUser({ ...user });
        setShowEditModal(true);
    };

    const handleToggleStatusRequest = (user) => {
        setConfirmModal({
            isOpen: true,
            user: user,
            type: user.status === 'Banned' ? 'unban' : 'ban'
        });
    };

    const executeToggleStatus = () => {
        const { user } = confirmModal;
        const newStatus = user.status === 'Banned' ? 'Active' : 'Banned';
        
        // Show status update is in progress
        setLoading(true);

        fetch(endpoints.admin.updateStatus(user.user_id), {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: newStatus })
        })
        .then(res => {
            if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
            return res.json();
        })
        .then(data => {
            // Update local state by mapping through users
            // Use the data returned from server if possible, or newStatus
            setUsers(prevUsers => prevUsers.map(u => 
                String(u.user_id) === String(user.user_id) ? { ...u, status: newStatus } : u
            ));
            
            // Sync current viewing user if it's the one that was toggled
            if (viewingUser && String(viewingUser.user_id) === String(user.user_id)) {
                setViewingUser(prev => ({ ...prev, status: newStatus }));
            }

            setConfirmModal({ isOpen: false, user: null, type: '' });
            setLoading(false);
        })
        .catch(err => {
            console.error("Error updating status:", err);
            setConfirmModal({ isOpen: false, user: null, type: '' });
            setLoading(false);
            window.alert(`Failed to update status: ${err.message}`);
        });
    };

    const handleSaveEdit = (e) => {
        e.preventDefault();
        fetch(endpoints.admin.updateUser(editingUser.user_id), {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(editingUser)
        })
        .then(res => res.json())
        .then(() => {
            setUsers(users.map(u => u.user_id === editingUser.user_id ? { ...u, ...editingUser } : u));
            setShowEditModal(false);
        })
        .catch(err => console.error("Error saving user:", err));
    };

    const filteredUsers = users.filter(u => 
        u.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        String(u.user_id).includes(searchQuery)
    );

    const getInitials = (name) => {
        if (!name) return '??';
        return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
    };

    const getRandomColor = (id) => {
        const colors = ['#3b82f6', '#a855f7', '#16a34a', '#f59e0b', '#ef4444'];
        return colors[id % colors.length];
    };

    return (
        <div className="dashboard-content">
            {/* Print-only Header */}
            <div className="print-header" style={{ display: 'none' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <h1 style={{ color: '#2e67f8', margin: 0 }}>SkillBridge</h1>
                        <p style={{ margin: '4px 0', fontSize: '14px', color: '#64748b' }}>Administrative Performance Report</p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                        <div style={{ fontWeight: 600 }}>System Logistics Report</div>
                        <div style={{ fontSize: '12px', color: '#64748b' }}>Generated on: {new Date().toLocaleString()}</div>
                    </div>
                </div>
            </div>

            {/* Stats Overview */}
            <div className="stats-grid">
                <div className="stat-card" style={{ borderLeftColor: '#3b82f6' }}>
                    <div className="stat-icon" style={{ background: '#eff6ff', color: '#2e67f8' }}>👥</div>
                    <div className="stat-info">
                        <h3>{users.length}</h3>
                        <p>Total Users</p>
                        <span className="stat-trend text-green">Real-time Count</span>
                    </div>
                </div>

                <div className="stat-card" style={{ borderLeftColor: '#a855f7' }}>
                    <div className="stat-icon" style={{ background: '#f5f3ff', color: '#7c3aed' }}>🎓</div>
                    <div className="stat-info">
                        <h3>{users.filter(u => u.role === 'freelancer').length}</h3>
                        <p>Freelancers</p>
                        <span className="stat-trend text-green">Live Metrics</span>
                    </div>
                </div>

                <div className="stat-card" style={{ borderLeftColor: '#10b981' }}>
                    <div className="stat-icon" style={{ background: '#f0fdf4', color: '#16a34a' }}>🏢</div>
                    <div className="stat-info">
                        <h3>{users.filter(u => u.role === 'client').length}</h3>
                        <p>Clients</p>
                        <span className="stat-trend text-green">Active Hub</span>
                    </div>
                </div>

                <div className="stat-card" style={{ borderLeftColor: '#ef4444' }}>
                    <div className="stat-icon" style={{ background: '#fef2f2', color: '#dc2626' }}>⚠️</div>
                    <div className="stat-info">
                        <h3>{users.filter(u => u.status === 'Banned').length}</h3>
                        <p>Banned Accounts</p>
                        <span className="stat-trend text-red">Administrative Lock</span>
                    </div>
                </div>

                <div className="stat-card" style={{ borderLeftColor: '#64748b' }}>
                    <div className="stat-icon" style={{ background: '#f8fafc', color: '#64748b' }}>⏸️</div>
                    <div className="stat-info">
                        <h3>{users.filter(u => u.status === 'Deactivated').length}</h3>
                        <p>Deactivated</p>
                        <span className="stat-trend" style={{ color: '#64748b' }}>User Requested</span>
                    </div>
                </div>

                <div className="stat-card" style={{ borderLeftColor: '#991b1b' }}>
                    <div className="stat-icon" style={{ background: '#fef2f2', color: '#991b1b' }}>🗑️</div>
                    <div className="stat-info">
                        <h3>{users.filter(u => u.status === 'Deleted').length}</h3>
                        <p>Deleted Accounts</p>
                        <span className="stat-trend text-red">Flagged for Removal</span>
                    </div>
                </div>
            </div>

            {/* Toolbar */}
            <div className="admin-toolbar">
                <div className="search-container">
                    <span>🔍</span>
                    <input 
                        type="text" 
                        placeholder="Search users by name, email, or system ID..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <div className="toolbar-actions">
                    <button className="btn-outline-green" onClick={() => window.print()}>📥 Print Report</button>
                    <button className="btn-primary" onClick={fetchUsers}>🔄 Refresh Data</button>
                </div>
            </div>

            {/* Users Table */}
            <div className="table-container">
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>User Profile</th>
                            <th>Identity</th>
                            <th>Role</th>
                            <th>Status</th>
                            <th>Joined</th>
                            <th>Rating</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan="7">
                                    <div className="full-width-msg" style={{ background: 'transparent', border: 'none' }}>
                                        <div className="icon">⏳</div>
                                        <h4>Syncing User Metrics...</h4>
                                    </div>
                                </td>
                            </tr>
                        ) : filteredUsers.length === 0 ? (
                            <tr>
                                <td colSpan="7">
                                    <div className="full-width-msg" style={{ background: 'transparent', border: 'none' }}>
                                        <div className="icon">👤</div>
                                        <h4>No Users Found</h4>
                                        <p>No accounts match your current search criteria.</p>
                                    </div>
                                </td>
                            </tr>
                        ) : filteredUsers.map(user => (
                            <tr key={user.user_id}>
                                <td>
                                    <div className="user-cell">
                                        <div className="user-avatar-small" style={{ backgroundColor: getRandomColor(user.user_id) }}>
                                            {user.profile_picture ? (
                                                <img src={getProfilePicUrl(user.profile_picture)} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                                            ) : getInitials(user.full_name)}
                                        </div>
                                        <div>
                                            <div style={{ fontWeight: 600, fontSize: '14px', color: 'var(--text-primary)' }}>{user.full_name}</div>
                                            <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>ID: {user.user_id}</div>
                                        </div>
                                    </div>
                                </td>
                                <td style={{ color: 'var(--text-secondary)' }}>{user.email}</td>
                                <td><span className={`badge badge-${user.role}`}>{user.role}</span></td>
                                <td>
                                    <span className={`badge badge-${
                                        user.status === 'Banned' ? 'suspended' : 
                                        user.status === 'Deactivated' ? 'inactive' : 
                                        user.status === 'Deleted' ? 'danger' : 'active'
                                    }`}>
                                        {user.status || 'Active'}
                                    </span>
                                </td>
                                <td style={{ color: 'var(--text-secondary)' }}>{user.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}</td>
                                <td>⭐ {Number(user.rating || 5.0).toFixed(1)}</td>
                                <td>
                                    <div className="action-links">
                                        <span className="link-view" onClick={() => handleView(user)}>View</span>
                                        <span className="link-edit" onClick={() => handleEdit(user)}>Edit</span>
                                        <span className={`link-ban ${user.status === 'Banned' ? 'text-green' : ''}`} onClick={() => handleToggleStatusRequest(user)}>
                                            {user.status === 'Banned' ? 'Unban' : 'Ban'}
                                        </span>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {/* Pagination */}
                <div className="pagination">
                    <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Showing {filteredUsers.length} of {users.length} accounts</span>
                    <div className="page-numbers">
                        <div className="page-btn">Previous</div>
                        <div className="page-btn active">1</div>
                        <div className="page-btn">Next</div>
                    </div>
                </div>
            </div>

            {/* View User Modal */}
            {showViewModal && viewingUser && (
                <div className="admin-modal-overlay">
                    <div className="admin-modal" style={{ maxWidth: '600px' }}>
                        <h2 style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            Account Overview
                            <span style={{ fontSize: '12px', background: 'rgba(255,255,255,0.05)', padding: '4px 12px', borderRadius: '20px', fontWeight: 500 }}>
                                #{viewingUser.user_id}
                            </span>
                        </h2>
                        
                        <div className="user-view-header">
                            <div className="user-view-avatar" style={{ backgroundColor: getRandomColor(viewingUser.user_id) }}>
                                {viewingUser.profile_picture ? (
                                    <img 
                                        src={getProfilePicUrl(viewingUser.profile_picture)} 
                                        alt="" 
                                        style={{ width: '100%', height: '100%', borderRadius: '20px', objectFit: 'cover' }} 
                                    />
                                ) : getInitials(viewingUser.full_name)}
                            </div>
                            <div className="user-view-info">
                                <div className="user-view-id">System Identity Descriptor</div>
                                <h3 style={{ margin: 0, fontSize: '24px', fontWeight: 700 }}>{viewingUser.full_name}</h3>
                                <p style={{ margin: '4px 0 0 0', color: 'var(--text-secondary)', fontSize: '14px' }}>{viewingUser.email}</p>
                            </div>
                        </div>

                        <div className="detail-grid">
                            <div className="detail-item">
                                <span className="detail-label">Platform Role</span>
                                <span className="detail-value" style={{ textTransform: 'capitalize' }}>{viewingUser.role}</span>
                            </div>
                             <div className="detail-item">
                                <span className="detail-label">Account Status</span>
                                <span className={`badge badge-${
                                    viewingUser.status === 'Banned' ? 'suspended' : 
                                    viewingUser.status === 'Deactivated' ? 'inactive' : 
                                    viewingUser.status === 'Deleted' ? 'danger' : 'active'
                                }`} style={{ width: 'fit-content' }}>
                                    {viewingUser.status || 'Active'}
                                </span>
                            </div>
                            <div className="detail-item">
                                <span className="detail-label">Access Level</span>
                                <span className="detail-value">User (Restricted Admin)</span>
                            </div>
                            <div className="detail-item">
                                <span className="detail-label">Registration Date</span>
                                <span className="detail-value">{new Date(viewingUser.created_at).toLocaleDateString(undefined, { dateStyle: 'long' })}</span>
                            </div>
                            <div className="detail-item">
                                <span className="detail-label">Security Protocol</span>
                                <span className="detail-value text-green">MFA Verified</span>
                            </div>
                            <div className="detail-item">
                                <span className="detail-label">User Engagement</span>
                                <span className="detail-value">⭐ {Number(viewingUser.rating || 5.0).toFixed(1)} ({Number(viewingUser.rating || 5.0) >= 4.5 ? 'Excellent' : Number(viewingUser.rating || 5.0) >= 3.5 ? 'Good' : 'Needs Review'})</span>
                            </div>
                        </div>

                        <div className="admin-modal-actions" style={{ marginTop: '32px' }}>
                            <button className="btn-cancel" onClick={() => setShowViewModal(false)}>Close Overview</button>
                            <button className="btn-primary" onClick={() => { setShowViewModal(false); handleEdit(viewingUser); }}>Enter Edit Mode</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Edit User Modal */}
            {showEditModal && editingUser && (
                <div className="admin-modal-overlay">
                    <div className="admin-modal">
                        <h2>Edit User Details</h2>
                        <form className="admin-modal-form" onSubmit={handleSaveEdit}>
                            <div className="admin-form-group">
                                <label>Full Name</label>
                                <input 
                                    type="text" 
                                    value={editingUser.full_name} 
                                    onChange={(e) => setEditingUser({...editingUser, full_name: e.target.value})}
                                    required 
                                />
                            </div>
                            <div className="admin-form-group">
                                <label>Email Address</label>
                                <input 
                                    type="email" 
                                    value={editingUser.email} 
                                    onChange={(e) => setEditingUser({...editingUser, email: e.target.value})}
                                    required 
                                />
                            </div>
                            <div className="admin-form-group">
                                <label>Role</label>
                                <select 
                                    value={editingUser.role} 
                                    onChange={(e) => setEditingUser({...editingUser, role: e.target.value})}
                                >
                                    <option value="freelancer">Freelancer</option>
                                    <option value="client">Client</option>
                                </select>
                            </div>
                            <div className="admin-modal-actions">
                                <button type="button" className="btn-cancel" onClick={() => setShowEditModal(false)}>Cancel</button>
                                <button type="submit" className="btn-primary">Save Changes</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Premium Confirmation Modal */}
            {confirmModal.isOpen && (
                <div className="admin-modal-overlay">
                    <div className="admin-modal confirm-modal">
                        <div className="confirm-icon-wrapper" style={{ 
                            background: confirmModal.type === 'ban' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)',
                            color: confirmModal.type === 'ban' ? '#ef4444' : '#10b981'
                        }}>
                            {confirmModal.type === 'ban' ? '🚫' : '✅'}
                        </div>
                        <div className="confirm-title">
                            {confirmModal.type === 'ban' ? 'Confirm User Ban' : 'Restore User Account'}
                        </div>
                        <p className="confirm-text">
                            Are you sure you want to set <strong>{confirmModal.user.full_name}</strong>'s status to 
                            <strong> {confirmModal.type === 'ban' ? 'Banned' : 'Active'}</strong>? 
                            This action can be reversed at any time.
                        </p>
                        <div className="admin-modal-actions" style={{ justifyContent: 'center' }}>
                            <button className="btn-cancel" onClick={() => setConfirmModal({ isOpen: false, user: null, type: '' })}>Cancel</button>
                            <button 
                                className={confirmModal.type === 'ban' ? 'btn-danger' : 'btn-primary'} 
                                onClick={executeToggleStatus}
                            >
                                {confirmModal.type === 'ban' ? 'Ban User' : 'Restore Account'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default ManageUsers;
