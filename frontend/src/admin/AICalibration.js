import React, { useEffect, useState } from 'react';
import { endpoints } from '../api';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

function AICalibration() {
    const [stats, setStats] = useState(null);
    const [chartData, setChartData] = useState([]);
    const [aiLogs, setAiLogs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Promise.all([
            fetch(endpoints.admin.stats).then(res => res.json()),
            fetch(endpoints.admin.chartData).then(res => res.json()),
            fetch(endpoints.admin.aiLogs).then(res => res.json())
        ])
        .then(([statsData, chartDataResult, logsData]) => {
            setStats(statsData);
            setChartData(Array.isArray(chartDataResult) ? chartDataResult : []);
            setAiLogs(Array.isArray(logsData) ? logsData : []);
            setLoading(false);
        })
        .catch(err => {
            console.error("Error fetching calibration metrics:", err);
            setChartData([]);
            setLoading(false);
        });
    }, []);

    return (
        <div className="dashboard-content">
            <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
                <div className="stat-card">
                    <div className="stat-icon" style={{ background: '#eff6ff', color: '#2e67f8' }}>🧠</div>
                    <div className="stat-info">
                        <h3>{loading ? '...' : (stats?.matchingAccuracy || 0).toFixed(1)}%</h3>
                        <p>Semantic Matching</p>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: '#16a34a' }}>
                            <span style={{ width: '8px', height: '8px', background: '#16a34a', borderRadius: '50%' }}></span> Model Optimized
                        </div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon" style={{ background: '#fef2f2', color: '#dc2626' }}>🛡️</div>
                    <div className="stat-info">
                        <h3>{loading ? '...' : (100 - (stats?.fraudRate || 0)).toFixed(1)}%</h3>
                        <p>Fraud Detection</p>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: '#16a34a' }}>
                            <span style={{ width: '8px', height: '8px', background: '#16a34a', borderRadius: '50%' }}></span> Shield Online
                        </div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon" style={{ background: '#ecfdf5', color: '#059669' }}>📈</div>
                    <div className="stat-info">
                        <h3>{loading ? '...' : (stats?.skillPrediction || 0).toFixed(1)}%</h3>
                        <p>Skill Prediction</p>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: '#16a34a' }}>
                            <span style={{ width: '8px', height: '8px', background: '#16a34a', borderRadius: '50%' }}></span> Data Syncing
                        </div>
                    </div>
                </div>
            </div>

            <div className="card" style={{ marginTop: '24px' }}>
                <div className="card-header">
                    <h3>🤖 AI Accuracy Trend</h3>
                </div>
                <div style={{ height: '300px', width: '100%', padding: '20px' }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData}>
                            <defs>
                                <linearGradient id="colorAcc" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#2e67f8" stopOpacity={0.1}/>
                                    <stop offset="95%" stopColor="#2e67f8" stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
                            <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                            <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `${val}%`} domain={[80, 100]} />
                            <Tooltip 
                                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                formatter={(value) => [`${Number(value).toFixed(2)}%`, 'Accuracy']}
                            />
                            <Area type="monotone" dataKey="accuracy" stroke="#2e67f8" strokeWidth={3} fillOpacity={1} fill="url(#colorAcc)" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>

            <div className="card" style={{ marginTop: '24px' }}>
                <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3>⚙️ Recent Calibration Activity</h3>
                    <span className="badge badge-active">Live Engine Logs</span>
                </div>
                <div className="card-body" style={{ padding: '20px' }}>
                    {loading ? (
                        <div className="full-width-msg" style={{ padding: '20px' }}>
                            <div className="icon">⏳</div>
                            <p>Fetching AI logs...</p>
                        </div>
                    ) : aiLogs.length === 0 ? (
                        <div className="full-width-msg" style={{ padding: '20px' }}>
                            <div className="icon">📂</div>
                            <p>No recent calibration events recorded.</p>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            {aiLogs.map((log) => (
                                <div key={log.id} style={{ 
                                    padding: '20px', 
                                    background: 'var(--container-bg)', 
                                    borderRadius: '16px',
                                    border: '1px solid var(--border-color)',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center'
                                }}>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '4px' }}>
                                            <h4 style={{ margin: 0, fontSize: '15px', color: 'var(--text-primary)' }}>{log.event_type}</h4>
                                            <span style={{ 
                                                fontSize: '10px', 
                                                padding: '2px 8px', 
                                                borderRadius: '100px', 
                                                background: log.impact_score > 0.5 ? '#f0fdf4' : '#eff6ff',
                                                color: log.impact_score > 0.5 ? '#16a34a' : '#2e67f8',
                                                fontWeight: 600
                                            }}>
                                                Impact: +{log.impact_score}%
                                            </span>
                                        </div>
                                        <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                                            {log.description}
                                        </p>
                                    </div>
                                    <div style={{ textAlign: 'right', marginLeft: '24px' }}>
                                        <span style={{ display: 'block', fontSize: '12px', color: 'var(--text-primary)', fontWeight: 600 }}>
                                            {new Date(log.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                        <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                                            {new Date(log.created_at).toLocaleDateString()}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default AICalibration;
