import React, { useEffect, useState } from 'react';
import { endpoints } from '../api';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

function ManageReports() {
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetch(endpoints.reports.list)
            .then(res => res.json())
            .then(data => {
                setReports(Array.isArray(data) ? data : []);
                setLoading(false);
            })
            .catch(err => {
                console.error("Error fetching reports:", err);
                setLoading(false);
            });
    }, []);

    const updateStatus = async (reportId, newStatus) => {
        try {
            const res = await fetch(endpoints.reports.updateStatus(reportId), {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus })
            });
            if (res.ok) {
                setReports(reports.map(r => r.report_id === reportId ? { ...r, status: newStatus } : r));
            }
        } catch (err) {
            console.error("Error updating status:", err);
        }
    };

    const handleExportPDF = () => {
        const doc = new jsPDF();
        
        // Add Title
        doc.setFontSize(20);
        doc.text("SkillBridge User Reports", 14, 22);
        doc.setFontSize(11);
        doc.setTextColor(100);
        doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 30);
        
        // Prepare table data
        const tableColumn = ["Reported User", "Reporter", "Reason", "Status", "Date"];
        const tableRows = filteredReports.map(report => [
            `${report.reported_name} (ID: ${report.reported_id})`,
            `${report.reporter_name} (ID: ${report.reporter_id})`,
            report.reason,
            report.status.toUpperCase(),
            new Date(report.created_at).toLocaleDateString()
        ]);

        // Generate table
        autoTable(doc, {
            head: [tableColumn],
            body: tableRows,
            startY: 40,
            theme: 'striped',
            headStyles: { fillColor: [46, 103, 248] }, // Match SkillBridge blue
            styles: { fontSize: 9 }
        });

        doc.save(`SkillBridge_Reports_${new Date().toISOString().split('T')[0]}.pdf`);
    };

    const filteredReports = reports.filter(report => 
        report.reported_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        report.reporter_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        report.reason?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        report.description?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="dashboard-content">
            <div className="admin-toolbar">
                <div className="search-container">
                    <span>🔍</span>
                    <input 
                        type="text" 
                        placeholder="Search reports by user or reason..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="toolbar-actions">
                    <button className="btn-outline-green" onClick={handleExportPDF}>📥 Export Reports (PDF)</button>
                </div>
            </div>

            <div className="table-container">
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>Reported User</th>
                            <th>Reporter</th>
                            <th>Reason</th>
                            <th>Details</th>
                            <th>Status</th>
                            <th>Date</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan="7">
                                    <div className="full-width-msg" style={{ background: 'transparent', border: 'none' }}>
                                        <div className="icon">⏳</div>
                                        <h4>Loading Reports...</h4>
                                    </div>
                                </td>
                            </tr>
                        ) : filteredReports.length === 0 ? (
                            <tr>
                                <td colSpan="7">
                                    <div className="full-width-msg" style={{ background: 'transparent', border: 'none' }}>
                                        <div className="icon">🛡️</div>
                                        <h4>No Matching Reports</h4>
                                        <p>Try a different search term.</p>
                                    </div>
                                </td>
                            </tr>
                        ) : filteredReports.map(report => (
                            <tr key={report.report_id}>
                                <td>
                                    <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{report.reported_name}</div>
                                    <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>ID: {report.reported_id}</div>
                                </td>
                                <td>
                                    <div style={{ color: 'var(--text-primary)' }}>{report.reporter_name}</div>
                                    <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>ID: {report.reporter_id}</div>
                                </td>
                                <td><span className="badge badge-error" style={{ background: '#fef2f2', color: '#dc2626' }}>{report.reason}</span></td>
                                <td style={{ maxWidth: '200px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: 'var(--text-secondary)' }}>{report.description}</td>
                                <td><span className={`badge badge-${report.status}`}>{report.status}</span></td>
                                <td style={{ color: 'var(--text-secondary)' }}>{new Date(report.created_at).toLocaleDateString()}</td>
                                <td>
                                    <select 
                                        style={{ padding: '4px', borderRadius: '4px', border: '1px solid var(--border-color)', fontSize: '12px', background: 'var(--card-bg)', color: 'var(--text-primary)' }}
                                        value={report.status}
                                        onChange={(e) => updateStatus(report.report_id, e.target.value)}
                                    >
                                        <option value="pending">Pending</option>
                                        <option value="reviewed">Reviewed</option>
                                        <option value="resolved">Resolved</option>
                                        <option value="dismissed">Dismissed</option>
                                    </select>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default ManageReports;
