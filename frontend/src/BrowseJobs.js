import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopNav from './TopNav';
import { API_BASE_URL, endpoints } from './api';
import './Dashboard.css';
import './BrowseJobs.css';
import SriLankaMap from './SriLankaMap';

function BrowseJobs() {
    const navigate = useNavigate();
    const location = useLocation();
    const [user, setUser] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedJob, setSelectedJob] = useState(null);
    const [proposal, setProposal] = useState('');
    const [applying, setApplying] = useState(false);
    const [toast, setToast] = useState({ show: false, message: '', type: 'success' });
    const [filters, setFilters] = useState({ category: '', minBudget: '', maxBudget: '', jobType: '' });

    const categories = ["Web Development", "AI & Machine Learning", "Graphic Design", "Digital Marketing"];

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (!storedUser) {
            navigate('/login');
            return;
        }
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        fetchJobs(parsedUser.user_id);

        // Check for search query in URL
        const params = new URLSearchParams(location.search);
        const query = params.get('q');
        if (query) {
            setSearchTerm(query);
        }
    }, [navigate, location.search]);

    const fetchJobs = async (userId) => {
        try {
            const response = await fetch(endpoints.jobs.personalized(userId));
            const data = await response.json();
            if (Array.isArray(data)) {
                setJobs(data);
            } else {
                console.warn('Expected array of jobs, but got:', data);
                setJobs([]);
            }
        } catch (error) {
            console.error('Error fetching jobs:', error);
        } finally {
            setLoading(false);
        }
    };

    if (!user) return null;

    const filteredJobs = (Array.isArray(jobs) ? jobs : []).filter(job => {
        const matchesSearch = job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                             job.description.toLowerCase().includes(searchTerm.toLowerCase());
        
        const matchesCategory = !filters.category || 
                               (job.category && job.category.toLowerCase() === filters.category.toLowerCase()) ||
                               job.title.toLowerCase().includes(filters.category.toLowerCase());
        
        const budget = Number(job.budget);
        const matchesMinBudget = !filters.minBudget || budget >= Number(filters.minBudget);
        const matchesMaxBudget = !filters.maxBudget || budget <= Number(filters.maxBudget);
        
        return matchesSearch && matchesCategory && matchesMinBudget && matchesMaxBudget;
    });

    const handleFilterChange = (field, value) => {
        setFilters(prev => ({ ...prev, [field]: value }));
    };

    const resetFilters = () => {
        setFilters({ category: '', minBudget: '', maxBudget: '', jobType: '' });
        setSearchTerm('');
    };

    const showToast = (message, type = 'success') => {
        setToast({ show: true, message, type });
        setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 3000);
    };

    const submitApplication = async () => {
        if (!selectedJob) return;
        setApplying(true);
        try {
            const response = await fetch(endpoints.jobs.apply, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    job_id: selectedJob.job_id || selectedJob.id,
                    freelancer_id: user.user_id,
                    proposal: proposal
                })
            });
            const data = await response.json();
            if (response.ok) {
                showToast('Application submitted successfully!', 'success');
                setSelectedJob(null);
                setProposal('');
            } else {
                showToast(data.message || 'Error submitting application', 'error');
            }
        } catch (error) {
            console.error('Apply error:', error);
            showToast('Failed to connect to the server', 'error');
        } finally {
            setApplying(false);
        }
    };

    return (
        <div className="dashboard-container">
            
            <Sidebar user={user} />

            <main className="dashboard-main">
                <TopNav user={user} isFreelancer={true} API_BASE_URL={API_BASE_URL} />

                <div className="dashboard-content-wrapper">
                    <div className="dashboard-center-content">
                        {/* Internal Search Bar */}
                        <div className="internal-search" style={{ marginBottom: '32px' }}>
                            <input
                                type="text"
                                className="form-input-large"
                                placeholder="Search jobs by title, skills, or keywords..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                            <button className="btn-publish" style={{ flex: 'none', padding: '0 40px' }}>
                                🔍 Search
                            </button>
                        </div>

                        {/* AI Matching Banner */}
                        <div className="ai-matching-banner">
                            <div style={{ fontSize: '24px' }}>✨</div>
                            <div className="ai-banner-content">
                                <strong>AI-Powered Job Matching Active</strong>
                                <p style={{ fontSize: '13px', margin: '4px 0 0 0', opacity: 0.9 }}>Jobs are sorted by your skill match percentage for better opportunities</p>
                            </div>
                        </div>

                        {/* Job List */}
                        <div className="job-cards-list">
                            {loading ? (
                                <div style={{ padding: '40px', textAlign: 'center' }}>Loading jobs...</div>
                            ) : filteredJobs.length > 0 ? (
                                filteredJobs.map(job => (
                                    <div key={job.job_id || job.id} className="job-redesign-card" style={{ display: 'flex', gap: '0', alignItems: 'stretch' }}>
                                        {/* Match Circle on left */}
                                        {job.matchScore !== undefined && (
                                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '20px 24px 20px 20px', borderRight: '1px solid var(--border-color)', minWidth: '90px' }}>
                                                <svg width="64" height="64" viewBox="0 0 64 64" style={{ transform: 'rotate(-90deg)' }}>
                                                    <circle cx="32" cy="32" r="26" fill="none" stroke="rgba(99,102,241,0.15)" strokeWidth="6" />
                                                    <circle
                                                        cx="32" cy="32" r="26" fill="none"
                                                        stroke={job.matchScore >= 70 ? '#10b981' : job.matchScore >= 40 ? '#f59e0b' : '#6366f1'}
                                                        strokeWidth="6"
                                                        strokeLinecap="round"
                                                        strokeDasharray={`${2 * Math.PI * 26}`}
                                                        strokeDashoffset={`${2 * Math.PI * 26 * (1 - job.matchScore / 100)}`}
                                                        style={{ transition: 'stroke-dashoffset 1s ease' }}
                                                    />
                                                </svg>
                                                <div style={{ transform: 'none', textAlign: 'center', marginTop: '6px' }}>
                                                    <div style={{ fontSize: '15px', fontWeight: '800', color: job.matchScore >= 70 ? '#10b981' : job.matchScore >= 40 ? '#f59e0b' : '#6366f1' }}>{job.matchScore}%</div>
                                                    <div style={{ fontSize: '10px', color: 'var(--text-secondary)', fontWeight: '600', letterSpacing: '0.5px' }}>MATCH</div>
                                                </div>
                                            </div>
                                        )}

                                        {/* Card Content */}
                                        <div style={{ flex: 1, padding: '20px 24px' }}>
                                        <div className="job-card-top">
                                            <div className="job-heading">
                                                <h3>
                                                    {job.title}
                                                </h3>
                                                <p className="posted-info">{new Date(job.created_at).toLocaleDateString()} &bull; {job.client_name}</p>
                                                <p style={{ margin: '4px 0 0 0', fontSize: '11px', color: '#7c3aed', fontWeight: 700, textTransform: 'uppercase' }}>
                                                    {job.industry || 'Client'} &bull; {job.location || 'Sri Lanka'}
                                                </p>
                                            </div>
                                        </div>

                                        <p className="job-summary">{job.description}</p>

                                        <div className="job-card-bottom">
                                            <div className="job-stats-row">
                                                <div className="stat-pill">💼 LKR {Number(job.budget).toLocaleString(undefined, {maximumFractionDigits: 0})}</div>
                                                <div className="stat-pill">🕒 {new Date(job.deadline).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}</div>
                                            </div>
                                            <div className="job-card-actions">
                                                <button className="btn-publish" onClick={() => setSelectedJob(job)} style={{ padding: '10px 32px' }}>Apply Now</button>
                                            </div>
                                        </div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>No jobs found.</div>
                            )}
                        </div>
                    </div>

                    {/* Right Sidebar - Filters */}
                    <aside className="creategig-info-sidebar" style={{ minWidth: '300px', flexShrink: 0 }}>
                        <div className="sidebar-card" style={{ padding: '24px', position: 'sticky', top: '24px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                                <h4 style={{ fontSize: '18px', margin: 0, color: 'var(--text-primary)' }}>Filters</h4>
                                <button 
                                    onClick={resetFilters}
                                    style={{ background: 'none', border: 'none', color: '#2e67f8', fontSize: '12px', fontWeight: '600', cursor: 'pointer' }}
                                >
                                    Reset All
                                </button>
                            </div>

                            <div className="filter-group" style={{ marginBottom: '24px' }}>
                                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '10px' }}>Category</label>
                                <select 
                                    className="form-input-large" 
                                    value={filters.category}
                                    onChange={(e) => handleFilterChange('category', e.target.value)}
                                    style={{ padding: '10px 14px', fontSize: '14px', width: '100%', cursor: 'pointer' }}
                                >
                                    <option value="">All Categories</option>
                                    {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                                </select>
                            </div>

                            <div className="filter-group" style={{ marginBottom: '24px' }}>
                                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '10px' }}>Budget Range (LKR)</label>
                                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                                    <input 
                                        type="number" 
                                        className="form-input-large" 
                                        placeholder="Min" 
                                        value={filters.minBudget}
                                        onChange={(e) => handleFilterChange('minBudget', e.target.value)}
                                        style={{ padding: '10px 14px', fontSize: '14px' }} 
                                    />
                                    <span style={{ color: 'var(--text-secondary)' }}>-</span>
                                    <input 
                                        type="number" 
                                        className="form-input-large" 
                                        placeholder="Max" 
                                        value={filters.maxBudget}
                                        onChange={(e) => handleFilterChange('maxBudget', e.target.value)}
                                        style={{ padding: '10px 14px', fontSize: '14px' }} 
                                    />
                                </div>
                            </div>

                            <div className="filter-group" style={{ marginBottom: '24px' }}>
                                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '12px' }}>Experience Level</label>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                    {['Entry Level', 'Intermediate', 'Expert'].map(level => (
                                        <label key={level} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                                            <input type="checkbox" style={{ accentColor: '#2e67f8' }} />
                                            {level}
                                        </label>
                                    ))}
                                </div>
                            </div>

                            <button className="btn-publish" style={{ width: '100%', marginTop: '8px' }}>Apply Filters</button>
                        </div>
                    </aside>
                </div>
            </main>

            {toast.show && createPortal(
                <div className="custom-toast-overlay">
                    <div className={`custom-toast ${toast.type}`}>
                        <div className="toast-icon-circle">
                            <span className="toast-icon">{toast.type === 'success' ? '✨' : '⚠️'}</span>
                        </div>
                        <h3 style={{margin: '0 0 8px 0', fontSize: '20px', color: 'var(--text-primary)'}}>{toast.type === 'success' ? 'Success!' : 'Oops!'}</h3>
                        <span className="toast-msg">{toast.message}</span>
                    </div>
                </div>,
                document.body
            )}
            
            {selectedJob && createPortal(
                <div className="custom-toast-overlay" onClick={() => setSelectedJob(null)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()} style={{ background: 'var(--card-bg)', backdropFilter: 'blur(15px)', border: '1px solid var(--border-color)', borderRadius: '24px', padding: '40px', width: '500px', maxWidth: '90%', animation: 'slideUp 0.3s ease' }}>
                        <h2 style={{ fontSize: '24px', marginBottom: '8px', color: 'var(--text-primary)' }}>Submit Proposal</h2>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '8px' }}>Applying for: <strong>{selectedJob.title}</strong></p>
                        <p style={{ color: '#7c3aed', fontSize: '12px', fontWeight: 700, marginBottom: '24px' }}>
                            📍 {selectedJob.location || 'Location Not Specified'} &bull; {selectedJob.industry || 'Industry Not Specified'}
                        </p>

                        {(selectedJob.latitude && selectedJob.longitude) && (
                            <div style={{ marginBottom: '24px' }}>
                                <SriLankaMap 
                                    lat={parseFloat(selectedJob.latitude)} 
                                    lng={parseFloat(selectedJob.longitude)} 
                                    companyName={selectedJob.client_name}
                                    industry={selectedJob.industry}
                                />
                            </div>
                        )}
                        
                        <div className="form-group" style={{ marginBottom: '24px' }}>
                            <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '10px' }}>Cover Letter / Proposal</label>
                            <textarea
                                className="form-input-large"
                                style={{ height: '120px', resize: 'none', width: '100%' }}
                                placeholder="Write your proposal here... Why should the client hire you?"
                                value={proposal}
                                onChange={(e) => setProposal(e.target.value)}
                            ></textarea>
                        </div>
                        
                        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                            <button onClick={() => setSelectedJob(null)} className="btn-save" style={{ background: 'transparent', color: '#64748b', border: '1px solid #64748b' }}>Cancel</button>
                            <button onClick={submitApplication} disabled={applying} className="btn-publish">{applying ? 'Submitting...' : 'Confirm Application'}</button>
                        </div>
                    </div>
                </div>,
                document.body
            )}
        </div>
    );
}

export default BrowseJobs;
