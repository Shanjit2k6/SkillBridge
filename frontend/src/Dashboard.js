import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import logo from './assets/skillbridge_logo.png';
import { API_BASE_URL, endpoints } from './api';
import Sidebar from './Sidebar';
import TopNav from './TopNav';
import CertificateUpload from './CertificateUpload';
import Messages from './Messages';
import AuthAnimation from './AuthAnimation';
import socket from './socket';
import './Dashboard.css';

function Dashboard() {
    const navigate = useNavigate();
    const location = useLocation();
    const [user, setUser] = useState(null);
    const [activeTab, setActiveTab] = useState('Overview');
    const [stats, setStats] = useState(null);
    const [prediction, setPrediction] = useState(null);
    const [trends, setTrends] = useState([]);
    const [showNotifications, setShowNotifications] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [showAuthAnim, setShowAuthAnim] = useState(false);

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (!storedUser || storedUser === 'undefined') {
            navigate('/login');
            return;
        }
        try {
            const parsedUser = JSON.parse(storedUser);
            setUser(parsedUser);
            fetchStats(parsedUser);

            // Handle incoming state (like from "Message" button)
            if (location.state?.tab) {
                setActiveTab(location.state.tab);
            }
        } catch (error) {
            console.error('Failed to parse user data:', error);
            localStorage.removeItem('user');
            navigate('/login');
        }
    }, [navigate, location.state]);

    const fetchStats = async (currentUser) => {
        try {
            const url = currentUser.role === 'freelancer'
                ? endpoints.stats.freelancer(currentUser.user_id)
                : endpoints.stats.client(currentUser.user_id);
            const response = await fetch(url);
            const data = await response.json();
            setStats(data);

            if (currentUser.role === 'freelancer') {
                const predRes = await fetch(endpoints.freelancers.performance(currentUser.user_id));
                const predData = await predRes.json();
                setPrediction(predData);
            }

            // Fetch Real Notifications
            const notifRes = await fetch(endpoints.notifications.get(currentUser.user_id));
            if (notifRes.ok) {
                const notifData = await notifRes.json();
                setNotifications(notifData);
            }

            // Fetch Real-time AI Market Trends
            const trendsRes = await fetch(endpoints.stats.trends);
            if (trendsRes.ok) {
                const trendsData = await trendsRes.json();
                setTrends(trendsData);
            }
        } catch (error) {
            console.error('Error fetching stats or notifications:', error);
        }
    };
    
    // Real-time Notifications Listener
    useEffect(() => {
        if (!user) return;

        const onConnect = () => {
            console.log('Dashboard Socket Joined Room:', user.user_id);
            socket.emit('join_room', user.user_id);
        };

        const onNewNotification = (notif) => {
            console.log('Real-time notification arrived:', notif);
            setNotifications(prev => [
                { id: Date.now(), unread: 1, ...notif },
                ...prev
            ]);
        };

        socket.on('connect', onConnect);
        socket.on('new_notification', onNewNotification);

        if (socket.connected) onConnect();

        return () => {
            socket.off('connect', onConnect);
            socket.off('new_notification', onNewNotification);
        };
    }, [user]);


    const handleMarkAllAsRead = async () => {
        if (!notifications.length) return;
        const userId = notifications[0].user_id;
        try {
            await fetch(endpoints.notifications.markAllRead(userId), { method: 'PATCH' });
            setNotifications(notifications.map(n => ({...n, unread: false})));
        } catch (error) {
            console.error('Failed to mark all as read:', error);
        }
    };

    const handleLogout = () => {
        setShowAuthAnim(true);
        setTimeout(() => {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            navigate('/login');
        }, 1500);
    };

    if (!user) return null;

    const isFreelancer = user.role === 'freelancer';

    const renderTabContent = () => {
        switch (activeTab) {
            case 'Overview':
                return isFreelancer ? <FreelancerOverview stats={stats} prediction={prediction} user={user} /> : <ClientOverview stats={stats} user={user} />;
            case 'My Jobs':
                return <MyJobsView user={user} />;
            case 'AI Matching':
                return <AIMatchingView user={user} />;
            case 'AI Forecasts':
            case 'AI Inflection':
                return <AIInflectionView prediction={prediction} stats={stats} user={user} trends={trends} />;
            case 'Verification':
            case 'Fraud Status':
                return <FraudStatusView user={user} />;
            case 'Certificates':
                return <CertificateUpload user={user} />;
            case 'Messages':
                return <Messages user={user} initialRecipient={location.state?.recipient} />;
            case 'Notifications':
                return <NotificationsView notifications={notifications} setNotifications={setNotifications} />;
            case 'Hiring Requests':
                return <HiringRequestsView user={user} />;
            default:
                return isFreelancer ? <FreelancerOverview stats={stats} prediction={prediction} user={user} /> : <ClientOverview stats={stats} user={user} />;
        }
    };

// ... Dashboard components ...
    return (
        <div className={`dashboard-container ${!isFreelancer ? 'client-theme' : ''}`}>
            {showAuthAnim && <AuthAnimation type="logout" message="Logging Out..." />}
            <Sidebar user={user} activeTab={activeTab} setActiveTab={setActiveTab} onLogout={handleLogout} />

            {/* Main Content */}
            <main className="dashboard-main">
                <TopNav 
                    user={user} 
                    isFreelancer={isFreelancer} 
                    notifications={notifications} 
                    showNotifications={showNotifications} 
                    setShowNotifications={setShowNotifications} 
                    handleMarkAllAsRead={handleMarkAllAsRead} 
                    setActiveTab={setActiveTab} 
                    API_BASE_URL={API_BASE_URL} 
                />

                <div className="dashboard-content-wrapper" style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: '32px', alignItems: 'start', padding: '32px' }}>
                    <div className="dashboard-center-content" style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
                        {/* Welcome Banner */}
                        <div className="welcome-banner" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--card-bg)', padding: '32px', borderRadius: '24px', border: '1px solid var(--border-color)', animation: 'slideUp 0.5s ease-out' }}>
                            <div>
                                <h2 style={{ fontSize: '32px', color: 'var(--text-primary)', marginBottom: '8px' }}>
                                    {user.isNewUser ? 'Welcome' : 'Welcome back'}, {user.full_name ? user.full_name.split(' ')[0] : 'User'}!
                                </h2>
                                <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '15px' }}>
                                    Your AI-powered workspace is ready. You have 85% profile strength.
                                </p>
                                {isFreelancer && (
                                    <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                                        <button className="btn-publish" onClick={() => navigate('/browse-jobs')} style={{ padding: '10px 24px' }}>Browse Gigs</button>
                                        <button className="btn-cancel" style={{ padding: '10px 24px' }}>Analytics</button>
                                    </div>
                                )}
                            </div>
                            {isFreelancer && (
                                <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                                    <div className="profile-strength-gauge">
                                        <svg width="80" height="80" viewBox="0 0 80 80">
                                            <circle cx="40" cy="40" r="34" fill="none" stroke="var(--border-color)" strokeWidth="6" />
                                            <circle cx="40" cy="40" r="34" fill="none" stroke="#2e67f8" strokeWidth="6" strokeDasharray="213" strokeDashoffset="32" strokeLinecap="round" transform="rotate(-90 40 40)" />
                                        </svg>
                                        <div className="gauge-text">85%</div>
                                    </div>
                                    <div style={{ textAlign: 'right' }}>
                                        <div style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600 }}>Level Status</div>
                                        <div style={{ fontSize: '18px', fontWeight: 800, color: '#10b981' }}>Expert</div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {renderTabContent()}
                    </div>

                    {/* Unified Right Sidebar */}
                    <aside className="dashboard-right-sidebar" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                        {isFreelancer ? (
                            <>
                                {/* Metrics & Skill Analytics */}

                                <div className="content-card" style={{ background: 'var(--card-bg)', padding: 0, borderRadius: '20px' }}>
                                    <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border-color)' }}>
                                        <h3 style={{ margin: 0, fontSize: '15px' }}>Skill Mastery</h3>
                                    </div>
                                    <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                        {[
                                            { skill: 'React Development', lvl: 4, prog: 85, color: '#2e67f8' },
                                            { skill: 'Node.js Systems', lvl: 3, prog: 62, color: '#10b981' }
                                        ].map(item => (
                                            <div key={item.skill}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', marginBottom: '8px' }}>
                                                    <span style={{ fontWeight: 700 }}>{item.skill}</span>
                                                    <span>Lvl {item.lvl}</span>
                                                </div>
                                                <div style={{ height: '6px', background: 'var(--border-color)', borderRadius: '3px' }}>
                                                    <div style={{ height: '100%', width: `${item.prog}%`, background: item.color, borderRadius: '3px' }}></div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="content-card" style={{ background: 'var(--card-bg)', padding: '24px', borderRadius: '20px' }}>
                                    <h3 style={{ margin: '0 0 16px 0', fontSize: '15px' }}>Market Radar</h3>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                        {[
                                            { area: 'Cloud Native', growth: '+42%' },
                                            { area: 'Web3 / AI', growth: '+38%' }
                                        ].map(opp => (
                                            <div key={opp.area} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', background: 'var(--container-bg)', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                                                <span style={{ fontSize: '12px', fontWeight: 600 }}>{opp.area}</span>
                                                <span style={{ fontSize: '11px', fontWeight: 800, color: '#10b981' }}>{opp.growth}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="sidebar-pro-tip" style={{ background: 'linear-gradient(135deg, rgba(46,103,248,0.1), rgba(124,58,237,0.1))', padding: '24px', borderRadius: '20px', border: '1px solid var(--border-color)' }}>
                                    <span style={{ fontSize: '24px' }}>💡</span>
                                    <h5 style={{ margin: '12px 0 8px 0', fontSize: '14px' }}>AI Match Tip</h5>
                                    <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
                                        Updating your tech stack daily increases visibility by **24%**.
                                    </p>
                                </div>
                            </>
                        ) : (
                            <>
                                {/* Financial Pulse */}
                                <div className="content-card" style={{ background: 'var(--card-bg)', padding: 0, borderRadius: '20px' }}>
                                    <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <h3 style={{ margin: 0, fontSize: '15px' }}>Financial Pulse</h3>
                                        <span style={{ fontSize: '11px', color: '#10b981', fontWeight: 800 }}>ON TRACK</span>
                                    </div>
                                    <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                        <div>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', marginBottom: '8px' }}>
                                                <span style={{ fontWeight: 700, color: 'var(--text-secondary)' }}>BUDGET UTILIZATION</span>
                                                <span>{stats?.total_spent > 0 ? '64%' : '0%'}</span>
                                            </div>
                                            <div style={{ height: '6px', background: 'var(--border-color)', borderRadius: '3px', overflow: 'hidden' }}>
                                                <div style={{ height: '100%', width: stats?.total_spent > 0 ? '64%' : '0%', background: 'linear-gradient(90deg, #2e67f8, #6366f1)', borderRadius: '3px' }}></div>
                                            </div>
                                        </div>
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                            <div style={{ padding: '12px', background: 'var(--container-bg)', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                                                <div style={{ fontSize: '10px', color: 'var(--text-secondary)', fontWeight: 700, marginBottom: '4px' }}>AVG. GIG PRICE</div>
                                                <div style={{ fontSize: '14px', fontWeight: 800 }}>LKR 12.5K</div>
                                            </div>
                                            <div style={{ padding: '12px', background: 'var(--container-bg)', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                                                <div style={{ fontSize: '10px', color: 'var(--text-secondary)', fontWeight: 700, marginBottom: '4px' }}>SAVINGS (AI)</div>
                                                <div style={{ fontSize: '14px', fontWeight: 800, color: '#10b981' }}>12%</div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Hiring Velocity */}
                                <div className="content-card" style={{ background: 'var(--card-bg)', padding: '24px', borderRadius: '20px' }}>
                                    <h3 style={{ margin: '0 0 16px 0', fontSize: '15px' }}>Hiring Velocity</h3>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                        {[
                                            { label: 'Time to Hire', val: '2.4 Days', status: 'Fast', color: '#10b981' },
                                            { label: 'Proposal Volume', val: 'High', status: '+15%', color: '#2e67f8' }
                                        ].map(item => (
                                            <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: 'var(--container-bg)', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                                                <div>
                                                    <div style={{ fontSize: '10px', color: 'var(--text-secondary)', fontWeight: 700 }}>{item.label}</div>
                                                    <div style={{ fontSize: '13px', fontWeight: 700 }}>{item.val}</div>
                                                </div>
                                                <span style={{ fontSize: '10px', fontWeight: 800, padding: '4px 8px', borderRadius: '6px', background: `${item.color}15`, color: item.color }}>{item.status}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* AI Matching Insights */}
                                <div className="sidebar-pro-tip" style={{ background: 'linear-gradient(135deg, rgba(16,185,129,0.1), rgba(46,103,248,0.1))', padding: '24px', borderRadius: '20px', border: '1px solid var(--border-color)', position: 'relative', overflow: 'hidden' }}>
                                    <div style={{ position: 'absolute', right: '-10px', top: '-10px', fontSize: '64px', opacity: 0.1 }}>🤖</div>
                                    <span style={{ fontSize: '24px' }}>✨</span>
                                    <h5 style={{ margin: '12px 0 8px 0', fontSize: '14px', position: 'relative' }}>AI Hiring Tip</h5>
                                    <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-secondary)', lineHeight: '1.6', position: 'relative' }}>
                                        Jobs with **technical tests** receive **40% higher quality** candidates. Try adding one to your next post!
                                    </p>
                                </div>
                            </>
                        )}
                    </aside>
                </div>
            </main>
        </div>
    );
}

// --- TAB VIEWS ---

function FreelancerOverview({ stats, prediction, user }) {
    const isFreelancer = user?.role === 'freelancer';
    const navigate = useNavigate();
    const [recommendedJobs, setRecommendedJobs] = useState([]);
    const [loadingTasks, setLoadingTasks] = useState(true);

    useEffect(() => {
        const fetchRecommended = async () => {
            try {
                const res = await fetch(endpoints.jobs.personalized(user.user_id));
                const data = await res.json();
                setRecommendedJobs(data.slice(0, 4)); 
            } catch (err) {
                console.error("Error fetching recommended jobs:", err);
            } finally {
                setLoadingTasks(false);
            }
        };
        fetchRecommended();
    }, [user.user_id]);

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            {/* Primary Metrics Layer */}
            <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px' }}>
                <div className="stats-card" style={{ display: 'flex', flexDirection: 'column', padding: '24px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
                        <div className="stats-icon" style={{ background: '#f0fdf4', fontSize: '16px' }}>💵</div>
                        <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)' }}>Total Earnings</div>
                    </div>
                    <div style={{ fontSize: '28px', fontWeight: 800, color: 'var(--text-primary)' }}>LKR {stats?.total_earnings || 0}</div>
                    <div style={{ marginTop: '12px', height: '40px', display: 'flex', alignItems: 'flex-end', gap: '4px' }}>
                        {[30, 45, 35, 60, 40, 70, 50, 90].map((h, i) => (
                            <div key={i} style={{ flex: 1, height: `${h}%`, background: '#2e67f8', opacity: 0.2 + (i * 0.1), borderRadius: '2px' }}></div>
                        ))}
                    </div>
                </div>

                <div className="stats-card" style={{ display: 'flex', flexDirection: 'column', padding: '24px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
                        <div className="stats-icon" style={{ background: '#eff6ff', fontSize: '16px' }}>✨</div>
                        <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)' }}>AI Success Rate</div>
                    </div>
                    <div style={{ fontSize: '28px', fontWeight: 800, color: '#10b981' }}>{prediction?.successProbability || 88}%</div>
                    <p style={{ margin: '8px 0 0 0', fontSize: '12px', color: 'var(--text-secondary)' }}>Top 5% in {user.skill || 'Tech'}</p>
                </div>

                <div className="stats-card" style={{ display: 'flex', flexDirection: 'column', padding: '24px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
                        <div className="stats-icon" style={{ background: '#f5f3ff', fontSize: '16px' }}>📁</div>
                        <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)' }}>Active Gigs</div>
                    </div>
                    <div style={{ fontSize: '28px', fontWeight: 800, color: 'var(--text-primary)' }}>{stats?.active_projects || 0}</div>
                    <div style={{ display: 'flex', gap: '4px', marginTop: '12px' }}>
                        {[1, 2, 3].map(i => <div key={i} style={{ width: '8px', height: '8px', borderRadius: '50%', background: i <= (stats?.active_projects || 0) ? '#8b5cf6' : 'var(--border-color)' }}></div>)}
                    </div>
                </div>
            </div>

            {/* AI Career Insights Layer */}
            <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '32px' }}>
                <div className="content-card" style={{ padding: '28px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                        <h3 style={{ margin: 0, fontSize: '16px' }}>⚡ Real-time AI Match Feed</h3>
                        <a href="/browse-jobs" style={{ fontSize: '12px', color: '#2e67f8', textDecoration: 'none', fontWeight: 600 }}>Explore Gigs</a>
                    </div>
                    {loadingTasks ? (
                        <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>Analyzing market matches...</div>
                    ) : recommendedJobs.length > 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            {recommendedJobs.map(job => (
                                <div key={job.id} style={{ padding: '16px', border: '1px solid var(--border-color)', borderRadius: '16px', background: 'var(--container-bg)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', transition: 'transform 0.2s', cursor: 'pointer' }}>
                                    <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                                        <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'var(--card-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', border: '1px solid var(--border-color)' }}>💼</div>
                                        <div>
                                            <h4 style={{ margin: '0 0 4px 0', fontSize: '14px', fontWeight: 700 }}>{job.title}</h4>
                                            <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-secondary)' }}>LKR {Number(job.budget).toLocaleString()} &bull; <span style={{ color: '#10b981', fontWeight: 700 }}>Match: {job.matchScore || 92}%</span></p>
                                        </div>
                                    </div>
                                    <button 
                                        onClick={() => navigate(`/browse-jobs?q=${encodeURIComponent(job.title)}`)}
                                        style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--card-bg)', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}
                                    >
                                        View
                                    </button>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div style={{ padding: '32px', textAlign: 'center', color: 'var(--text-secondary)', border: '1px dashed var(--border-color)', borderRadius: '16px' }}>No matches found for your current profile.</div>
                    )}

                    {/* Predictive Upskilling - Elite Roadmap Feature */}
                    {isFreelancer && (
                        <div className="upskilling-card">
                            <div className="upskilling-title">🚀 Predictive Upskilling</div>
                            <p className="upskilling-desc">
                                SkillBridge AI predicts a shift in market demand. Mastering these skills could increase your match rate by up to 40% in the next 73 days.
                            </p>
                            <div className="upskilling-grid">
                                <div className="course-mini-card"><span>🤖</span> AI Integration</div>
                                <div className="course-mini-card"><span>📦</span> Microservices</div>
                                <div className="course-mini-card"><span>🌍</span> Web3/mBERT</div>
                            </div>
                        </div>
                    )}
                </div>

                <div className="content-card" style={{ padding: '28px' }}>
                    <h3 style={{ margin: '0 0 20px 0', fontSize: '16px' }}>Career Roadmap</h3>
                    <div className="roadmap-container" style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
                        {[
                            { step: 'Profile Verification', status: 'Completed', icon: '✅', active: false },
                            { step: 'Skill Leveling (Lvl 4)', status: 'In Progress', icon: '⚡', active: true },
                            { step: 'Premium Badge', status: 'Upcoming', icon: '💎', active: false }
                        ].map((item, idx, arr) => (
                            <div key={idx} className="roadmap-step" style={{ display: 'flex', gap: '20px', position: 'relative', paddingBottom: idx === arr.length - 1 ? '0' : '24px', opacity: item.status === 'Upcoming' ? 0.6 : 1 }}>
                                <div className="roadmap-dot-wrapper" style={{ position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                    <div style={{ 
                                        width: '18px', height: '18px', borderRadius: '50%', 
                                        background: item.active ? '#2e67f8' : item.status === 'Completed' ? '#10b981' : 'var(--border-color)', 
                                        border: '4px solid var(--card-bg)', flexShrink: 0,
                                        boxShadow: item.active ? '0 0 0 4px rgba(46,103,248,0.1)' : 'none'
                                    }}></div>
                                </div>
                                <div style={{ paddingBottom: '4px' }}>
                                    <h4 style={{ margin: '0 0 2px 0', fontSize: '14px', fontWeight: 700 }}>{item.step}</h4>
                                    <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 500 }}>{item.status}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                    <div style={{ marginTop: '28px', padding: '20px', background: 'var(--container-bg)', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
                        <div style={{ fontSize: '11px', fontWeight: 800, color: 'var(--text-secondary)', marginBottom: '16px', letterSpacing: '0.05em', display: 'flex', justifyContent: 'space-between' }}>
                            <span>MONTHLY WORK DENSITY</span>
                            <span style={{ opacity: 0.7 }}>APRIL 2026</span>
                        </div>
                        <div style={{ display: 'flex', gap: '8px' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', fontSize: '9px', fontWeight: 700, color: 'var(--text-secondary)', padding: '2px 0' }}>
                                <span>M</span>
                                <span>W</span>
                                <span>F</span>
                            </div>
                            <div style={{ flex: 1 }}>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '6px' }}>
                                    {Array.from({ length: 28 }).map((_, i) => (
                                        <div key={i} style={{ 
                                            aspectRatio: '1/1', 
                                            background: i % 7 === 0 || i % 5 === 0 ? '#10b981' : i % 3 === 0 ? '#34d399' : '#eef2f6', 
                                            borderRadius: '3px', 
                                            opacity: 0.4 + (Math.random() * 0.6),
                                            transition: 'transform 0.2s'
                                        }}></div>
                                    ))}
                                </div>
                            </div>
                        </div>
                        <div style={{ marginTop: '12px', display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '6px', fontSize: '9px', fontWeight: 600, color: 'var(--text-secondary)' }}>
                            <span>Less</span>
                            <div style={{ display: 'flex', gap: '2px' }}>
                                <div style={{ width: '8px', height: '8px', background: '#eef2f6', borderRadius: '1px' }}></div>
                                <div style={{ width: '8px', height: '8px', background: '#34d399', borderRadius: '1px' }}></div>
                                <div style={{ width: '8px', height: '8px', background: '#10b981', borderRadius: '1px' }}></div>
                            </div>
                            <span>More</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function AIInflectionView({ prediction, stats, user, trends }) {
    const isFreelancer = user?.role === 'freelancer';
    
    // Fallback if trends not loaded
    const displayTrends = (trends && trends.length > 0) ? trends : [
        { skill: 'AI/ML Integration', growth: '+124%', demand: 'Critical', color: '#7c3aed' },
        { skill: 'Cloud Architecture', growth: '+12%', demand: 'Stable', color: '#10b981' }
    ];

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div className="content-card" style={{ padding: '32px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '32px' }}>
                    <div>
                        <h3 className="content-card-title" style={{ margin: 0, fontSize: '20px' }}>AI Skill Inflection Predictor</h3>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '14px', margin: '8px 0 0 0' }}>
                            Forecasting the next shift in the digital economy based on your profile.
                        </p>
                    </div>
                    <div className="mode-badge" style={{ background: 'rgba(124,58,237,0.1)', color: '#7c3aed', border: '1px solid rgba(124,58,237,0.2)' }}>
                        Live Analysis
                    </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px' }}>
                    {/* Left Side: Market Temperature */}
                    <div style={{ padding: '24px', background: 'var(--container-bg)', borderRadius: '20px', border: '1px solid var(--border-color)' }}>
                        <h4 style={{ margin: '0 0 16px 0', fontSize: '14px', fontWeight: 700 }}>Market Demand Heatmap</h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            {displayTrends.map((t, idx) => (
                                <div key={t.skill + idx}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '8px' }}>
                                        <span style={{ fontWeight: 600 }}>{t.skill}</span>
                                        <span style={{ color: t.growth.startsWith('+') ? '#10b981' : '#ef4444', fontWeight: 800 }}>{t.growth}</span>
                                    </div>
                                    <div style={{ height: '8px', background: 'var(--border-color)', borderRadius: '4px', overflow: 'hidden' }}>
                                        <div style={{ 
                                            height: '100%', 
                                            width: t.demand === 'Critical' ? '95%' : t.demand === 'High' ? '70%' : '45%', 
                                            background: t.color,
                                            borderRadius: '4px'
                                        }}></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Right Side: Personal Trajectory */}
                    <div style={{ padding: '24px', background: 'linear-gradient(135deg, rgba(46,103,248,0.05), rgba(124,58,237,0.05))', borderRadius: '20px', border: '1px solid var(--border-color)' }}>
                        <h4 style={{ margin: '0 0 16px 0', fontSize: '14px', fontWeight: 700 }}>Your Career Trajectory</h4>
                        <div style={{ textAlign: 'center', padding: '10px 0' }}>
                            <div style={{ fontSize: '42px', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '4px' }}>
                                {prediction?.successProbability || 85}%
                            </div>
                            <div style={{ fontSize: '12px', color: '#10b981', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px' }}>
                                {prediction?.predictionLabel || "Optimal"} Strength
                            </div>
                        </div>
                        <div style={{ marginTop: '20px', padding: '16px', background: 'var(--card-bg)', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                            <div style={{ fontSize: '13px', fontWeight: 600, marginBottom: '8px' }}>🚀 Pro Recommendation</div>
                            <p style={{ margin: 0, fontSize: '11px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                                Based on current market inflection, mastering **{displayTrends[0]?.skill || 'TensorFlow.js'}** could increase your match rate significantly in the next quarter.
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom Row: Inflection Tiles */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px' }}>
                <div className="content-card" style={{ padding: '24px' }}>
                    <div style={{ fontSize: '24px', marginBottom: '12px' }}>📊</div>
                    <h5 style={{ margin: '0 0 8px 0' }}>Job Scarcity Index</h5>
                    <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-secondary)' }}>Current supply in {user.skills?.split(',')[0] || 'your area'} is low. Rates are rising.</p>
                </div>
                <div className="content-card" style={{ padding: '24px' }}>
                    <div style={{ fontSize: '24px', marginBottom: '12px' }}>⚡</div>
                    <h5 style={{ margin: '0 0 8px 0' }}>Skill Velocity</h5>
                    <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-secondary)' }}>You acquired 2 new skills this month. You're in the top 10%.</p>
                </div>
                <div className="content-card" style={{ padding: '24px' }}>
                    <div style={{ fontSize: '24px', marginBottom: '12px' }}>🏆</div>
                    <h5 style={{ margin: '0 0 8px 0' }}>Earning Potential</h5>
                    <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-secondary)' }}>Projected LKR {((stats?.total_earnings || 50000) * 1.4).toLocaleString()} if current growth holds.</p>
                </div>
            </div>
        </div>
    );
}

function HiringRequestsView({ user }) {
    const isFreelancer = user.role === 'freelancer';
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [respPrice, setRespPrice] = useState({});

    useEffect(() => {
        fetchRequests();
    }, []);

    const fetchRequests = async () => {
        try {
            const res = await fetch(endpoints.hiring.getRequests(user.user_id, user.role));
            const data = await res.json();
            setRequests(data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const [submittingAction, setSubmittingAction] = useState(null);

    const handleAction = async (requestId, status, priceOverride = null) => {
        const price = priceOverride !== null ? priceOverride : respPrice[requestId];
        
        console.log(`DEBUG: handleAction - ID: ${requestId}, Status: ${status}, Price: ${price}`);

        if ((status === 'accepted' || status === 'quoted') && (price === undefined || price === null || price === '' || isNaN(price))) {
            alert('Please assign a valid price before accepting.');
            return;
        }

        setSubmittingAction(requestId);
        try {
            const res = await fetch(endpoints.hiring.respond, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ request_id: requestId, status, price: price || 0 })
            });
            
            const data = await res.json();
            console.log("DEBUG: Response from server:", data);

            if (res.ok) {
                fetchRequests();
            } else {
                alert(`Error: ${data.message || 'Failed to update request'}`);
            }
        } catch (e) {
            console.error("DEBUG: Fetch error:", e);
            alert("Network error. Please check your connection.");
        } finally {
            setSubmittingAction(null);
        }
    };

    const navigate = useNavigate();

    return (
        <div className="content-card">
            <h3 className="content-card-title">🤝 Hiring Requests</h3>
            {loading ? (
                <div style={{ padding: '40px', textAlign: 'center' }}>Loading requests...</div>
            ) : requests.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', padding: '24px' }}>
                    {requests.map(req => (
                        <div key={req.id} style={{ 
                            padding: '24px', 
                            background: 'var(--container-bg)', 
                            borderRadius: '16px', 
                            border: '1px solid var(--border-color)',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center'
                        }}>
                            <div style={{ flex: 1 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                                    <strong style={{ fontSize: '16px' }}>{isFreelancer ? `Client: ${req.other_party}` : `Freelancer: ${req.other_party}`}</strong>
                                    <span className={`status-badge-small ${req.status}`} style={{
                                        background: req.status === 'accepted' || req.status === 'paid' ? 'rgba(16,185,129,0.1)' : req.status === 'quoted' || req.status === 'pending' ? 'rgba(245,158,11,0.1)' : 'rgba(239,68,68,0.1)',
                                        color: req.status === 'accepted' || req.status === 'paid' ? '#10b981' : req.status === 'quoted' || req.status === 'pending' ? '#f59e0b' : '#ef4444',
                                        padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 700
                                    }}>{req.status.toUpperCase()}</span>
                                </div>
                                <p style={{ fontSize: '14px', color: 'var(--text-secondary)', margin: '0 0 12px 0' }}>{req.message}</p>
                                 {req.price && (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '12px' }}>
                                        <div style={{ fontSize: '14px', fontWeight: 700, color: '#7c3aed' }}>
                                            Price: LKR {Number(req.price).toLocaleString()}
                                        </div>
                                        {req.status === 'accepted' || req.status === 'paid' ? (
                                            <div className="blockchain-badge">
                                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                                    <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" strokeLinecap="round" strokeLinejoin="round"/>
                                                </svg>
                                                B-Chain Verified
                                            </div>
                                        ) : null}
                                    </div>
                                )}
                            </div>

                            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                                {isFreelancer && req.status === 'pending' && (
                                    <>
                                        <input 
                                            type="number" 
                                            placeholder="Assign Price (LKR)" 
                                            className="form-input-large"
                                            style={{ width: '160px', padding: '8px 12px' }}
                                            onChange={e => setRespPrice({...respPrice, [req.id]: e.target.value})}
                                        />
                                        <button onClick={() => handleAction(req.id, 'accepted')} className="btn-publish" style={{ padding: '8px 20px' }} disabled={submittingAction === req.id}>
                                            {submittingAction === req.id ? '...' : 'Accept'}
                                        </button>
                                        <button onClick={() => handleAction(req.id, 'rejected')} className="btn-cancel" style={{ padding: '8px 20px' }} disabled={submittingAction === req.id}>
                                            {submittingAction === req.id ? '...' : 'Decline'}
                                        </button>
                                    </>
                                )}
                                {!isFreelancer && req.status === 'accepted' && (
                                    <button 
                                        className="btn-publish" 
                                        style={{ padding: '8px 20px' }}
                                        onClick={() => navigate('/payment', { state: { 
                                            service: `Hiring ${req.other_party}`,
                                            amount: req.price,
                                            type: 'hire',
                                            hire_request_id: req.id
                                        }})}
                                        disabled={submittingAction === req.id}
                                    >
                                        Make Payment
                                    </button>
                                )}
                                {(req.status === 'accepted' || req.status === 'quoted') && (
                                    <button 
                                        className="btn-edit-outline" 
                                        style={{ padding: '8px 20px' }}
                                        onClick={() => navigate('/dashboard', { state: { tab: 'Messages', recipient: 
                                            { user_id: isFreelancer ? req.client_id : req.freelancer_id, full_name: req.other_party } } })}
                                    >
                                        Chat
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div style={{ padding: '80px 40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                    <div style={{ fontSize: '48px', marginBottom: '16px' }}>🤝</div>
                    <p>No hiring requests found.</p>
                </div>
            )}
        </div>
    );
}

function FraudStatusView({ user }) {
    const isFake = user.is_fake;
    return (
        <div className="content-card">
            <h3 className="content-card-title">AI Fraud Detection & Security</h3>
            <div style={{ padding: '40px', textAlign: 'center' }}>
                <div style={{ fontSize: '48px', marginBottom: '16px' }}>{isFake ? '⚠️' : '🛡️'}</div>
                <h4 style={{ color: isFake ? '#ef4444' : '#10b981', marginBottom: '8px' }}>
                    {isFake ? 'Profile Flagged by AI' : 'Verified & Secure Profile'}
                </h4>
                <p style={{ color: '#64748b', fontSize: '14px', maxWidth: '400px', margin: '0 auto' }}>
                    {isFake 
                        ? 'Our AI engine has detected unusual similarities or suspicious patterns in your profile. Please contact support for manual verification.' 
                        : 'Your profile has been analyzed by our AI safety engine and is currently cleared. You have full access to all features.'}
                </p>
            </div>
        </div>
    );
}

function MessagesView() {
    return (
        <div className="messages-container">
            <div className="conversations-sidebar">
                <div className="conv-header">
                    <h4 style={{ marginBottom: '16px' }}>Messages</h4>
                    <input type="text" className="conv-search" placeholder="Search conversations..." />
                </div>
                <div className="conv-list">
                    <div style={{ padding: '20px', textAlign: 'center', color: '#64748b' }}>No messages yet</div>
                </div>
            </div>
            <div className="active-chat">
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8' }}>
                    Select a conversation to start chatting
                </div>
            </div>
        </div>
    );
}

// --- SHARED HELPERS ---

function ClientOverview({ stats, user }) {
    const navigate = useNavigate();
    const [recentJobs, setRecentJobs] = useState([]);
    const [recommended, setRecommended] = useState([]);
    const [loading, setLoading] = useState(true);
    const [totalProposals, setTotalProposals] = useState(0);
    const [pendingCount, setPendingCount] = useState(0);
    const [acceptedCount, setAcceptedCount] = useState(0);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const r = await fetch(endpoints.jobs.list);
                const data = await r.json();
                const myJobs = data.filter(j => j.client_id === user.user_id).sort((a,b) => new Date(b.created_at) - new Date(a.created_at));
                setRecentJobs(myJobs.slice(0, 3));

                let total = 0, pending = 0, accepted = 0;
                if (myJobs.length > 0) {
                    const allProposals = await Promise.all(myJobs.map(j =>
                        fetch(endpoints.jobs.proposals(j.job_id)).then(r2 => r2.json()).catch(() => [])
                    ));
                    allProposals.flat().forEach(p => {
                        total++;
                        if (p.status === 'pending') pending++;
                        if (p.status === 'accepted') accepted++;
                    });
                    setTotalProposals(total);
                    setPendingCount(pending);
                    setAcceptedCount(accepted);

                    const recRes = await fetch(endpoints.jobs.recommendations(myJobs[0].job_id));
                    const recData = await recRes.json();
                    setRecommended(recData.slice(0, 3));
                }
            } catch(e) {
                console.error("Dashboard fetch error:", e);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [user.user_id]);

    const pipelinePercent = (val) => totalProposals > 0 ? Math.round((val / totalProposals) * 100) : 0;

    return (
        <>
            <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
                <StatCard icon="💵" label="Total Spent" val={`LKR ${Number(stats?.total_spent || 0).toLocaleString()}`} iconBg="#fdf2f2" />
                <StatCard icon="💼" label="Posted Jobs" val={loading ? '—' : recentJobs.length} iconBg="#eff6ff" />
                <StatCard icon="📬" label="Total Proposals" val={loading ? '—' : totalProposals} iconBg="#f5f3ff" />
                <StatCard icon="✅" label="Accepted" val={loading ? '—' : acceptedCount} iconBg="#f0fdf4" />
            </div>

            {!loading && totalProposals > 0 && (
                <div className="content-card" style={{ marginTop: '28px', padding: '24px 28px' }}>
                    <h3 className="content-card-title" style={{ marginBottom: '16px' }}>Proposal Pipeline</h3>
                    <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
                        {[
                            { label: 'Pending Review', count: pendingCount, color: '#f59e0b' },
                            { label: 'Accepted', count: acceptedCount, color: '#10b981' },
                            { label: 'Rejected', count: totalProposals - pendingCount - acceptedCount, color: '#ef4444' },
                        ].map(item => (
                            <div key={item.label} style={{ flex: 1, minWidth: '140px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '8px' }}>
                                    <span style={{ color: 'var(--text-secondary)' }}>{item.label}</span>
                                    <span style={{ fontWeight: 700, color: item.color }}>{item.count}</span>
                                </div>
                                <div style={{ height: '8px', background: 'var(--glass-bg)', borderRadius: '6px', overflow: 'hidden' }}>
                                    <div style={{ height: '100%', width: `${pipelinePercent(item.count)}%`, background: item.color, borderRadius: '6px', transition: 'width 0.8s ease' }} />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <div className="dashboard-content-grid" style={{ gridTemplateColumns: '1fr 1fr', marginTop: '24px', gap: '24px' }}>
                <div className="content-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                        <h3 className="content-card-title" style={{ margin: 0 }}>My Recent Jobs</h3>
                        <span onClick={() => navigate('/post-job')} style={{ fontSize: '12px', color: '#2e67f8', cursor: 'pointer', fontWeight: 600 }}>+ Post New</span>
                    </div>
                    {loading ? (
                        <div style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>Loading jobs...</div>
                    ) : recentJobs.length > 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {recentJobs.map(job => (
                                <div key={job.job_id} style={{ padding: '14px 16px', background: 'var(--container-bg)', 
                                border: '1px solid var(--border-color)', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div>
                                        <h4 style={{ margin: '0 0 4px 0', fontSize: '14px', color: 'var(--text-primary)', fontWeight: 600 }}>{job.title}</h4>
                                        <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-secondary)' }}>
                                            LKR {Number(job.budget).toLocaleString()} &bull; {new Date(job.created_at).toLocaleDateString()}
                                        </p>
                                    </div>
                                    <span style={{ padding: '3px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 700, background: 'rgba(16,185,129,0.12)', color: '#10b981' }}>Active</span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div style={{ padding: '32px 20px', textAlign: 'center', color: 'var(--text-secondary)', background: 'var(--container-bg)', borderRadius: '12px', border: '1px dashed var(--border-color)' }}>
                            <div style={{ fontSize: '32px', marginBottom: '8px' }}>📭</div>
                            <p style={{ margin: 0, fontSize: '13px' }}>No jobs posted yet.</p>
                            <button onClick={() => navigate('/post-job')} style={{ marginTop: '12px', padding: '8px 20px', background: '#2e67f8', 
                                color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, fontSize: '13px' }}>Post Your First Job</button>
                        </div>
                    )}
                </div>

                <div className="content-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                        <h3 className="content-card-title" style={{ margin: 0 }}>AI Freelancer Picks</h3>
                        <span onClick={() => navigate('/browse-freelancers')} style={{ fontSize: '12px', color: '#2e67f8', cursor: 'pointer', fontWeight: 600 }}>View All</span>
                    </div>
                    {loading ? (
                        <div style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>Analyzing profiles...</div>
                    ) : recommended.length > 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {recommended.map((f, i) => (
                                <div key={i} style={{ padding: '14px 16px', 
                                background: 'var(--container-bg)', border: '1px solid var(--border-color)', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                                    <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', display: 'flex',
                                         alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: '13px', flexShrink: 0 }}>
                                        {f.full_name ? f.full_name.split(' ').map(n=>n[0]).join('').substring(0,2).toUpperCase() : 'F'}
                                    </div>
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <div style={{ fontWeight: 600, fontSize: '14px', color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{f.full_name}</div>
                                        <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{f.experience || 0} yrs &bull; {f.skills ? f.skills.split(',')[0] : 'Freelancer'}</div>
                                    </div>
                                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                                        <div style={{ fontSize: '15px', fontWeight: 800, color: f.matchScore >= 70 ? '#10b981' : '#f59e0b' }}>{f.matchScore}%</div>
                                        <div style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>AI Match</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div style={{ padding: '32px 20px', textAlign: 'center', color: 'var(--text-secondary)', 
                        background: 'var(--container-bg)', borderRadius: '12px', border: '1px dashed var(--border-color)' }}>
                            <div style={{ fontSize: '32px', marginBottom: '8px' }}>🤖</div>
                            <p style={{ margin: 0, fontSize: '13px' }}>Post a job to unlock AI freelancer matching!</p>
                        </div>
                    )}
                </div>
            </div>

            <div className="content-card" style={{ marginTop: '24px', background: 'linear-gradient(135deg, rgba(124,58,237,0.08), rgba(46,103,248,0.08))', border: '1px solid rgba(124,58,237,0.2)' }}>
                <h3 style={{ margin: '0 0 16px 0', fontSize: '15px', color: 'var(--text-primary)', fontWeight: 700 }}>Quick Actions</h3>
                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                    {[
                        { icon: '📝', label: 'Post a Job', action: () => navigate('/post-job') },
                        { icon: '🔍', label: 'Browse Freelancers', action: () => navigate('/browse-freelancers') },
                    ].map(item => (
                        <button key={item.label} onClick={item.action}
                            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 18px', background: 'var(--card-bg)', 
                                border: '1px solid var(--border-color)', borderRadius: '10px', cursor: 'pointer', fontSize: '13px', fontWeight: 600, 
                                color: 'var(--text-primary)', transition: 'all 0.2s' }}
                            onMouseOver={e => { e.currentTarget.style.borderColor = '#7c3aed'; e.currentTarget.style.color = '#7c3aed'; }}
                            onMouseOut={e => { e.currentTarget.style.borderColor = 'var(--border-color)'; e.currentTarget.style.color = 'var(--text-primary)'; }}
                        >
                            <span>{item.icon}</span>{item.label}
                        </button>
                    ))}
                </div>
            </div>
        </>
    );
}


function MyJobsView({ user }) {
    const navigate = useNavigate();
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [proposalCounts, setProposalCounts] = useState({});
    const [viewingProposals, setViewingProposals] = useState(null); // { job, proposals }
    const [proposalLoading, setProposalLoading] = useState(false);

    useEffect(() => {
        const fetchJobs = async () => {
            try {
                const response = await fetch(endpoints.jobs.list);
                const data = await response.json();
                const myJobs = data.filter(j => j.client_id === user.user_id);
                setJobs(myJobs);
                // Fetch proposal counts for each job
                const counts = {};
                await Promise.all(myJobs.map(async job => {
                    try {
                        const r = await fetch(endpoints.jobs.proposals(job.job_id));
                        const d = await r.json();
                        counts[job.job_id] = Array.isArray(d) ? d.length : 0;
                    } catch { counts[job.job_id] = 0; }
                }));
                setProposalCounts(counts);
            } catch (error) {
                console.error('Error fetching jobs:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchJobs();
    }, [user.user_id]);

    const openProposals = async (job) => {
        setProposalLoading(true);
        try {
            const r = await fetch(endpoints.jobs.proposals(job.job_id));
            const data = await r.json();
            setViewingProposals({ job, proposals: data });
        } catch (e) {
            console.error(e);
        } finally {
            setProposalLoading(false);
        }
    };

    const updateStatus = async (appId, status) => {
        try {
            const r = await fetch(endpoints.jobs.proposalStatus(appId), {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status })
            });
            if (r.ok) {
                // Update status locally in the modal without re-fetching
                setViewingProposals(prev => ({
                    ...prev,
                    proposals: prev.proposals.map(p =>
                        p.application_id === appId ? { ...p, status } : p
                    )
                }));
                // Also update the count display for rejected (accepted keeps 1)
            }
        } catch (e) {
            console.error('Status update failed:', e);
        }
    };

    return (
        <>
            {/* Proposals Modal */}
            {viewingProposals && (
                <div className="custom-toast-overlay" onClick={() => setViewingProposals(null)}>
                    <div onClick={e => e.stopPropagation()} style={{
                        background: 'var(--card-bg)',
                        backdropFilter: 'blur(15px)',
                        border: '1px solid var(--border-color)',
                        borderRadius: '24px',
                        padding: '40px',
                        width: '620px',
                        maxWidth: '92vw',
                        maxHeight: '80vh',
                        overflow: 'auto',
                        animation: 'slideUp 0.35s ease'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                            <div>
                                <h2 style={{ margin: 0, fontSize: '22px', color: 'var(--text-primary)' }}>Proposals Received</h2>
                                <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--text-secondary)' }}>{viewingProposals.job.title}</p>
                            </div>
                            <button onClick={() => setViewingProposals(null)} style={{ background: 'none', border: 'none', fontSize: '22px', cursor: 'pointer', color: 'var(--text-secondary)' }}>✕</button>
                        </div>

                        {viewingProposals.proposals.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
                                <div style={{ fontSize: '40px', marginBottom: '12px' }}>📭</div>
                                No proposals received yet.
                            </div>
                        ) : viewingProposals.proposals.map(p => (
                            <div key={p.application_id} style={{
                                background: 'var(--glass-bg)',
                                border: `1px solid ${p.status === 'accepted' ? 'rgba(16,185,129,0.4)' : p.status === 'rejected' ? 'rgba(239,68,68,0.3)' : 'var(--border-color)'}`,
                                borderRadius: '16px',
                                padding: '20px 24px',
                                marginBottom: '16px',
                                transition: 'border-color 0.3s'
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                                    <div style={{
                                        width: '40px', height: '40px', borderRadius: '50%',
                                        background: 'linear-gradient(135deg,#6366f1,#8b5cf6)',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        color: '#fff', fontWeight: '700', fontSize: '14px', flexShrink: 0
                                    }}>
                                        {p.full_name ? p.full_name.split(' ').map(n => n[0]).join('').substring(0,2).toUpperCase() : 'F'}
                                    </div>
                                    <div>
                                        <div style={{ fontWeight: '700', fontSize: '15px', color: 'var(--text-primary)' }}>{p.full_name}</div>
                                        <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                                            {p.experience ? `${p.experience} yrs exp` : 'New freelancer'}
                                            {p.skills ? ` · ${p.skills.split(',').slice(0,3).join(', ')}` : ''}
                                        </div>
                                    </div>
                                    <span style={{
                                        marginLeft: 'auto', padding: '4px 12px', borderRadius: '20px', fontSize: '11px', fontWeight: '700',
                                        background: p.status === 'pending' ? 'rgba(245,158,11,0.15)' : p.status === 'accepted' ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)',
                                        color: p.status === 'pending' ? '#d97706' : p.status === 'accepted' ? '#10b981' : '#ef4444'
                                    }}>{p.status.toUpperCase()}</span>
                                </div>
                                {p.proposal && (
                                    <p style={{ margin: '0 0 16px 0', fontSize: '14px', color: 'var(--text-secondary)', lineHeight: '1.6', fontStyle: 'italic' }}>
                                        "{p.proposal}"
                                    </p>
                                )}
                                {/* Action buttons — only show if not yet decided */}
                                {p.status === 'pending' && (
                                    <div style={{ display: 'flex', gap: '10px', marginTop: p.proposal ? '0' : '12px' }}>
                                        <button
                                            onClick={() => updateStatus(p.application_id, 'accepted')}
                                            style={{ flex: 1, padding: '9px 0', borderRadius: '10px', border: 'none', background: 'rgba(16,185,129,0.15)', 
                                                color: '#10b981', fontWeight: '700', fontSize: '13px', cursor: 'pointer', transition: 'background 0.2s' }}
                                            onMouseOver={e => e.target.style.background = 'rgba(16,185,129,0.3)'}
                                            onMouseOut={e => e.target.style.background = 'rgba(16,185,129,0.15)'}
                                        >
                                            ✔ Accept
                                        </button>
                                        <button
                                            onClick={() => updateStatus(p.application_id, 'rejected')}
                                            style={{ flex: 1, padding: '9px 0', borderRadius: '10px', border: 'none', background: 'rgba(239,68,68,0.1)', 
                                                color: '#ef4444', fontWeight: '700', fontSize: '13px', cursor: 'pointer', transition: 'background 0.2s' }}
                                            onMouseOver={e => e.target.style.background = 'rgba(239,68,68,0.25)'}
                                            onMouseOut={e => e.target.style.background = 'rgba(239,68,68,0.1)'}
                                        >
                                            ✖ Reject
                                        </button>
                                    </div>
                                )}
                                {p.status !== 'pending' && (
                                    <div style={{ textAlign: 'right', fontSize: '12px', color: 'var(--text-secondary)' }}>
                                        <button onClick={() => updateStatus(p.application_id, 'pending')} style={{ background: 'none', 
                                            border: 'none', cursor: 'pointer', fontSize: '12px', color: '#94a3b8', textDecoration: 'underline', padding: 0 }}>Undo</button>
                                    </div>
                                )}
                            </div>
                        ))}                    </div>
                </div>
            )}

            <div className="content-card" style={{ background: 'var(--container-bg)', border: 'none', padding: 0 }}>
                <div className="section-header" style={{ background: 'var(--card-bg)', padding: '24px', borderRadius: '16px 16px 0 0', border: '1px solid var(--border-color)', borderBottom: 'none' }}>
                    <h3 style={{ margin: 0 }}>My Posted Jobs</h3>
                    <div style={{ display: 'flex', gap: '12px' }}>
                        <button className="btn-publish" onClick={() => navigate('/post-job')} style={{ padding: '8px 16px', borderRadius: '8px', fontSize: '13px' }}>+ Post New Job</button>
                    </div>
                </div>
                <div style={{ background: 'var(--card-bg)', padding: '0 24px 24px 24px', borderRadius: '0 0 16px 16px', border: '1px solid var(--border-color)' }}>
                    {loading ? (
                        <div style={{ padding: '40px', textAlign: 'center' }}>Loading your jobs...</div>
                    ) : jobs.length > 0 ? (
                        jobs.map(job => (
                            <ClientJobItemRedesign
                                key={job.job_id}
                                title={job.title}
                                status="Active"
                                budget={`LKR ${Number(job.budget).toLocaleString()}`}
                                proposals={proposalCounts[job.job_id] ?? 0}
                                posted={new Date(job.created_at).toLocaleDateString()}
                                onViewProposals={() => openProposals(job)}
                                proposalLoading={proposalLoading}
                            />
                        ))
                    ) : (
                        <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>
                            You haven't posted any jobs yet.
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}

function AIMatchingView({ user }) {
    const [matches, setMatches] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedJob, setSelectedJob] = useState(null);
    const [myJobs, setMyJobs] = useState([]);
    const isClient = user.role === 'client';

    useEffect(() => {
        if (isClient) {
            fetchMyJobs();
        } else {
            fetchPersonalizedJobs();
        }
    }, [user.user_id]);

    const fetchMyJobs = async () => {
        const res = await fetch(endpoints.jobs.list);
        const data = await res.json();
        setMyJobs(data.filter(j => j.client_id === user.user_id));
    };

    const fetchPersonalizedJobs = async () => {
        setLoading(true);
        try {
            const res = await fetch(endpoints.jobs.personalized(user.user_id));
            const data = await res.json();
            setMatches(data);
        } catch (e) { console.error(e); }
        setLoading(false);
    };

    const fetchRecommendedFreelancers = async (jobId) => {
        setLoading(true);
        setSelectedJob(jobId);
        try {
            const res = await fetch(endpoints.jobs.recommendations(jobId));
            const data = await res.json();
            setMatches(data);
        } catch (e) { console.error(e); }
        setLoading(false);
    };

    return (
        <div className="content-card" style={{ background: 'var(--container-bg)', border: 'none', padding: 0 }}>
            <div className="section-header" style={{ background: 'var(--card-bg)', padding: '24px', borderRadius: '16px 16px 0 0', border: '1px solid var(--border-color)', borderBottom: 'none' }}>
                <div>
                    <h3 style={{ margin: 0 }}>{isClient ? 'AI Freelancer Matcher' : 'Smart Jobs for You'}</h3>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '13px', margin: '4px 0 0 0' }}>
                        {isClient ? 'Select a job to see the best freelancers ranked by AI' : 'Jobs ranked by our AI engine based on your skills and experience'}
                    </p>
                </div>
            </div>
            <div style={{ background: 'var(--card-bg)', padding: '0 24px 24px 24px', borderRadius: '0 0 16px 16px', border: '1px solid var(--border-color)' }}>
                {isClient && (
                    <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', overflowX: 'auto', padding: '10px 0' }}>
                        {myJobs.map(job => (
                            <button 
                                key={job.job_id} 
                                onClick={() => fetchRecommendedFreelancers(job.job_id)}
                                style={{
                                    padding: '8px 16px',
                                    borderRadius: '20px',
                                    backgroundColor: selectedJob === job.job_id ? '#2e67f8' : 'white',
                                    color: selectedJob === job.job_id ? 'white' : '#64748b',
                                    border: '1px solid #e2e8f0',
                                    whiteSpace: 'nowrap',
                                    cursor: 'pointer'
                                }}
                            >
                                {job.title}
                            </button>
                        ))}
                    </div>
                )}

                {loading ? (
                    <div style={{ padding: '40px', textAlign: 'center' }}>AI Engine Analyzing...</div>
                ) : matches.length > 0 ? (
                    <div className="match-list" style={{ display: 'grid', gap: '16px' }}>
                        {matches.map((item, idx) => (
                            <div key={idx} style={{ 
                                display: 'flex', 
                                justifyContent: 'space-between', 
                                alignItems: 'center', 
                                padding: '16px', 
                                background: '#f8fafc', 
                                borderRadius: '12px',
                                border: '1px solid #e2e8f0'
                            }}>
                                <div>
                                    <strong style={{ display: 'block' }}>{isClient ? item.full_name : item.title}</strong>
                                    <span style={{ fontSize: '13px', color: '#64748b' }}>{isClient ? `Experience: ${item.experience || 0} years` : `Budget: LKR ${item.budget}`}</span>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#2e67f8' }}>{item.matchScore}% Match</div>
                                    <div style={{ fontSize: '11px', color: '#94a3b8' }}>Verified by AI</div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>
                        {isClient ? 'Select a job to find matches' : 'Complete your profile to see smart recommendations'}
                    </div>
                )}
            </div>
        </div>
    );
}

function StatCard({ icon, label, val, trend, badge, badgeColor, textColor, iconBg = '#f8fafc' }) {
    return (
        <div className="stats-card">
            <div className="stats-card-header">
                <div className="stats-icon" style={{ background: iconBg }}>{icon}</div>
                {badge && <div className="stats-badge" style={{ background: badgeColor, color: textColor }}>{badge}</div>}
                {trend && <div className="stats-trend" style={{ color: textColor || '#10b981' }}>{trend}</div>}
            </div>
            <div className="stats-label">{label}</div>
            <div className="stats-value">{val}</div>
        </div>
    );
}

function SkillItem({ name, value }) {
    return (
        <div className="skill-item">
            <div className="skill-item-header">
                <span>{name}</span>
                <span style={{ color: '#3b82f6' }}>{value}%</span>
            </div>
            <div className="skill-bar-wrapper">
                <div className="skill-bar-fill" style={{ width: `${value}%` }}></div>
            </div>
        </div>
    );
}

function ClientJobItemRedesign({ title, status, budget, proposals, posted, onViewProposals, proposalLoading, statusColor = '#10b981' }) {
    return (
        <div className="client-job-item-redesign">
            <div className="job-main-info">
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px', flexWrap: 'wrap' }}>
                    <h4 style={{ margin: 0, fontSize: '16px', color: 'var(--text-primary)' }}>{title}</h4>
                    <span className="status-badge-small" style={{ background: statusColor + '15', color: statusColor }}>{status}</span>
                </div>
                <div className="job-stats-mini-row">
                    <div className="mini-stat"><span>💵</span> {budget}</div>
                    <div className="mini-stat"><span>👥</span> {proposals} proposal{proposals !== 1 ? 's' : ''}</div>
                    <div className="mini-stat"><span>🕒</span> {posted}</div>
                </div>
            </div>
            <div className="job-action-buttons-row">
                <button
                    className="btn-publish"
                    style={{ padding: '10px 24px', fontSize: '13px' }}
                    onClick={onViewProposals}
                    disabled={proposalLoading}
                >
                    {proposalLoading ? 'Loading...' : `View Proposals (${proposals})`}
                </button>
                <button className="btn-edit-outline">Edit Job</button>
            </div>
        </div>
    );
}

function InflectionCard({ label, trend, badge, type = 'rising' }) {
    return (
        <div className={`inflection-card ${type}`}>
            <div className="inflection-header">
                <span style={{ fontSize: '20px' }}>{type === 'rising' ? '📈' : '➡️'}</span>
                <span className={`inflection-badge ${type === 'rising' ? 'badge-green' : 'badge-blue'}`}>{badge}</span>
            </div>
            <div style={{ fontWeight: '700', fontSize: '14px', marginBottom: '4px' }}>{label}</div>
            <div style={{ fontSize: '10px', color: '#64748b' }}>{trend}</div>
        </div>
    );
}

function VerificationItem({ icon, label, sub }) {
    return (
        <div className="verification-item-security">
            <div className="verify-icon-box">{icon}</div>
            <div className="verify-label-box">
                <div style={{ fontWeight: '600', fontSize: '14px' }}>{label}</div>
                <div style={{ fontSize: '11px', color: '#64748b' }}>{sub}</div>
            </div>
        </div>
    );
}

function NotificationsView({ notifications, setNotifications }) {
    const handleMarkAsRead = async (id) => {
        try {
            await fetch(endpoints.notifications.markRead(id), { method: 'PATCH' });
            setNotifications(notifications.map(n => n.id === id ? { ...n, unread: false } : n));
        } catch (error) {
            console.error('Failed to mark as read:', error);
        }
    };

    const handleMarkAllAsReadLocal = async () => {
        if (!notifications.length) return;
        const userId = notifications[0].user_id; // Assume all notifications belong to current user
        try {
            await fetch(endpoints.notifications.markAllRead(userId), { method: 'PATCH' });
            setNotifications(notifications.map(n => ({...n, unread: false})));
        } catch (error) {
            console.error('Failed to mark all as read:', error);
        }
    };

    return (
        <div className="content-card" style={{ maxWidth: '800px', margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', paddingBottom: '16px', borderBottom: '1px solid var(--border-color)' }}>
                <h2 style={{ margin: 0, fontSize: '24px', color: 'var(--text-primary)' }}>All Notifications</h2>
                {notifications.some(n => n.unread) && (
                    <button 
                        className="btn-edit-outline" 
                        onClick={handleMarkAllAsReadLocal}
                        style={{ padding: '8px 16px', fontSize: '13px' }}
                    >
                        Mark all as read
                    </button>
                )}
            </div>

            {notifications.length === 0 ? (
                <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>You have no notifications.</div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {notifications.map(notif => (
                        <div 
                            key={notif.id} 
                            style={{ 
                                padding: '20px', 
                                border: '1px solid var(--border-color)', 
                                borderRadius: '12px', 
                                background: notif.unread ? 'rgba(46,103,248,0.05)' : 'var(--container-bg)', 
                                display: 'flex', 
                                gap: '16px',
                                transition: 'all 0.2s',
                                position: 'relative'
                            }}
                        >
                            {notif.unread && <div style={{ position: 'absolute', left: '-4px', top: '50%', transform: 'translateY(-50%)', width: '8px', height: '8px', borderRadius: '50%', background: '#2e67f8' }}></div>}
                            
                            <div style={{ flex: 1 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                                    <h4 style={{ margin: 0, fontSize: '16px', color: 'var(--text-primary)', fontWeight: notif.unread ? '700' : '600' }}>{notif.text}</h4>
                                    <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{new Date(notif.created_at).toLocaleString()}</span>
                                </div>
                                <p style={{ margin: 0, fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                                    {notif.type === 'success' ? 'Your proposal was accepted! The client is ready to start the project.' 
                                    : notif.type === 'info' ? 'There is a new update regarding your application.'
                                    : notif.text.includes('Match') ? 'Our AI engine has found a new job post that highly aligns with your certificate skill set. Click here to apply early.' 
                                    : 'Please review your project dashboard.'}
                                </p>
                            </div>

                            {notif.unread && (
                                <div style={{ display: 'flex', alignItems: 'center' }}>
                                    <button 
                                        onClick={() => handleMarkAsRead(notif.id)}
                                        style={{ background: 'transparent', border: '1px solid var(--border-color)', borderRadius: '6px', padding: '6px 12px', fontSize: '12px', color: 'var(--text-secondary)', cursor: 'pointer' }}
                                    >
                                        Mark as read
                                    </button>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default Dashboard;
