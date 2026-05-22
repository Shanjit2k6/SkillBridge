import React, { useEffect, useState } from 'react';
import { endpoints } from '../api';

function ManageGigs() {
    const [gigs, setGigs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [removalReason, setRemovalReason] = useState("");
    const [selectedGigId, setSelectedGigId] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [detailedGig, setDetailedGig] = useState(null);

    useEffect(() => {
        fetchGigs();
    }, []);

    const fetchGigs = () => {
        fetch(endpoints.gigs.list)
            .then(res => res.json())
            .then(data => {
                setGigs(Array.isArray(data) ? data : []);
                setLoading(false);
            })
            .catch(err => {
                console.error("Error fetching gigs:", err);
                setLoading(false);
            });
    };

    const handleViewDetails = (gig) => {
        setDetailedGig(gig);
        setShowDetailsModal(true);
    };

    const handleRemove = (gigId) => {
        setSelectedGigId(gigId);
        setRemovalReason("");
        setShowModal(true);
    };

    const confirmRemoval = () => {
        if (!removalReason.trim()) {
            alert("A removal reason is required.");
            return;
        }

        setIsDeleting(true);
        fetch(endpoints.gigs.remove(selectedGigId), {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ reason: removalReason })
        })
        .then(async res => {
            const contentType = res.headers.get("content-type");
            if (contentType && contentType.indexOf("application/json") !== -1) {
                const data = await res.json();
                if (!res.ok) throw new Error(data.message || "Failed to remove gig");
                return data;
            } else {
                const text = await res.text();
                console.error("Non-JSON response:", text);
                throw new Error("Server error: Unexpected response format. Please check logs.");
            }
        })
        .then(data => {
            setShowModal(false);
            setIsDeleting(false);
            fetchGigs(); // Refresh list
        })
        .catch(err => {
            console.error("Error removing gig:", err);
            alert(err.message);
            setIsDeleting(false);
        });
    };

    return (
        <div className="dashboard-content">
            {/* Stats Overview */}
            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-icon" style={{ background: '#f5f3ff', color: '#7c3aed' }}>💼</div>
                    <div className="stat-info">
                        <h3>{gigs.length}</h3>
                        <p>Total Gigs</p>
                        <span className="stat-trend text-green">Real-time Data</span>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon" style={{ background: '#f0fdf4', color: '#16a34a' }}>✅</div>
                    <div className="stat-info">
                        <h3>{gigs.length}</h3>
                        <p>Active</p>
                        <span className="stat-trend text-green">Live Count</span>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon" style={{ background: '#fffbeb', color: '#d97706' }}>⏳</div>
                    <div className="stat-info">
                        <h3>0</h3>
                        <p>Pending</p>
                        <span className="stat-trend text-green">Queue Empty</span>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon" style={{ background: '#fef2f2', color: '#dc2626' }}>🚩</div>
                    <div className="stat-info">
                        <h3>0</h3>
                        <p>Flagged</p>
                        <span className="stat-trend text-green">No issues</span>
                    </div>
                </div>
            </div>

            {/* Toolbar */}
            <div className="admin-toolbar">
                <div className="search-container">
                    <span>🔍</span>
                    <input type="text" placeholder="Search gigs by title, freelancer, or status..." />
                </div>
                <div className="toolbar-actions">
                    <button className="btn-outline-green">📥 Export Data</button>
                    <button className="btn-primary">+ Add Gig</button>
                </div>
            </div>

            {/* Gigs List */}
            <div className="admin-card-list">
                {loading ? (
                    <div className="full-width-msg">
                        <div className="icon">⏳</div>
                        <h4>Loading Gigs...</h4>
                        <p>Synchronizing platform inventory with the central database.</p>
                    </div>
                ) : gigs.length === 0 ? (
                    <div className="full-width-msg">
                        <div className="icon">📂</div>
                        <h4>No Gigs Found</h4>
                        <p>The service database currently has no active listings.</p>
                    </div>
                ) : gigs.map(gig => (
                    <div key={gig.gig_id} className="admin-data-card">
                        <div className="admin-card-icon">💼</div>

                        <div className="admin-card-body">
                            <h4 className="admin-card-title">{gig.title}</h4>
                            <div className="admin-card-subtitle">
                                👤 <strong>{gig.full_name}</strong> 
                                <span>• Database ID: {gig.gig_id}</span>
                            </div>

                            <div className="admin-card-meta">
                                <span style={{ color: '#16a34a' }}>💰 LKR {Number(gig.price).toLocaleString()}</span>
                                <span style={{ color: 'var(--text-secondary)' }}>⚡ {gig.delivery_days} Days</span>
                                <span className="badge badge-active">Active Listing</span>
                            </div>

                            <div className="admin-card-actions" style={{ display: 'flex', gap: '8px' }}>
                                <button 
                                    className="btn-primary" 
                                    style={{ padding: '8px 16px', fontSize: '12px' }}
                                    onClick={() => handleViewDetails(gig)}
                                >
                                    View Details
                                </button>
                                <button 
                                    className="btn-logout" 
                                    style={{ padding: '8px 16px', fontSize: '12px' }}
                                    onClick={() => handleRemove(gig.gig_id)}
                                >
                                    Remove
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Professional Custom Modal */}
            {showModal && (
                <div className="custom-toast-overlay" style={{ backdropFilter: 'blur(8px)', background: 'rgba(0,0,0,0.6)' }} onClick={() => setShowModal(false)}>
                    <div 
                        className="modal-content" 
                        onClick={e => e.stopPropagation()} 
                        style={{ 
                            background: 'var(--card-bg)', 
                            padding: '32px', 
                            borderRadius: '24px', 
                            width: '450px', 
                            maxWidth: '90%',
                            boxShadow: '0 20px 50px rgba(0,0,0,0.3)',
                            border: '1px solid rgba(255,255,255,0.1)'
                        }}
                    >
                        <div style={{ fontSize: '32px', marginBottom: '16px' }}>🚩</div>
                        <h2 style={{ fontSize: '22px', fontWeight: 800, marginBottom: '8px', color: 'var(--text-primary)' }}>Remove Gig</h2>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '24px', lineHeight: 1.5 }}>
                            Please provide a reason for removal. This feedback will be emailed to the freelancer.
                        </p>
                        
                        <div className="form-group" style={{ marginBottom: '24px' }}>
                            <textarea
                                className="form-input-large"
                                style={{ 
                                    height: '140px', 
                                    resize: 'none', 
                                    width: '100%', 
                                    padding: '16px',
                                    fontSize: '14px',
                                    borderRadius: '16px',
                                    background: 'var(--container-bg)',
                                    border: '1px solid var(--border-color)',
                                    color: 'var(--text-primary)'
                                }}
                                placeholder="e.g. Inappropriate content, copyright violation, or missing details..."
                                value={removalReason}
                                onChange={(e) => setRemovalReason(e.target.value)}
                                autoFocus
                            ></textarea>
                        </div>
                        
                        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                            <button 
                                onClick={() => setShowModal(false)} 
                                className="btn-save" 
                                style={{ background: 'transparent', color: 'var(--text-secondary)', border: '1px solid var(--border-color)', fontWeight: 600 }}
                            >
                                Cancel
                            </button>
                            <button 
                                onClick={confirmRemoval} 
                                disabled={isDeleting} 
                                className="btn-logout"
                                style={{ padding: '10px 24px', borderRadius: '12px' }}
                            >
                                {isDeleting ? 'Removing...' : 'Confirm Removal'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* View Details Modal */}
            {showDetailsModal && detailedGig && (
                <div className="custom-toast-overlay" style={{ backdropFilter: 'blur(8px)', background: 'rgba(0,0,0,0.6)' }} onClick={() => setShowDetailsModal(false)}>
                    <div 
                        className="modal-content" 
                        onClick={e => e.stopPropagation()} 
                        style={{ 
                            background: 'var(--card-bg)', 
                            padding: '32px', 
                            borderRadius: '24px', 
                            width: '600px', 
                            maxWidth: '90%',
                            boxShadow: '0 20px 50px rgba(0,0,0,0.3)',
                            border: '1px solid rgba(255,255,255,0.1)'
                        }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
                            <div>
                                <span className="badge badge-active" style={{ marginBottom: '8px', display: 'inline-block' }}>{detailedGig.category}</span>
                                <h2 style={{ fontSize: '24px', fontWeight: 800, color: 'var(--text-primary)' }}>{detailedGig.title}</h2>
                            </div>
                            <button onClick={() => setShowDetailsModal(false)} style={{ background: 'none', border: 'none', fontSize: '24px', color: 'var(--text-secondary)', cursor: 'pointer' }}>&times;</button>
                        </div>

                        <div style={{ background: 'var(--container-bg)', padding: '20px', borderRadius: '16px', marginBottom: '24px' }}>
                            <h4 style={{ color: 'var(--text-secondary)', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px' }}>Description</h4>
                            <p style={{ color: 'var(--text-primary)', fontSize: '14px', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                                {detailedGig.description}
                            </p>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
                            <div style={{ background: 'var(--container-bg)', padding: '16px', borderRadius: '12px' }}>
                                <span style={{ display: 'block', fontSize: '11px', color: 'var(--text-secondary)', marginBottom: '4px' }}>Freelancer</span>
                                <span style={{ fontWeight: 600 }}>{detailedGig.full_name}</span>
                            </div>
                            <div style={{ background: 'var(--container-bg)', padding: '16px', borderRadius: '12px' }}>
                                <span style={{ display: 'block', fontSize: '11px', color: 'var(--text-secondary)', marginBottom: '4px' }}>Pricing</span>
                                <span style={{ fontWeight: 600, color: '#16a34a' }}>LKR {Number(detailedGig.price).toLocaleString()}</span>
                            </div>
                            <div style={{ background: 'var(--container-bg)', padding: '16px', borderRadius: '12px' }}>
                                <span style={{ display: 'block', fontSize: '11px', color: 'var(--text-secondary)', marginBottom: '4px' }}>Delivery</span>
                                <span style={{ fontWeight: 600 }}>{detailedGig.delivery_days} Days</span>
                            </div>
                            <div style={{ background: 'var(--container-bg)', padding: '16px', borderRadius: '12px' }}>
                                <span style={{ display: 'block', fontSize: '11px', color: 'var(--text-secondary)', marginBottom: '4px' }}>Database ID</span>
                                <span style={{ fontWeight: 600 }}>#{detailedGig.gig_id}</span>
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                            <button 
                                onClick={() => setShowDetailsModal(false)} 
                                className="btn-save" 
                                style={{ background: 'var(--container-bg)', color: 'var(--text-primary)', border: '1px solid var(--border-color)', fontWeight: 600 }}
                            >
                                Close
                            </button>
                            <button 
                                onClick={() => {
                                    setShowDetailsModal(false);
                                    handleRemove(detailedGig.gig_id);
                                }} 
                                className="btn-logout"
                                style={{ padding: '10px 24px', borderRadius: '12px' }}
                            >
                                Remove Gig
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default ManageGigs;
