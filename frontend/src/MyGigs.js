import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopNav from './TopNav';
import { API_BASE_URL, endpoints } from './api';
import './Dashboard.css';
import './CreateGig.css'; // Reuse form styles for consistency

function MyGigs() {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [gigs, setGigs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState({ show: false, message: '', type: 'success' });
    const [confirmModal, setConfirmModal] = useState({ show: false, gigId: null });

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (!storedUser) {
            navigate('/login');
            return;
        }
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        fetchMyGigs(parsedUser.user_id);
    }, [navigate]);

    const fetchMyGigs = async (userId) => {
        try {
            const response = await fetch(endpoints.gigs.freelancer(userId));
            const data = await response.json();
            setGigs(data);
        } catch (error) {
            console.error('Error fetching my gigs:', error);
            showToast('Failed to load gigs', 'error');
        } finally {
            setLoading(false);
        }
    };

    const showToast = (message, type = 'success') => {
        setToast({ show: true, message, type });
        setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 3000);
    };

    const handleDeleteClick = (gigId) => {
        setConfirmModal({ show: true, gigId });
    };

    const confirmDelete = async () => {
        const gigId = confirmModal.gigId;
        if (!gigId) return;

        try {
            const response = await fetch(endpoints.gigs.remove(gigId), {
                method: 'DELETE',
            });
            if (response.ok) {
                showToast('Gig deleted successfully');
                setGigs(gigs.filter(g => g.gig_id !== gigId));
            } else {
                const data = await response.json();
                showToast(data.message || 'Error deleting gig', 'error');
            }
        } catch (error) {
            console.error('Error deleting gig:', error);
            showToast('Failed to delete gig', 'error');
        } finally {
            setConfirmModal({ show: false, gigId: null });
        }
    };

    if (!user) return null;

    return (
        <div className="dashboard-container freelancer-theme">
            {toast.show && (
                <div className="custom-toast-overlay">
                    <div className={`custom-toast ${toast.type}`}>
                        <div className="toast-icon-circle">
                            {toast.type === 'success' ? (
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            ) : (
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 17c-.77 1.333.192 3 1.732 3z" 
                                    strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            )}
                        </div>
                        <p className="toast-msg">{toast.message}</p>
                    </div>
                </div>
            )}
            <Sidebar user={user} />

            <main className="dashboard-main">
                <TopNav user={user} isFreelancer={true} API_BASE_URL={API_BASE_URL} />

                <div className="dashboard-content-wrapper">
                    <div className="dashboard-center-content">
                        <header style={{ 
                            marginBottom: '32px', 
                            display: 'flex', 
                            justifyContent: 'space-between', 
                            alignItems: 'center',
                            gap: '24px',
                            flexWrap: 'wrap'
                        }}>
                            <div style={{ flex: '1', minWidth: '300px' }}>
                                <h1 style={{ fontSize: '28px', color: 'var(--text-primary)', margin: '0 0 8px 0' }}>My Gigs</h1>
                                <p style={{ color: 'var(--text-secondary)', margin: 0 }}>Manage your professional services and active offers</p>
                            </div>
                            <button 
                                className="btn-publish" 
                                onClick={() => navigate('/create-gig')}
                                style={{ flex: 'none', width: 'auto', padding: '12px 24px' }}
                            >
                                + Create New Gig
                            </button>
                        </header>

                        {loading ? (
                            <div style={{ padding: '60px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                                <div style={{ fontSize: '32px', marginBottom: '12px' }}>🔄</div>
                                Loading your services...
                            </div>
                        ) : gigs.length > 0 ? (
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '24px' }}>
                                {gigs.map(gig => (
                                    <div key={gig.gig_id} className="gig-card-elite">
                                        <div className="gig-category-tag">{gig.category}</div>
                                        <h3 className="gig-title-elite">{gig.title}</h3>
                                        <p className="gig-description-elite">{gig.description}</p>
                                        <div className="gig-footer-elite">
                                            <div className="gig-price-box">
                                                <span className="price-label">Starting at</span>
                                                <span className="price-value">LKR {Number(gig.price).toLocaleString()}</span>
                                            </div>
                                            <div className="gig-delivery-box">
                                                <span>⏱️ {gig.delivery_days} days</span>
                                            </div>
                                        </div>
                                        <div className="gig-actions-elite">
                                            <button className="btn-edit-outline" onClick={() => navigate(`/edit-gig/${gig.gig_id}`)}>Edit</button>
                                            <button className="btn-delete-link" onClick={() => handleDeleteClick(gig.gig_id)}>Delete</button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div style={{ padding: '80px 40px', textAlign: 'center', background: 'var(--card-bg)', borderRadius: '24px', border: '2px dashed var(--border-color)' }}>
                                <div style={{ fontSize: '64px', marginBottom: '24px' }}>🏗️</div>
                                <h2 style={{ color: 'var(--text-primary)', margin: '0 0 12px 0' }}>No Gigs Yet</h2>
                                <p style={{ color: 'var(--text-secondary)', margin: '0 0 32px 0', maxWidth: '400px', marginLeft: 'auto', marginRight: 'auto' }}>
                                    Start offering your services to clients by creating your first professional gig.
                                </p>
                                <button className="btn-publish" onClick={() => navigate('/create-gig')}>
                                    Create My First Gig
                                </button>
                            </div>
                        )}
                    </div>

                    <aside className="creategig-info-sidebar">
                        <div className="sidebar-info-card">
                            <h4>💡 Pro Tips</h4>
                            <div className="tip-item">
                                <span className="tip-num">1</span>
                                <p>Gigs with competitive prices get 50% more orders.</p>
                            </div>
                            <div className="tip-item">
                                <span className="tip-num">2</span>
                                <p>Updating your gig description monthly keeps it fresh in searches.</p>
                            </div>
                        </div>
                    </aside>
                </div>
            </main>

            <style dangerouslySetInnerHTML={{ __html: `
                .gig-card-elite {
                    background: var(--card-bg);
                    border: 1px solid var(--border-color);
                    border-radius: 20px;
                    padding: 24px;
                    display: flex;
                    flex-direction: column;
                    transition: all 0.3s ease;
                    position: relative;
                    overflow: hidden;
                }
                .gig-card-elite:hover {
                    transform: translateY(-5px);
                    box-shadow: 0 12px 40px rgba(0,0,0,0.15);
                    border-color: #7c3aed;
                }
                .gig-category-tag {
                    display: inline-block;
                    padding: 4px 12px;
                    border-radius: 100px;
                    background: rgba(124,58,237,0.1);
                    color: #7c3aed;
                    font-size: 11px;
                    font-weight: 700;
                    text-transform: uppercase;
                    margin-bottom: 16px;
                    align-self: flex-start;
                }
                .gig-title-elite {
                    margin: 0 0 12px 0;
                    font-size: 18px;
                    font-weight: 700;
                    color: var(--text-primary);
                    line-height: 1.4;
                }
                .gig-description-elite {
                    font-size: 13px;
                    color: var(--text-secondary);
                    line-height: 1.6;
                    margin: 0 0 20px 0;
                    display: -webkit-box;
                    -webkit-line-clamp: 3;
                    -webkit-box-orient: vertical;
                    overflow: hidden;
                }
                .gig-footer-elite {
                    margin-top: auto;
                    padding-top: 20px;
                    border-top: 1px solid var(--border-color);
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 20px;
                    gap: 12px;
                    flex-wrap: wrap;
                }
                .price-label {
                    display: block;
                    font-size: 11px;
                    color: var(--text-secondary);
                    text-transform: uppercase;
                    font-weight: 600;
                }
                .price-value {
                    font-size: 18px;
                    font-weight: 800;
                    color: var(--text-primary);
                    white-space: nowrap;
                }
                .gig-delivery-box span {
                    font-size: 13px;
                    font-weight: 600;
                    color: var(--text-secondary);
                }
                .gig-actions-elite {
                    display: flex;
                    gap: 12px;
                    align-items: center;
                }
                .btn-delete-link {
                    background: none;
                    border: none;
                    color: #ef4444;
                    font-size: 13px;
                    font-weight: 600;
                    cursor: pointer;
                    padding: 8px;
                }
                .btn-delete-link:hover {
                    text-decoration: underline;
                }

                /* Custom Modal Styles */
                .modal-overlay-elite {
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: rgba(0, 0, 0, 0.4);
                    backdrop-filter: blur(8px);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    z-index: 10000;
                    animation: fadeIn 0.3s ease;
                }
                .modal-content-elite {
                    background: var(--card-bg);
                    border: 1px solid var(--border-color);
                    border-radius: 24px;
                    padding: 32px;
                    width: 90%;
                    max-width: 400px;
                    text-align: center;
                    box-shadow: 0 20px 60px rgba(0,0,0,0.3);
                    animation: scaleUp 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
                }
                .modal-icon-danger {
                    width: 64px;
                    height: 64px;
                    background: rgba(239, 68, 68, 0.1);
                    color: #ef4444;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin: 0 auto 24px;
                    font-size: 32px;
                }
                .modal-content-elite h3 {
                    font-size: 20px;
                    font-weight: 700;
                    color: var(--text-primary);
                    margin: 0 0 12px 0;
                }
                .modal-content-elite p {
                    font-size: 14px;
                    color: var(--text-secondary);
                    line-height: 1.6;
                    margin: 0 0 32px 0;
                }
                .modal-actions-elite {
                    display: flex;
                    gap: 12px;
                }
                .modal-actions-elite button {
                    flex: 1;
                    padding: 12px;
                    border-radius: 12px;
                    font-size: 14px;
                    font-weight: 700;
                    cursor: pointer;
                    transition: all 0.2s ease;
                }
                .btn-modal-cancel {
                    background: var(--bg-secondary);
                    border: 1px solid var(--border-color);
                    color: var(--text-primary);
                }
                .btn-modal-cancel:hover {
                    background: var(--border-color);
                }
                .btn-modal-confirm {
                    background: #ef4444;
                    border: none;
                    color: white;
                }
                .btn-modal-confirm:hover {
                    background: #dc2626;
                    transform: translateY(-2px);
                    box-shadow: 0 4px 12px rgba(239, 68, 68, 0.3);
                }

                @keyframes fadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                @keyframes scaleUp {
                    from { opacity: 0; transform: scale(0.9); }
                    to { opacity: 1; transform: scale(1); }
                }
            `}} />

            {/* Custom Confirmation Modal */}
            {confirmModal.show && (
                <div className="modal-overlay-elite" onClick={() => setConfirmModal({ show: false, gigId: null })}>
                    <div className="modal-content-elite" onClick={e => e.stopPropagation()}>
                        <div className="modal-icon-danger">⚠️</div>
                        <h3>Delete Service?</h3>
                        <p>Are you sure you want to remove this gig? This action is permanent and cannot be undone.</p>
                        <div className="modal-actions-elite">
                            <button className="btn-modal-cancel" onClick={() => setConfirmModal({ show: false, gigId: null })}>Cancel</button>
                            <button className="btn-modal-confirm" onClick={confirmDelete}>Confirm Delete</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default MyGigs;
