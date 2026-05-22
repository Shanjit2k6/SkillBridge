import React, { useEffect, useState } from 'react';
import { endpoints } from '../api';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from 'recharts';

function SystemAnalytics() {
    const [stats, setStats] = useState(null);
    const [chartData, setChartData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [statsRes, chartRes] = await Promise.all([
                    fetch(endpoints.admin.stats),
                    fetch(endpoints.admin.chartData)
                ]);
                const statsData = await statsRes.json();
                const chartDataResult = await chartRes.json();
                setStats(statsData);
                setChartData(chartDataResult);
            } catch (err) {
                console.error("Error fetching analytics:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const formatCurrency = (val) => {
        if (!val) return 'LKR 0';
        if (val >= 1000000) return `LKR ${(val / 1000000).toFixed(1)}M`;
        if (val >= 1000) return `LKR ${(val / 1000).toFixed(1)}K`;
        return `LKR ${val}`;
    };

    return (
        <div className="dashboard-content">
            <div className="stats-grid">
                <div className="stat-card" style={{ background: 'linear-gradient(135deg, #059669, #10b981)', color: 'white', border: 'none', borderRadius: '16px', boxShadow: '0 4px 20px rgba(16,185,129,0.2)' }}>
                    <div className="stat-info">
                        <p style={{ color: 'rgba(255,255,255,0.9)', fontSize: '13px', fontWeight: '500' }}>Total Revenue</p>
                        <h3 style={{ color: 'white', fontSize: '32px', margin: '8px 0' }}>{loading ? '...' : formatCurrency(stats?.totalRevenue)}</h3>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <span style={{ fontSize: '12px', background: 'rgba(255,255,255,0.2)', padding: '2px 10px', borderRadius: '20px' }}>Real-time Gross</span>
                        </div>
                    </div>
                </div>

                <div className="stat-card" style={{ background: 'linear-gradient(135deg, #2563eb, #60a5fa)', color: 'white', border: 'none', borderRadius: '16px', boxShadow: '0 4px 20px rgba(37,99,235,0.2)' }}>
                    <div className="stat-info">
                        <p style={{ color: 'rgba(255,255,255,0.9)', fontSize: '13px', fontWeight: '500' }}>Platform Gigs</p>
                        <h3 style={{ color: 'white', fontSize: '32px', margin: '8px 0' }}>{loading ? '...' : (stats?.totalGigs || 0).toLocaleString()}</h3>
                        <span style={{ fontSize: '12px', background: 'rgba(255,255,255,0.2)', padding: '2px 10px', borderRadius: '20px' }}>Active Listings</span>
                    </div>
                </div>

                <div className="stat-card" style={{ background: 'linear-gradient(135deg, #7c3aed, #a78bfa)', color: 'white', border: 'none', borderRadius: '16px', boxShadow: '0 4px 20px rgba(124,58,237,0.2)' }}>
                    <div className="stat-info">
                        <p style={{ color: 'rgba(255,255,255,0.9)', fontSize: '13px', fontWeight: '500' }}>Total Users</p>
                        <h3 style={{ color: 'white', fontSize: '32px', margin: '8px 0' }}>{loading ? '...' : (stats?.totalUsers || 0).toLocaleString()}</h3>
                        <span style={{ fontSize: '12px', background: 'rgba(255,255,255,0.2)', padding: '2px 10px', borderRadius: '20px' }}>Community Growth</span>
                    </div>
                </div>

                <div className="stat-card" style={{ background: 'linear-gradient(135deg, #ea580c, #fb923c)', color: 'white', border: 'none', borderRadius: '16px', boxShadow: '0 4px 20px rgba(234,88,12,0.2)' }}>
                    <div className="stat-info">
                        <p style={{ color: 'rgba(255,255,255,0.9)', fontSize: '13px', fontWeight: '500' }}>Fraud Risk Monitor</p>
                        <h3 style={{ color: 'white', fontSize: '32px', margin: '8px 0' }}>{loading ? '...' : stats?.fraudAlerts || 0}</h3>
                        <span style={{ fontSize: '12px', background: 'rgba(255,255,255,0.2)', padding: '2px 10px', borderRadius: '20px' }}>AI Detection Active</span>
                    </div>
                </div>
            </div>

            <div className="charts-container" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginTop: '32px' }}>
                <div className="card" style={{ padding: '24px', border: 'none', borderRadius: '20px', boxShadow: '0 10px 30px rgba(0,0,0,0.05)', background: 'white' }}>
                    <div className="card-header" style={{ marginBottom: '24px', border: 'none' }}>
                        <h3 style={{ fontSize: '18px', color: '#1e293b' }}>Revenue Trend (Last 7 Days)</h3>
                        <p style={{ fontSize: '12px', color: '#64748b' }}>Daily gross revenue from platform transactions</p>
                    </div>
                    <div style={{ height: '300px', width: '100%' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={chartData}>
                                <defs>
                                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                                <Tooltip contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)'}} />
                                <Area type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="card" style={{ padding: '24px', border: 'none', borderRadius: '20px', boxShadow: '0 10px 30px rgba(0,0,0,0.05)', background: 'white' }}>
                    <div className="card-header" style={{ marginBottom: '24px', border: 'none' }}>
                        <h3 style={{ fontSize: '18px', color: '#1e293b' }}>Order Volume</h3>
                        <p style={{ fontSize: '12px', color: '#64748b' }}>Daily transaction counts across SkillBridge</p>
                    </div>
                    <div style={{ height: '300px', width: '100%' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                                <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)'}} />
                                <Bar dataKey="orders" fill="#2563eb" radius={[6, 6, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default SystemAnalytics;
