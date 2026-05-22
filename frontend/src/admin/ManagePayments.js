import React, { useState, useEffect } from 'react';
import { endpoints } from '../api';

function ManagePayments() {
    const [payments, setPayments] = useState([]);
    const [filteredPayments, setFilteredPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    useEffect(() => {
        fetchPayments();
    }, []);

    const fetchPayments = async () => {
        try {
            const response = await fetch(endpoints.admin.payments);
            const data = await response.json();
            const paymentsArray = Array.isArray(data) ? data : [];
            setPayments(paymentsArray);
            setFilteredPayments(paymentsArray);
        } catch (err) {
            console.error("Error fetching payments:", err);
            setPayments([]);
            setFilteredPayments([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let result = payments;

        if (searchTerm) {
            const lowerSearch = searchTerm.toLowerCase();
            result = result.filter(p => 
                p.client_name.toLowerCase().includes(lowerSearch) || 
                p.freelancer_name.toLowerCase().includes(lowerSearch) ||
                p.id.toString().includes(lowerSearch)
            );
        }

        if (startDate) {
            result = result.filter(p => new Date(p.payment_date) >= new Date(startDate));
        }

        if (endDate) {
            // Set end date to end of day
            const end = new Date(endDate);
            end.setHours(23, 59, 59, 999);
            result = result.filter(p => new Date(p.payment_date) <= end);
        }

        setFilteredPayments(result);
    }, [searchTerm, startDate, endDate, payments]);

    const exportToCSV = () => {
        const headers = ["Transaction ID", "Date", "Client", "Freelancer", "Amount (LKR)", "Method", "Status"];
        const rows = filteredPayments.map(p => [
            p.id,
            new Date(p.payment_date).toLocaleString(),
            p.client_name,
            p.freelancer_name,
            p.amount,
            p.payment_method,
            p.payment_status
        ]);

        const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.setAttribute("href", url);
        link.setAttribute("download", `SkillBridge_Payments_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    if (loading) return <div className="admin-loading">Loading Transactions...</div>;

    return (
        <div className="dashboard-content" style={{ animation: 'fadeIn 0.5s ease' }}>
            <div className="admin-controls-card card" style={{ padding: '24px', marginBottom: '24px', background: 'white', borderRadius: '16px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                    <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                        <div className="search-box-admin">
                            <span className="search-icon">🔍</span>
                            <input 
                                type="text" 
                                placeholder="Search by name or ID..." 
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                style={{ padding: '10px 12px 10px 40px', borderRadius: '8px', border: '1px solid #e2e8f0', width: '250px' }}
                            />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <label style={{ fontSize: '12px', color: '#64748b', fontWeight: '600' }}>From:</label>
                            <input 
                                type="date" 
                                className="date-input"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                style={{ padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0' }}
                            />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <label style={{ fontSize: '12px', color: '#64748b', fontWeight: '600' }}>To:</label>
                            <input 
                                type="date" 
                                className="date-input"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                style={{ padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0' }}
                            />
                        </div>
                    </div>
                    <button className="btn-confirm-payment" onClick={exportToCSV} style={{ width: 'auto', background: '#10b981', padding: '10px 20px', borderRadius: '8px' }}>
                        📥 Export CSV
                    </button>
                </div>
            </div>

            <div className="admin-table-container card" style={{ padding: '24px', background: 'white', borderRadius: '16px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Date</th>
                            <th>Client</th>
                            <th>Freelancer</th>
                            <th>Amount</th>
                            <th>Method</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredPayments.length === 0 ? (
                            <tr>
                                <td colSpan="7" style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>No transactions found matching your filters.</td>
                            </tr>
                        ) : (
                            filteredPayments.map(payment => (
                                <tr key={payment.id}>
                                    <td style={{ fontWeight: '600', color: '#475569' }}>#{payment.id}</td>
                                    <td>
                                        <div style={{ fontSize: '14px', color: '#1e293b' }}>{new Date(payment.payment_date).toLocaleDateString()}</div>
                                        <div style={{ fontSize: '12px', color: '#64748b' }}>{new Date(payment.payment_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                                    </td>
                                    <td>
                                        <div style={{ fontWeight: '500' }}>{payment.client_name}</div>
                                        <div style={{ fontSize: '11px', color: '#64748b' }}>ID: {payment.client_id}</div>
                                    </td>
                                    <td>
                                        <div style={{ fontWeight: '500' }}>{payment.freelancer_name}</div>
                                        <div style={{ fontSize: '11px', color: '#64748b' }}>ID: {payment.freelancer_id}</div>
                                    </td>
                                    <td style={{ fontWeight: '700', color: '#10b981' }}>
                                        LKR {Number(payment.amount).toLocaleString()}
                                    </td>
                                    <td>
                                        <span className={`method-badge ${payment.payment_method}`}>
                                            {payment.payment_method.toUpperCase()}
                                        </span>
                                    </td>
                                    <td>
                                        <span className={`status-badge ${payment.payment_status}`}>
                                            {payment.payment_status}
                                        </span>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            <style dangerouslySetInnerHTML={{ __html: `
                .admin-table { width: 100%; border-collapse: collapse; margin-top: 10px; }
                .admin-table th { text-align: left; padding: 16px; border-bottom: 2px solid #f1f5f9; color: #64748b; font-size: 13px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; }
                .admin-table td { padding: 16px; border-bottom: 1px solid #f1f5f9; color: #475569; vertical-align: middle; }
                .status-badge { padding: 4px 12px; borderRadius: 20px; font-size: 11px; fontWeight: 700; text-transform: uppercase; }
                .status-badge.completed { background: #dcfce7; color: #166534; }
                .status-badge.pending { background: #fef3c7; color: #92400e; }
                .method-badge { padding: 2px 8px; borderRadius: 4px; font-size: 10px; fontWeight: 700; border: 1px solid #e2e8f0; color: #64748b; }
                .method-badge.paypal { border-color: #0070ba; color: #0070ba; }
                .method-badge.crypto { border-color: #f7931a; color: #f7931a; }
                .method-badge.card { border-color: #6366f1; color: #6366f1; }
            `}} />
        </div>
    );
}

export default ManagePayments;
