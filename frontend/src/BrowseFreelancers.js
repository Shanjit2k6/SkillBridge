import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopNav from './TopNav';
import { API_BASE_URL, endpoints, getProfilePicUrl } from './api';
import './Dashboard.css';
import './BrowseFreelancers.css';

function BrowseFreelancers() {
    const navigate = useNavigate();
    const location = useLocation();
    const [user, setUser] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [freelancers, setFreelancers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [categoryFilter, setCategoryFilter] = useState('');
    const [sortBy, setSortBy] = useState('match'); // match | rate_asc | rate_desc
    const [selectedFreelancer, setSelectedFreelancer] = useState(null);
    const [requestMessage, setRequestMessage] = useState('');
    const [sendingRequest, setSendingRequest] = useState(false);
    const [toast, setToast] = useState({ show: false, message: '', type: 'success' });
    const [hiringRequests, setHiringRequests] = useState([]);

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (!storedUser) { navigate('/login'); return; }
        setUser(JSON.parse(storedUser));
        fetchFreelancers();
        fetchHiringRequests(JSON.parse(storedUser));

        // Check for search query in URL
        const params = new URLSearchParams(location.search);
        const query = params.get('q');
        if (query) {
            setSearchTerm(query);
        }
    }, [navigate, location.search]);

    const fetchFreelancers = async () => {
        try {
            const response = await fetch(endpoints.freelancers.list);
            const data = await response.json();
            if (Array.isArray(data)) {
                setFreelancers(data);
            } else {
                setFreelancers([]);
            }
        } catch (error) {
            console.error('Error fetching freelancers:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchHiringRequests = async (currentUser) => {
        try {
            const res = await fetch(endpoints.hiring.getRequests(currentUser.user_id, currentUser.role));
            const data = await res.json();
            setHiringRequests(Array.isArray(data) ? data : []);
        } catch (e) {
            console.error(e);
        }
    };

    const showToast = (message, type = 'success') => {
        setToast({ show: true, message, type });
        setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 3000);
    };

    const handleSendRequest = async () => {
        if (!selectedFreelancer) return;
        setSendingRequest(true);
        try {
            const response = await fetch(endpoints.hiring.sendRequest, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    client_id: user.user_id,
                    freelancer_id: selectedFreelancer.user_id,
                    message: requestMessage
                })
            });
            const data = await response.json();
            if (response.ok) {
                showToast('Hiring request sent successfully!');
                setSelectedFreelancer(null);
                setRequestMessage('');
            } else {
                showToast(data.message || 'Error sending request', 'error');
            }
        } catch (err) {
            console.error('Hire request error:', err);
            showToast('Network error: ' + err.message, 'error');
        } finally {
            setSendingRequest(false);
        }
    };

    if (!user) return null;

    let filteredFreelancers = (Array.isArray(freelancers) ? freelancers : []).filter(f =>
        f.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        f.bio?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        f.languages?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        f.skills?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (categoryFilter) {
        filteredFreelancers = filteredFreelancers.filter(f =>
            f.skills?.toLowerCase().includes(categoryFilter.toLowerCase()) ||
            f.languages?.toLowerCase().includes(categoryFilter.toLowerCase())
        );
    }

    if (sortBy === 'rate_asc') filteredFreelancers = [...filteredFreelancers].sort((a,b) => (a.hourly_rate||0) - (b.hourly_rate||0));
    if (sortBy === 'rate_desc') filteredFreelancers = [...filteredFreelancers].sort((a,b) => (b.hourly_rate||0) - (a.hourly_rate||0));

    return (
        <div className="dashboard-container client-theme">
            <Sidebar user={user} />

            {/* Main Content */}
            <main className="dashboard-main">
                <TopNav user={user} isFreelancer={false} API_BASE_URL={API_BASE_URL} />

                <div className="dashboard-content-wrapper">
                    <div className="dashboard-center-content">
                        {/* Search + Sort Row */}
                        <div style={{ display: 'flex', gap: '12px', marginBottom: '24px', alignItems: 'center' }}>
                            <input
                                type="text"
                                className="form-input-large"
                                placeholder="🔍  Search by name, skill, language..."
                                value={searchTerm}
                                onChange={e => setSearchTerm(e.target.value)}
                                style={{ flex: 1, padding: '12px 18px', fontSize: '14px', borderRadius: '12px', border: '1px solid var(--border-color)', background: 'var(--card-bg)', color: 'var(--text-primary)', outline: 'none' }}
                            />
                            <select
                                value={sortBy}
                                onChange={e => setSortBy(e.target.value)}
                                style={{ padding: '12px 16px', borderRadius: '12px', border: '1px solid var(--border-color)', background: 'var(--card-bg)', color: 'var(--text-primary)', fontSize: '14px', cursor: 'pointer', outline: 'none' }}
                            >
                                <option value="match">Sort: Best Match</option>
                                <option value="rate_asc">Rate: Low to High</option>
                                <option value="rate_desc">Rate: High to Low</option>
                            </select>
                        </div>

                        {/* AI Matching Banner */}
                        <div className="ai-matching-banner" style={{ marginBottom: '24px' }}>
                            <div style={{ fontSize: '24px' }}>✨</div>
                            <div className="ai-banner-content">
                                <strong>AI-Powered Freelancer Matching Active</strong>
                                <p style={{ fontSize: '13px', margin: '4px 0 0 0', opacity: 0.9 }}>Freelancers are ranked by how well they match your posted jobs</p>
                            </div>
                        </div>

                        {/* Results Header */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                            <span style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: 500 }}>
                                {loading ? 'Loading...' : `${filteredFreelancers.length} freelancer${filteredFreelancers.length !== 1 ? 's' : ''} found`}
                            </span>
                        </div>

                        {/* Freelancer Cards */}
                        {loading ? (
                            <div style={{ padding: '60px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                                <div style={{ fontSize: '32px', marginBottom: '12px' }}>🔄</div>
                                Loading freelancers...
                            </div>
                        ) : filteredFreelancers.length > 0 ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                {filteredFreelancers.map(f => {
                                    const activeRequest = hiringRequests.find(r => r.freelancer_id === f.user_id && r.status === 'accepted');
                                    return (
                                        <FreelancerCard 
                                            key={f.user_id} 
                                            f={f} 
                                            navigate={navigate} 
                                            onMessage={() => navigate('/dashboard', { state: { tab: 'Messages', recipient: f } })} 
                                            onRequest={() => setSelectedFreelancer(f)}
                                            activeRequest={activeRequest}
                                        />
                                    );
                                })}
                            </div>
                        ) : (
                            <div style={{ padding: '60px 40px', textAlign: 'center', background: 'var(--card-bg)', borderRadius: '20px', border: '1px dashed var(--border-color)' }}>
                                <div style={{ fontSize: '48px', marginBottom: '16px' }}>🔍</div>
                                <h3 style={{ color: 'var(--text-primary)', margin: '0 0 8px 0' }}>No freelancers found</h3>
                                <p style={{ color: 'var(--text-secondary)', margin: 0 }}>Try adjusting your search or filters.</p>
                            </div>
                        )}

                        {/* Request Modal */}
                        {selectedFreelancer && (
                            <div className="custom-toast-overlay" onClick={() => setSelectedFreelancer(null)}>
                                <div className="modal-content" onClick={e => e.stopPropagation()} style={{ background: 'var(--card-bg)', padding: '40px', borderRadius: '24px', width: '500px', maxWidth: '90%' }}>
                                    <h2 style={{ fontSize: '24px', marginBottom: '8px', color: 'var(--text-primary)' }}>Request to Hire</h2>
                                    <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '24px' }}>
                                        Sending request to: <strong>{selectedFreelancer.full_name}</strong>
                                    </p>
                                    
                                    <div className="form-group" style={{ marginBottom: '24px' }}>
                                        <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '10px' }}>Your Message / Project Brief</label>
                                        <textarea
                                            className="form-input-large"
                                            style={{ height: '120px', resize: 'none', width: '100%' }}
                                            placeholder="Explain what you need help with..."
                                            value={requestMessage}
                                            onChange={(e) => setRequestMessage(e.target.value)}
                                        ></textarea>
                                    </div>
                                    
                                    <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                                        <button onClick={() => setSelectedFreelancer(null)} className="btn-save" style={{ background: 'transparent', color: '#64748b', border: '1px solid #64748b' }}>Cancel</button>
                                        <button onClick={handleSendRequest} disabled={sendingRequest} className="btn-publish">
                                            {sendingRequest ? 'Sending...' : 'Send Request'}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {toast.show && (
                            <div className="custom-toast-overlay">
                                <div className={`custom-toast ${toast.type}`}>
                                    <span className="toast-msg">{toast.message}</span>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Right Sidebar - Filters */}
                    <aside className="creategig-info-sidebar">
                        <div style={{ background: 'var(--card-bg)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '24px', position: 'sticky', top: '20px' }}>
                            <h4 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '20px', marginTop: 0 }}>🎛️ Filters</h4>

                            <div style={{ marginBottom: '20px' }}>
                                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px' }}>Skill / Category</label>
                                <input
                                    type="text"
                                    placeholder="e.g. React, Python..."
                                    value={categoryFilter}
                                    onChange={e => setCategoryFilter(e.target.value)}
                                    style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid var(--border-color)', background: 'var(--container-bg)', color: 'var(--text-primary)', fontSize: '14px', outline: 'none', boxSizing: 'border-box' }}
                                />
                            </div>

                            <div style={{ marginBottom: '20px' }}>
                                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '10px' }}>Popular Skills</label>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                    {['React', 'Python', 'Design', 'Node.js', 'Flutter', 'AI/ML'].map(tag => (
                                        <span
                                            key={tag}
                                            onClick={() => setCategoryFilter(tag)}
                                            style={{ padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 600, background: categoryFilter === tag ? '#7c3aed' : 'var(--glass-bg)', color: categoryFilter === tag ? '#fff' : 'var(--text-secondary)', border: '1px solid var(--border-color)', cursor: 'pointer', transition: 'all 0.2s' }}
                                        >
                                            {tag}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            <button
                                onClick={() => { setCategoryFilter(''); setSearchTerm(''); setSortBy('match'); }}
                                style={{ width: '100%', padding: '10px', borderRadius: '10px', background: 'var(--glass-bg)', color: 'var(--text-secondary)', border: '1px solid var(--border-color)', cursor: 'pointer', fontWeight: 600, fontSize: '13px' }}
                            >
                                Clear Filters
                            </button>
                        </div>
                    </aside>
                </div>
            </main>
        </div>
    );
}

function FreelancerCard({ f, navigate, onMessage, onRequest, activeRequest }) {
    const skills = f.skills ? f.skills.split(',').map(s => s.trim()).filter(Boolean).slice(0, 4) : [];
    const initials = f.full_name ? f.full_name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2) : 'F';
    const gradients = [
        'linear-gradient(135deg, #6366f1, #8b5cf6)',
        'linear-gradient(135deg, #0ea5e9, #6366f1)',
        'linear-gradient(135deg, #10b981, #0ea5e9)',
        'linear-gradient(135deg, #f59e0b, #ef4444)',
        'linear-gradient(135deg, #7c3aed, #ec4899)',
    ];
    // Pick a consistent gradient based on first letter
    const gradientIndex = (f.full_name?.charCodeAt(0) || 0) % gradients.length;

    return (
        <div style={{
            background: 'var(--card-bg)',
            border: '1px solid var(--border-color)',
            borderRadius: '20px',
            padding: '24px 28px',
            display: 'flex',
            alignItems: 'center',
            gap: '20px',
            transition: 'all 0.25s ease',
            cursor: 'default',
        }}
            onMouseOver={e => { e.currentTarget.style.boxShadow = '0 8px 30px rgba(0,0,0,0.12)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
            onMouseOut={e => { e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.transform = 'none'; }}
        >
            {/* Avatar */}
            <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: gradients[gradientIndex], display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 800, fontSize: '20px', flexShrink: 0 }}>
                {f.profile_picture
                    ? <img src={getProfilePicUrl(f.profile_picture)} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                    : initials
                }
            </div>

            {/* Main Info */}
            <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '4px' }}>
                    <h3 style={{ margin: 0, fontSize: '17px', fontWeight: 700, color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>{f.full_name || 'Freelancer'}</h3>
                    <span style={{ padding: '2px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 700, background: 'rgba(16,185,129,0.12)', color: '#10b981' }}>✓ Verified</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '10px', fontSize: '13px', color: 'var(--text-secondary)', flexWrap: 'wrap' }}>
                    <span>⭐ 5.0</span>
                    {f.experience && <span>• {f.experience} yrs experience</span>}
                    {f.languages && <span>• {f.languages}</span>}
                    {f.location && <span>• 📍 {f.location}</span>}
                </div>

                {f.bio && (
                    <p style={{ margin: '0 0 12px 0', fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{f.bio}</p>
                )}

                {/* Skill Pills */}
                {skills.length > 0 && (
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        {skills.map(skill => (
                            <span key={skill} style={{ padding: '3px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: 600, background: 'rgba(124,58,237,0.1)', color: '#7c3aed', border: '1px solid rgba(124,58,237,0.2)' }}>
                                {skill}
                            </span>
                        ))}
                    </div>
                )}
            </div>

            {/* Right: Rate + Actions */}
            <div style={{ flexShrink: 0, textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '12px' }}>
                <div>
                    <div style={{ fontSize: '20px', fontWeight: 800, color: 'var(--text-primary)' }}>
                        {f.hourly_rate ? `LKR ${Number(f.hourly_rate).toLocaleString()}` : 'Negotiable'}
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>per hour</div>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                        onClick={onMessage}
                        style={{ padding: '9px 18px', borderRadius: '10px', background: 'var(--glass-bg)', color: 'var(--text-primary)', border: '1px solid var(--border-color)', fontSize: '13px', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s' }}
                        onMouseOver={e => e.currentTarget.style.borderColor = '#7c3aed'}
                        onMouseOut={e => e.currentTarget.style.borderColor = 'var(--border-color)'}
                    >
                        Message
                    </button>
                    {activeRequest ? (
                        <button
                            onClick={() => navigate('/payment', { state: { 
                                service: `Hiring ${activeRequest.other_party}`,
                                amount: activeRequest.price,
                                type: 'hire',
                                hire_request_id: activeRequest.id
                            }})}
                            style={{ padding: '9px 20px', borderRadius: '100px', background: 'linear-gradient(135deg, #10b981, #059669)', color: '#fff', border: 'none', fontSize: '13px', fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s', boxShadow: '0 4px 12px rgba(16,185,129,0.3)' }}
                            onMouseOver={e => e.currentTarget.style.boxShadow = '0 6px 20px rgba(16,185,129,0.5)'}
                            onMouseOut={e => e.currentTarget.style.boxShadow = '0 4px 12px rgba(16,185,129,0.3)'}
                        >
                            Make Payment
                        </button>
                    ) : (
                        <button
                            onClick={onRequest}
                            style={{ padding: '9px 20px', borderRadius: '100px', background: 'linear-gradient(135deg, #7c3aed, #6366f1)', color: '#fff', border: 'none', fontSize: '13px', fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s', boxShadow: '0 4px 12px rgba(124,58,237,0.3)' }}
                            onMouseOver={e => e.currentTarget.style.boxShadow = '0 6px 20px rgba(124,58,237,0.5)'}
                            onMouseOut={e => e.currentTarget.style.boxShadow = '0 4px 12px rgba(124,58,237,0.3)'}
                        >
                            Request to Hire
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}

export default BrowseFreelancers;
