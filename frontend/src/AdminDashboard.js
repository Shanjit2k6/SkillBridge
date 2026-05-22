import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './AdminDashboard.css';
import logo from './assets/skillbridge_logo.png';
import AuthAnimation from './AuthAnimation';

// Import View Components
import DashboardHome from './admin/DashboardHome';
import ManageUsers from './admin/ManageUsers';
import ManageGigs from './admin/ManageGigs';
import SystemAnalytics from './admin/SystemAnalytics';
import AICalibration from './admin/AICalibration';
import FraudDetection from './admin/FraudDetection';
import OrderForecasts from './admin/OrderForecasts';
import ManageReports from './admin/ManageReports';
import ManagePayments from './admin/ManagePayments';

function AdminDashboard() {
    const navigate = useNavigate();
    const [activeView, setActiveView] = useState('dashboard');
    const [showAuthAnim, setShowAuthAnim] = useState(false);

    const handleLogout = () => {
        setShowAuthAnim(true);
        setTimeout(() => {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            navigate('/admin');
        }, 1500);
    };

    const renderContent = () => {
        switch (activeView) {
            case 'dashboard': return <DashboardHome setActiveView={setActiveView} />;
            case 'users': return <ManageUsers />;
            case 'gigs': return <ManageGigs />;
            case 'analytics': return <SystemAnalytics />;
            case 'calibration': return <AICalibration />;
            case 'fraud': return <FraudDetection />;
            case 'forecasts': return <OrderForecasts />;
            case 'reports': return <ManageReports />;
            case 'payments': return <ManagePayments />;
            default: return <DashboardHome setActiveView={setActiveView} />;
        }
    };

    const getTitle = () => {
        switch (activeView) {
            case 'dashboard': return 'Admin Dashboard';
            case 'users': return 'Manage Users';
            case 'gigs': return 'Manage Gigs';
            case 'analytics': return 'System Analytics';
            case 'calibration': return 'AI Calibration';
            case 'fraud': return 'Fraud Detection';
            case 'forecasts': return 'Order Forecasts';
            case 'reports': return 'User Reports';
            case 'payments': return 'Payment History';
            default: return 'Admin Dashboard';
        }
    };

    const getSubtitle = () => {
        switch (activeView) {
            case 'dashboard': return 'System Overview & Management';
            case 'users': return 'View, edit, and moderate all platform users';
            case 'gigs': return 'Review, moderate, and manage all service listings';
            case 'analytics': return 'Platform-wide performance metrics and insights';
            case 'calibration': return 'Configure and optimize AI model parameters';
            case 'fraud': return 'AI-powered fraud monitoring and alert management';
            case 'forecasts': return 'Predictive analysis and demand forecasting';
            case 'reports': return 'Review and act on user flags and platform safety alerts';
            case 'payments': return 'Complete log of all user transactions and platform revenue';
            default: return 'System Overview';
        }
    };

    return (
        <>
            {showAuthAnim && <AuthAnimation type="logout" message="Logging Out..." />}
            <div className="admin-layout">
                {/* Sidebar */}
            <aside className="admin-sidebar">
                <div className="logo-section">
                    <img src={logo} alt="SkillBridge" style={{ height: '180px', width: '100%', objectFit: 'contain', marginLeft: '-20px' }} />
                </div>

                <div className="sidebar-menu">
                    <div className="menu-category">Admin Panel</div>

                    <div className={`menu-item ${activeView === 'dashboard' ? 'active' : ''}`} onClick={() => setActiveView('dashboard')}>
                        <span className="menu-icon">📊</span>
                        Admin Dashboard
                    </div>

                    <div className={`menu-item ${activeView === 'users' ? 'active' : ''}`} onClick={() => setActiveView('users')}>
                        <span className="menu-icon">👥</span>
                        Manage Users
                    </div>

                    <div className={`menu-item ${activeView === 'gigs' ? 'active' : ''}`} onClick={() => setActiveView('gigs')}>
                        <span className="menu-icon">💼</span>
                        Manage Gigs
                    </div>

                    <div className="menu-category" style={{ marginTop: '20px' }}>Analytics & AI</div>

                    <div className={`menu-item ${activeView === 'analytics' ? 'active' : ''}`} onClick={() => setActiveView('analytics')}>
                        <span className="menu-icon">📈</span>
                        System Analytics
                    </div>

                    <div className={`menu-item ${activeView === 'calibration' ? 'active' : ''}`} onClick={() => setActiveView('calibration')}>
                        <span className="menu-icon">🤖</span>
                        AI Calibration
                    </div>

                    <div className={`menu-item ${activeView === 'fraud' ? 'active' : ''}`} onClick={() => setActiveView('fraud')}>
                        <span className="menu-icon">🛡️</span>
                        Fraud Detection
                    </div>

                    <div className={`menu-item ${activeView === 'forecasts' ? 'active' : ''}`} onClick={() => setActiveView('forecasts')}>
                        <span className="menu-icon">🚀</span>
                        Order Forecasts
                    </div>

                    <div className={`menu-item ${activeView === 'reports' ? 'active' : ''}`} onClick={() => setActiveView('reports')}>
                        <span className="menu-icon">🚩</span>
                        User Reports
                    </div>

                    <div className={`menu-item ${activeView === 'payments' ? 'active' : ''}`} onClick={() => setActiveView('payments')}>
                        <span className="menu-icon">💰</span>
                        Payment History
                    </div>
                </div>

                <div className="sidebar-footer">
                    <div className="ai-assistant-card">
                        <div className="ai-icon">✨</div>
                        <h4>AI Assistant</h4>
                        <p>Always here to help. AI-powered analytics and fraud detection at your fingertips.</p>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="admin-main">
                {/* Header */}
                <header className="admin-header">
                    <div className="page-title">
                        <h2>{getTitle()}</h2>
                        <span>{getSubtitle()}</span>
                    </div>

                    <div className="header-actions">
                        <button className="icon-btn">🔔</button>
                        <button className="btn-logout" onClick={handleLogout}>
                            <span>↪</span> Logout
                        </button>
                        <div className="user-avatar-circle">AD</div>
                    </div>
                </header>

                {/* Dynamic Content */}
                {renderContent()}

            </main>
        </div>
        </>
    );
}

export default AdminDashboard;
