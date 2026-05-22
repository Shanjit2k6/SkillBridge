import React from 'react';
import { useNavigate } from 'react-router-dom';
import logo from './assets/skillbridge_logo.png';

const Sidebar = ({ user, activeTab, setActiveTab, onLogout }) => {
    const navigate = useNavigate();
    const isFreelancer = user?.role === 'freelancer';
    
    const [searchQuery, setSearchQuery] = React.useState('');
    const [suggestions, setSuggestions] = React.useState([]);
    const [showSuggestions, setShowSuggestions] = React.useState(false);
    const searchRef = React.useRef(null);

    const SUGGESTED_SERVICES = [
        { name: 'Web Development', icon: '🌐' },
        { name: 'Mobile App Development', icon: '📱' },
        { name: 'UI/UX Design', icon: '🎨' },
        { name: 'Python Development', icon: '🐍' },
        { name: 'React Development', icon: '⚛️' },
        { name: 'AI/ML Matching', icon: '🤖' },
        { name: 'Logo Design', icon: '✏️' },
        { name: 'Video Editing', icon: '🎬' },
        { name: 'Digital Marketing', icon: '📈' },
        { name: 'Data Science', icon: '📊' }
    ];

    React.useEffect(() => {
        const handleClickOutside = (event) => {
            if (searchRef.current && !searchRef.current.contains(event.target)) {
                setShowSuggestions(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSearchChange = (e) => {
        const value = e.target.value;
        setSearchQuery(value);
        if (value.length > 0) {
            const filtered = SUGGESTED_SERVICES.filter(s => 
                s.name.toLowerCase().includes(value.toLowerCase())
            );
            setSuggestions(filtered);
            setShowSuggestions(true);
        } else {
            setSuggestions([]);
            setShowSuggestions(false);
        }
    };

    const handleSearchSubmit = (query) => {
        const q = query || searchQuery;
        if (!q.trim()) return;
        
        setShowSuggestions(false);
        const path = isFreelancer ? '/browse-jobs' : '/browse-freelancers';
        navigate(`${path}?q=${encodeURIComponent(q.trim())}`);
    };

    const handleNav = (tab, path) => {
        if (setActiveTab) {
            setActiveTab(tab);
            if (path === '/dashboard' || window.location.pathname !== '/dashboard') {
                navigate('/dashboard', { state: { tab: tab } });
            }
        } else {
            navigate(path || '/dashboard', { state: { tab: tab } });
        }
    };

    const handleLogout = () => {
        if (onLogout) {
            onLogout();
        } else {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            navigate('/login');
        }
    };

    return (
        <aside className="dashboard-sidebar">
            <div className="sidebar-logo" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
                <img src={logo} alt="SkillBridge" />
            </div>

            <div className="sidebar-search" ref={searchRef}>
                <input 
                    type="text" 
                    placeholder="Search for any service..." 
                    value={searchQuery}
                    onChange={handleSearchChange}
                    onKeyPress={(e) => e.key === 'Enter' && handleSearchSubmit()}
                />
                
                {showSuggestions && (
                    <div className="search-suggestions-dropdown">
                        {suggestions.length > 0 ? (
                            suggestions.map((suggestion, index) => (
                                <div 
                                    key={index} 
                                    className="suggestion-item"
                                    onClick={() => handleSearchSubmit(suggestion.name)}
                                >
                                    <span className="suggestion-icon">{suggestion.icon}</span>
                                    <span className="suggestion-text">{suggestion.name}</span>
                                </div>
                            ))
                        ) : (
                            <div className="no-results-item">
                                Results not found
                            </div>
                        )}
                    </div>
                )}
            </div>

            <div className="sidebar-nav">
                <span className="sidebar-section-label">{user?.role?.toUpperCase()}</span>

                {isFreelancer ? (
                    <>
                        <div className="nav-link" onClick={() => navigate('/create-gig')}><span className="nav-icon">🏗️</span> Create Gig</div>
                        <div className={`nav-link ${window.location.pathname === '/my-gigs' ? 'active' : ''}`} onClick={() => navigate('/my-gigs')}><span className="nav-icon">📁</span> My Gigs</div>
                        <div className="nav-link" onClick={() => navigate('/browse-jobs')}><span className="nav-icon">🔍</span> Browse Jobs</div>
                        <div className={`nav-link ${activeTab === 'Overview' ? 'active' : ''}`} onClick={() => handleNav('Overview', '/dashboard')}><span className="nav-icon">📊</span> Dashboard</div>
                        <div className={`nav-link ${activeTab === 'Certificates' ? 'active' : ''}`} onClick={() => handleNav('Certificates', '/dashboard')}><span className="nav-icon">🎓</span> My Certificates</div>
                        <div className={`nav-link ${activeTab === 'AI Forecasts' ? 'active' : ''}`} onClick={() => handleNav('AI Forecasts', '/dashboard')}><span className="nav-icon">🔮</span> AI Forecasts</div>
                        <div className={`nav-link ${activeTab === 'Verification' ? 'active' : ''}`} onClick={() => handleNav('Verification', '/dashboard')}><span className="nav-icon">🛡️</span> Verification</div>
                        <div className={`nav-link ${activeTab === 'Messages' ? 'active' : ''}`} onClick={() => handleNav('Messages', '/dashboard')}><span className="nav-icon">💬</span> Messages</div>
                        <div className={`nav-link ${activeTab === 'Hiring Requests' ? 'active' : ''}`} onClick={() => handleNav('Hiring Requests', '/dashboard')}><span className="nav-icon">🤝</span> Hiring Requests</div>
                        <div className="nav-link" onClick={() => navigate('/profile')}><span className="nav-icon">👤</span> Profile</div>
                    </>
                ) : (
                    <>
                        <div className={`nav-link ${activeTab === 'Overview' ? 'active' : ''}`} onClick={() => handleNav('Overview', '/dashboard')}><span className="nav-icon">🏠</span> Overview</div>
                        <div className={`nav-link ${window.location.pathname === '/browse-gigs' ? 'active' : ''}`} onClick={() => navigate('/browse-gigs')}><span className="nav-icon">🛍️</span> Browse Gigs</div>
                        <div className={`nav-link ${activeTab === 'My Jobs' ? 'active' : ''}`} onClick={() => handleNav('My Jobs', '/dashboard')}><span className="nav-icon">📁</span> My Jobs</div>
                        <div className={`nav-link ${activeTab === 'AI Matching' ? 'active' : ''}`} onClick={() => handleNav('AI Matching', '/dashboard')}><span className="nav-icon">🤖</span> AI Matching</div>
                        <div className={`nav-link ${activeTab === 'Messages' ? 'active' : ''}`} onClick={() => handleNav('Messages', '/dashboard')}><span className="nav-icon">💬</span> Messages</div>
                        <div className={`nav-link ${activeTab === 'Hiring Requests' ? 'active' : ''}`} onClick={() => handleNav('Hiring Requests', '/dashboard')}><span className="nav-icon">🤝</span> Hiring Requests</div>
                        <div className={`nav-link ${activeTab === 'Fraud Status' ? 'active' : ''}`} onClick={() => handleNav('Fraud Status', '/dashboard')}><span className="nav-icon">🛡️</span> Fraud Status</div>
                        <div className="nav-link" onClick={() => navigate('/profile')}><span className="nav-icon">👤</span> Profile</div>
                        <div className={`nav-link ${window.location.pathname === '/payment' ? 'active' : ''}`} onClick={() => navigate('/payment')}><span className="nav-icon">💳</span> Payment</div>
                    </>
                )}
            </div>

            <div className="sidebar-footer">
                <div className="sidebar-ai-box">
                    <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                        <span style={{ fontSize: '18px' }}>✨</span>
                        <strong>AI Assistant</strong>
                    </div>
                    Always here to help you get the best out of SkillBridge.
                </div>
                <div className="nav-link" onClick={handleLogout} style={{ color: '#64748b' }}>
                    <span className="nav-icon">🚪</span> Logout
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;
