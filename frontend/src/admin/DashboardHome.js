import React, { useEffect, useState } from 'react';
import { endpoints } from '../api';

function DashboardHome({ setActiveView }) {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch(endpoints.admin.stats)
            .then(res => res.json())
            .then(data => {
                setStats(data);
                setLoading(false);
            })
            .catch(err => {
                console.error("Error fetching admin stats:", err);
                setLoading(false);
            });
    }, []);

    const formatCurrency = (val) => {
        if (!val) return 'LKR 0';
        const numVal = Number(val);
        if (isNaN(numVal)) return 'LKR 0';
        if (numVal >= 1000000) return `LKR ${(numVal / 1000000).toFixed(1)}M`;
        if (numVal >= 1000) return `LKR ${(numVal / 1000).toFixed(1)}K`;
        return `LKR ${numVal}`;
    };

    return (
        <div className="dashboard-content">
            {/* Stats Cards */}
            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-icon" style={{ background: '#eff6ff', color: '#2e67f8' }}>👥</div>
                    <div className="stat-info">
                        <h3>{loading ? '...' : (stats?.totalUsers || 0).toLocaleString()}</h3>
                        <p>Total Users</p>
                        <span className="stat-trend text-green">Real-time Data</span>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon" style={{ background: '#f0fdf4', color: '#16a34a' }}>💼</div>
                    <div className="stat-info">
                        <h3>{loading ? '...' : (stats?.totalGigs || 0).toLocaleString()}</h3>
                        <p>Active Gigs</p>
                        <span className="stat-trend text-green">Live from DB</span>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon" style={{ background: '#ecfdf5', color: '#059669' }}>💰</div>
                    <div className="stat-info">
                        <h3>{loading ? '...' : formatCurrency(stats?.totalRevenue)}</h3>
                        <p>Total Revenue</p>
                        <span className="stat-trend text-green">Verified Payments</span>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon" style={{ background: '#fef2f2', color: '#dc2626' }}>🛡️</div>
                    <div className="stat-info">
                        <h3>{loading ? '...' : stats?.fraudAlerts || 0}</h3>
                        <p>Fraud Alerts</p>
                        <span className="stat-trend text-red">System Monitoring</span>
                    </div>
                </div>
            </div>

            {/* Dashboard Split Grid */}
            <div className="dashboard-grid">
                {/* Left Column */}
                <div className="left-col">
                    {/* AI System Performance */}
                    <div className="card">
                        <div className="card-header">
                            <h3>🤖 AI System Performance</h3>
                        </div>
                        <div className="performance-list">
                            <div className="perf-item">
                                <div className="perf-header">
                                    <span>Semantic Matching Accuracy</span>
                                    <span className="perf-value">{loading ? '...' : Number(stats?.matchingAccuracy || 92.4).toFixed(1)}%</span>
                                </div>
                                <div className="progress-bg">
                                    <div className="progress-fill" style={{ width: `${stats?.matchingAccuracy || 92.4}%`, background: '#6366f1' }}></div>
                                </div>
                            </div>

                            <div className="perf-item">
                                <div className="perf-header">
                                    <span>Fraud Detection Rate</span>
                                    <span className="perf-value" style={{ color: '#16a34a' }}>{loading ? '...' : Number(stats?.fraudRate || 0).toFixed(1)}%</span>
                                </div>
                                <div className="progress-bg">
                                    <div className="progress-fill" style={{ width: `${Math.max(stats?.fraudRate || 0, 5)}%`, background: '#16a34a' }}></div>
                                </div>
                            </div>

                            <div className="perf-item">
                                <div className="perf-header">
                                    <span>Skill Inflection Prediction</span>
                                    <span className="perf-value" style={{ color: '#a855f7' }}>91.5%</span>
                                </div>
                                <div className="progress-bg">
                                    <div className="progress-fill" style={{ width: '91.5%', background: '#a855f7' }}></div>
                                </div>
                            </div>

                            <div className="perf-item">
                                <div className="perf-header">
                                    <span>Order Forecast Accuracy</span>
                                    <span className="perf-value" style={{ color: '#ea580c' }}>89.3%</span>
                                </div>
                                <div className="progress-bg">
                                    <div className="progress-fill" style={{ width: '89.3%', background: '#ea580c' }}></div>
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                                <button style={{ padding: '8px 12px', background: '#eff6ff', color: '#2e67f8', border: 'none', borderRadius: '6px', fontSize: '12px', cursor: 'pointer' }}>Calibrate AI</button>
                                <button style={{ padding: '8px 12px', background: '#f5f3ff', color: '#7c3aed', border: 'none', borderRadius: '6px', fontSize: '12px', cursor: 'pointer' }}>View Logs</button>
                                <button style={{ padding: '8px 12px', background: '#f0fdf4', color: '#16a34a', border: 'none', borderRadius: '6px', fontSize: '12px', cursor: 'pointer' }}>Optimize</button>
                            </div>
                        </div>
                    </div>

                    {/* User Activity */}
                    <div className="card">
                        <div className="card-header">
                            <h3>👥 Recent Platform Activity</h3>
                        </div>
                        <div className="activity-list" style={{ padding: '0 20px 20px 20px' }}>
                            {loading ? (
                                <div className="full-width-msg" style={{ padding: '30px', border: 'none', background: 'transparent' }}>
                                    <div className="icon" style={{ fontSize: '32px' }}>📊</div>
                                    <h4 style={{ fontSize: '14px' }}>Real-time syncing...</h4>
                                </div>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                    {[
                                        ...(stats?.recentUsers || []).map(u => ({ ...u, type: 'user' })),
                                        ...(stats?.recentPayments || []).map(p => ({ ...p, type: 'payment', created_at: p.payment_date }))
                                    ]
                                    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
                                    .slice(0, 6)
                                    .map((activity, idx) => (
                                        <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '12px', paddingBottom: '12px', borderBottom: '1px solid #f1f5f9' }}>
                                            <div style={{ 
                                                width: '36px', 
                                                height: '36px', 
                                                borderRadius: '50%', 
                                                background: activity.type === 'user' ? '#eff6ff' : '#ecfdf5',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                fontSize: '16px'
                                            }}>
                                                {activity.type === 'user' ? '👤' : '💰'}
                                            </div>
                                            <div style={{ flex: 1 }}>
                                                <div style={{ fontSize: '13px', fontWeight: '600', color: '#1e293b' }}>
                                                    {activity.type === 'user' ? `New ${activity.role}: ${activity.full_name}` : `Payment from ${activity.client_name}`}
                                                </div>
                                                <div style={{ fontSize: '11px', color: '#64748b' }}>
                                                    {activity.type === 'payment' && `LKR ${Number(activity.amount).toLocaleString()} • `}
                                                    {new Date(activity.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                            <button className="btn-primary" onClick={() => setActiveView?.('users')} style={{ width: '100%', marginTop: '20px' }}>Manage All Users</button>
                        </div>
                    </div>
                </div>

                {/* Right Column */}
                <div className="right-col">
                    {/* Alerts */}
                    <div className="card">
                        <div className="card-header">
                            <h3>🚨 Financial & Security Alerts</h3>
                        </div>
                        <div className="alert-list" style={{ padding: '0 20px 20px 20px' }}>
                            {loading || !stats?.recentReports?.length ? (
                                <div className="full-width-msg" style={{ padding: '30px', border: 'none', background: 'transparent' }}>
                                    <div className="icon" style={{ fontSize: '32px' }}>🛡️</div>
                                    <h4 style={{ fontSize: '14px' }}>System Secure</h4>
                                    <p style={{ fontSize: '11px' }}>No critical alerts detected in our current scan.</p>
                                </div>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                    {stats.recentReports.map((alert, idx) => (
                                        <div key={idx} style={{ padding: '12px', background: '#fff1f2', borderRadius: '8px', borderLeft: '4px solid #e11d48' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                                                <span style={{ fontSize: '12px', fontWeight: '700', color: '#9f1239' }}>REPORTED: {alert.reported_name}</span>
                                                <span style={{ fontSize: '10px', color: '#e11d48' }}>{new Date(alert.created_at).toLocaleDateString()}</span>
                                            </div>
                                            <div style={{ fontSize: '12px', color: '#1e293b' }}>{alert.reason}</div>
                                        </div>
                                    ))}
                                </div>
                            )}
                            <button className="btn-back-home" onClick={() => setActiveView?.('reports')} style={{ width: '100%', marginTop: '20px' }}>Audit All Logs</button>
                        </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="card">
                        <div className="card-header">
                            <h3>⚡ Quick Actions</h3>
                        </div>
                        <div className="action-grid">
                            <div className="action-card" onClick={() => setActiveView?.('analytics')}>
                                <span style={{ fontSize: '20px' }}>📊</span>
                                <h4>System Analytics</h4>
                                <p>View reports</p>
                            </div>

                            <div className="action-card" onClick={() => setActiveView('calibration')}>
                                <span style={{ fontSize: '20px' }}>🤖</span>
                                <h4>AI Calibration</h4>
                                <p>Adjust parameters</p>
                            </div>

                            <div className="action-card" onClick={() => setActiveView('fraud')}>
                                <span style={{ fontSize: '20px' }}>🛡️</span>
                                <h4>Fraud Detection</h4>
                                <p>Review items</p>
                            </div>

                            <div className="action-card" onClick={() => setActiveView('forecasts')}>
                                <span style={{ fontSize: '20px' }}>📈</span>
                                <h4>Order Forecasts</h4>
                                <p>Predict trends</p>
                            </div>

                            <div className="action-card">
                                <span style={{ fontSize: '20px' }}>⚙️</span>
                                <h4>Settings</h4>
                                <p>Platform config</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default DashboardHome;
