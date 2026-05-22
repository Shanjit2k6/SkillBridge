import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopNav from './TopNav';
import { API_BASE_URL, endpoints, getProfilePicUrl } from './api';
import './Dashboard.css';
import './BrowseFreelancers.css'; // Reuse marketplace styles

function BrowseGigs() {
    const navigate = useNavigate();
    const location = useLocation();
    const [user, setUser] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [gigs, setGigs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [categoryFilter, setCategoryFilter] = useState('');
    const [selectedGig, setSelectedGig] = useState(null);
    const [requestMessage, setRequestMessage] = useState('');
    const [sendingRequest, setSendingRequest] = useState(false);
    const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (!storedUser) { navigate('/login'); return; }
        setUser(JSON.parse(storedUser));
        fetchGigs();
        
        const params = new URLSearchParams(location.search);
        const query = params.get('q');
        if (query) setSearchTerm(query);
    }, [navigate, location.search]);

    const fetchGigs = async () => {
        try {
            const response = await fetch(endpoints.gigs.list);
            const data = await response.json();
            setGigs(data);
        } catch (error) {
            console.error('Error fetching gigs:', error);
        } finally {
            setLoading(false);
        }
    };

    const showToast = (message, type = 'success') => {
        setToast({ show: true, message, type });
        setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 3000);
    };

    const handleAssignNow = async () => {
        if (!selectedGig) return;
        setSendingRequest(true);
        try {
            const response = await fetch(endpoints.hiring.sendRequest, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    client_id: user.user_id,
                    freelancer_id: selectedGig.freelancer_id,
                    gig_id: selectedGig.gig_id, // Link to the specific gig
                    message: requestMessage || `I'm interested in your gig: ${selectedGig.title}`
                })
            });
            const data = await response.json();
            if (response.ok) {
                showToast('Hiring request sent successfully!');
                setSelectedGig(null);
                setRequestMessage('');
            } else {
                showToast(data.message || 'Error sending request', 'error');
            }
        } catch (err) {
            console.error('Assign error:', err);
            showToast('Network error', 'error');
        } finally {
            setSendingRequest(false);
        }
    };

    if (!user) return null;

    const filteredGigs = gigs.filter(g =>
        (g.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        g.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        g.category?.toLowerCase().includes(searchTerm.toLowerCase())) &&
        (categoryFilter === '' || g.category === categoryFilter)
    );

    return (
        <div className="dashboard-container client-theme">
            {toast.show && (
                <div className="custom-toast-overlay">
                    <div className={`custom-toast ${toast.type}`}>
                        <p className="toast-msg">{toast.message}</p>
                    </div>
                </div>
            )}
            <Sidebar user={user} />

            <main className="dashboard-main">
                <TopNav user={user} isFreelancer={false} API_BASE_URL={API_BASE_URL} />

                <div className="dashboard-content-wrapper">
                    <div className="dashboard-center-content">
                        <div style={{ display: 'flex', gap: '12px', marginBottom: '24px', alignItems: 'center' }}>
                            <input
                                type="text"
                                className="form-input-large"
                                placeholder="🔍 Search for professional services (e.g. Logo Design, Web Development)..."
                                value={searchTerm}
                                onChange={e => setSearchTerm(e.target.value)}
                                style={{ flex: 1 }}
                            />
                        </div>

                        <div className="ai-matching-banner" style={{ marginBottom: '24px' }}>
                            <div style={{ fontSize: '24px' }}>✨</div>
                            <div className="ai-banner-content">
                                <strong>SkillBridge AI Search</strong>
                                <p style={{ fontSize: '13px', margin: '4px 0 0 0', opacity: 0.9 }}>Browsing all available professional gigs indexed by category.</p>
                            </div>
                        </div>

                        {loading ? (
                            <div style={{ padding: '60px', textAlign: 'center' }}>🔄 Loading marketplace...</div>
                        ) : filteredGigs.length > 0 ? (
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
                                {filteredGigs.map(gig => (
                                    <GigCard 
                                        key={gig.gig_id} 
                                        gig={gig} 
                                        onAssign={() => setSelectedGig(gig)}
                                        onViewFreelancer={() => navigate(`/profile/${gig.freelancer_id}`)}
                                    />
                                ))}
                            </div>
                        ) : (
                            <div style={{ padding: '60px', textAlign: 'center' }}>No gigs found matching your criteria.</div>
                        )}

                        {selectedGig && (
                            <div className="custom-toast-overlay" onClick={() => setSelectedGig(null)}>
                                <div className="modal-content" onClick={e => e.stopPropagation()} style={{ background: 'var(--card-bg)', padding: '40px', borderRadius: '24px', width: '500px', maxWidth: '90%' }}>
                                    <h2 style={{ color: 'var(--text-primary)', marginBottom: '12px' }}>Assign Gig</h2>
                                    <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
                                        You are requesting to hire for: <strong>{selectedGig.title}</strong>
                                    </p>
                                    <div className="form-group" style={{ marginBottom: '24px' }}>
                                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>Project Details</label>
                                        <textarea
                                            className="form-input-large"
                                            style={{ height: '120px', width: '100%', resize: 'none' }}
                                            placeholder="Tell the freelancer about your requirements..."
                                            value={requestMessage}
                                            onChange={e => setRequestMessage(e.target.value)}
                                        />
                                    </div>
                                    <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                                        <button onClick={() => setSelectedGig(null)} className="btn-edit-outline">Cancel</button>
                                        <button onClick={handleAssignNow} disabled={sendingRequest} className="btn-publish">
                                            {sendingRequest ? 'Sending...' : 'Assign Now'}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    <aside className="creategig-info-sidebar">
                        <div className="sidebar-info-card">
                            <h4 style={{ margin: '0 0 16px 0' }}>📂 Categories</h4>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                {['All', 'Web Development', 'UI/UX Design', 'AI & Machine Learning', 'Graphic Design'].map(cat => (
                                    <button 
                                        key={cat}
                                        onClick={() => setCategoryFilter(cat === 'All' ? '' : cat)}
                                        style={{
                                            textAlign: 'left',
                                            padding: '10px 14px',
                                            borderRadius: '10px',
                                            border: '1px solid var(--border-color)',
                                            background: (categoryFilter === cat || (cat === 'All' && categoryFilter === '')) ? 'rgba(124,58,237,0.1)' : 'transparent',
                                            color: (categoryFilter === cat || (cat === 'All' && categoryFilter === '')) ? '#7c3aed' : 'var(--text-secondary)',
                                            cursor: 'pointer',
                                            fontSize: '14px',
                                            fontWeight: 600
                                        }}
                                    >
                                        {cat}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </aside>
                </div>
            </main>
        </div>
    );
}

function GigCard({ gig, onAssign, onViewFreelancer }) {
    return (
        <div className="gig-card-elite" style={{ padding: '20px', height: '100%', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#7c3aed', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '12px',
                     fontWeight: 800 }}>
                    {gig.profile_picture ? (
                        <img src={getProfilePicUrl(gig.profile_picture)} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                    ) : gig.full_name?.charAt(0) || 'F'}
                </div>
                <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', cursor: 'pointer' }} onClick={onViewFreelancer}>
                    {gig.full_name}
                </span>
            </div>
            
            <div className="gig-category-tag" style={{ marginBottom: '12px' }}>{gig.category}</div>
            <h3 style={{ fontSize: '17px', margin: '0 0 10px 0', color: 'var(--text-primary)', fontWeight: 700 }}>{gig.title}</h3>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: '0 0 20px 0', flex: 1, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                {gig.description}
            </p>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-color)', paddingTop: '16px', gap: '12px', flexWrap: 'wrap' }}>
                <div style={{ minWidth: '100px' }}>
                    <span style={{ display: 'block', fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 700, textTransform: 'uppercase' }}>Price</span>
                    <span style={{ fontSize: '18px', fontWeight: 800, color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>LKR {Number(gig.price).toLocaleString()}</span>
                </div>
                <button onClick={onAssign} className="btn-publish" style={{ padding: '10px 24px', fontSize: '13px', whiteSpace: 'nowrap', flexShrink: 0 }}>
                    Assign Now
                </button>
            </div>
        </div>
    );
}

export default BrowseGigs;
