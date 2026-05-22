import React, { useEffect, useState } from 'react';
import { endpoints } from '../api';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

function OrderForecasts() {
    const [stats, setStats] = useState(null);
    const [chartData, setChartData] = useState([]);
    const [insights, setInsights] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Promise.all([
            fetch(endpoints.admin.stats).then(res => res.json()),
            fetch(endpoints.admin.chartData).then(res => res.json()),
            fetch(endpoints.admin.forecastInsights).then(res => res.json())
        ])
        .then(([statsData, chartDataResult, insightsData]) => {
            setStats(statsData);
            setChartData(chartDataResult);
            setInsights(Array.isArray(insightsData) ? insightsData : []);
            setLoading(false);
        })
        .catch(err => {
            console.error("Error fetching forecast metrics:", err);
            setLoading(false);
        });
    }, []);

    return (
        <div className="dashboard-content">
            <div className="stats-grid">
                <div className="stat-card" style={{ background: '#2563eb', color: 'white', border: 'none', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center' }}>
                    <div style={{ fontSize: '12px', opacity: 0.9, marginBottom: '4px' }}>Model Status</div>
                    <h3 style={{ margin: 0, fontSize: '32px', color: 'white' }}>{loading ? '...' : 'Active'}</h3>
                    <div style={{ fontSize: '11px', opacity: 0.8, marginTop: '4px' }}>Predictive Engine</div>
                </div>

                <div className="stat-card" style={{ background: '#9333ea', color: 'white', border: 'none', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center' }}>
                    <div style={{ fontSize: '12px', opacity: 0.9, marginBottom: '4px' }}>Forecast Precision</div>
                    <h3 style={{ margin: 0, fontSize: '32px', color: 'white' }}>{loading ? '...' : (stats?.matchingAccuracy || 0).toFixed(1)}%</h3>
                    <div style={{ fontSize: '11px', opacity: 0.8, marginTop: '4px' }}>Confidence Score</div>
                </div>

                <div style={{ gridColumn: 'span 2' }} className="stat-card">
                    <div className="stat-icon" style={{ background: '#ecfdf5', color: '#059669' }}>📈</div>
                    <div className="stat-info">
                        <h3>Optimized</h3>
                        <p>Total Processed Orders</p>
                        <span className="stat-trend text-green">{loading ? '...' : (stats?.totalGigs || 0)} Real Volume</span>
                    </div>
                </div>
            </div>

            <div className="card" style={{ marginTop: '24px' }}>
                <div className="card-header">
                    <h3>🔮 Real-time Predictive Order Volume</h3>
                </div>
                <div style={{ height: '300px', width: '100%', padding: '20px' }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
                            <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                            <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                            <Tooltip 
                                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                            />
                            <Line 
                                type="monotone" 
                                dataKey="forecast" 
                                stroke="#2563eb" 
                                strokeWidth={3} 
                                dot={{ fill: '#2563eb', strokeWidth: 2, r: 4 }}
                                activeDot={{ r: 6, strokeWidth: 0 }}
                                name="Predicted Volume"
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>

            <div className="card" style={{ marginTop: '24px' }}>
                <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3>🛡️ Forecast Intelligence Feed</h3>
                    <span className="badge badge-active">Live Predictive Analysis</span>
                </div>
                <div className="card-body" style={{ padding: '20px' }}>
                    {loading ? (
                        <div className="full-width-msg" style={{ padding: '20px' }}>
                            <div className="icon">⏳</div>
                            <p>Analyzing historical data...</p>
                        </div>
                    ) : insights.length === 0 ? (
                        <div className="full-width-msg" style={{ padding: '20px' }}>
                            <div className="icon">🔮</div>
                            <p>Insufficient data for next-day projections.</p>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            {insights.map((insight) => (
                                <div key={insight.id} style={{ 
                                    padding: '20px', 
                                    background: 'var(--container-bg)', 
                                    borderRadius: '16px',
                                    border: '1px solid var(--border-color)',
                                    display: 'flex',
                                    gap: '20px',
                                    alignItems: 'flex-start'
                                }}>
                                    <div style={{ 
                                        fontSize: '24px', 
                                        background: 'var(--card-bg)', 
                                        width: '48px', 
                                        height: '48px', 
                                        display: 'flex', 
                                        alignItems: 'center', 
                                        justifyContent: 'center', 
                                        borderRadius: '12px',
                                        boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                                    }}>
                                        {insight.insight_type.includes('Surge') ? '🚀' : insight.insight_type.includes('Warning') ? '⚠️' : '📊'}
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '6px' }}>
                                            <h4 style={{ margin: 0, fontSize: '15px', color: 'var(--text-primary)' }}>{insight.insight_type}</h4>
                                            <span style={{ 
                                                fontSize: '10px', 
                                                padding: '2px 8px', 
                                                borderRadius: '100px', 
                                                background: insight.confidence > 0.9 ? '#f0fdf4' : '#eff6ff',
                                                color: insight.confidence > 0.9 ? '#16a34a' : '#2e67f8',
                                                fontWeight: 600
                                            }}>
                                                Confidence: {(insight.confidence * 100).toFixed(0)}%
                                            </span>
                                        </div>
                                        <p style={{ margin: 0, fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                                            {insight.prediction}
                                        </p>
                                        <div style={{ marginTop: '12px', fontSize: '11px', color: 'var(--text-secondary)', opacity: 0.8 }}>
                                            Analysis generated on {new Date(insight.created_at).toLocaleString()}
                                        </div>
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

export default OrderForecasts;
