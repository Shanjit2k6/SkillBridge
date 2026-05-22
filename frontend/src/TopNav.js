import React from 'react';
import { useNavigate } from 'react-router-dom';
import { getProfilePicUrl } from './api';

const TopNav = ({ 
    user, 
    isFreelancer, 
    notifications = [], 
    showNotifications, 
    setShowNotifications, 
    handleMarkAllAsRead, 
    setActiveTab,
    API_BASE_URL 
}) => {
    const navigate = useNavigate();

    return (
        <header className="dashboard-top-nav">
            <div className="top-nav-welcome">
                <h1>{isFreelancer ? "Freelancer Dashboard" : "Client Dashboard"}</h1>
            </div>
            <div className="top-nav-actions">
                <div className="mode-badge" style={isFreelancer ? { background: '#eff6ff', border: '1px solid #dbeafe', color: '#1d4ed8' } : { background: '#f5f3ff', border: '1px solid #ddd6fe', color: '#7c3aed' }}>
                    {isFreelancer ? 'Freelancer Mode' : 'Client Mode'}
                </div>
                
                <div 
                    className="notification-wrapper"
                    onMouseEnter={() => setShowNotifications?.(true)}
                    onMouseLeave={() => setShowNotifications?.(false)}
                >
                    <div className="notif-bell">
                        <span style={{ fontSize: '20px' }}>🔔</span>
                        {notifications.filter(n => n.unread).length > 0 && (
                            <span className="notif-badge">{notifications.filter(n => n.unread).length}</span>
                        )}
                    </div>

                    {showNotifications && (
                        <div className="notification-dropdown">
                            <div className="notification-dropdown-inner">
                                <div className="notif-header">
                                    <h4>Notifications</h4>
                                    <span onClick={() => handleMarkAllAsRead?.()}>Mark all as read</span>
                                </div>
                                <div className="notif-list">
                                    {notifications.length === 0 ? (
                                        <div className="notif-empty">No notifications yet</div>
                                    ) : notifications.map((notif) => (
                                        <div key={notif.id} className={`notif-item ${notif.unread ? 'unread' : ''}`}>
                                            <div className="notif-dot"></div>
                                            <div>
                                                <p>{notif.text}</p>
                                                <p className="notif-time">{new Date(notif.created_at).toLocaleString()}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                <div className="notif-footer" onClick={() => { 
                                    if (setActiveTab) {
                                        setActiveTab('Messages'); 
                                        if (window.location.pathname !== '/dashboard') navigate('/dashboard');
                                    } else {
                                        navigate('/dashboard');
                                    }
                                    setShowNotifications?.(false); 
                                }}>
                                    View All Notifications
                                </div>
                            </div>
                        </div>
                    )}
                </div>
                <div className="user-profile-mini" onClick={() => navigate('/profile')}>
                    <div className="avatar">
                        {user?.profile_picture ? (
                            <img src={getProfilePicUrl(user.profile_picture)} alt="" />
                        ) : (
                            user?.full_name ? user.full_name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2) : 'U'
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
};

export default TopNav;
