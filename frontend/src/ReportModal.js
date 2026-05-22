import React, { useState } from 'react';
import { endpoints } from './api';
import Toast from './Toast';
import './App.css'; // Reuse glassmorphism and buttons

function ReportModal({ isOpen, onClose, reporterId, reportedId, reportedName }) {
    const [reason, setReason] = useState('');
    const [description, setDescription] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [toast, setToast] = useState(null);

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!reason) return alert("Please select a reason");

        setIsSubmitting(true);
        try {
            const response = await fetch(endpoints.reports.submit, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    reporter_id: reporterId,
                    reported_id: reportedId,
                    reason,
                    description
                }),
            });

            if (response.ok) {
                setToast({ type: 'success', message: "Report submitted successfully. Our team will review it." });
                setTimeout(() => {
                    onClose();
                }, 2000);
            } else {
                setToast({ type: 'error', message: "Failed to submit report. Please try again." });
            }
        } catch (error) {
            console.error("Report submission error:", error);
            setToast({ type: 'error', message: "Network error. Please check your connection." });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="modal-overlay" style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center',
            justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(5px)'
        }}>
            <div className="profile-card" style={{ maxWidth: '500px', width: '90%', margin: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <h3 style={{ margin: 0 }}>Report User: {reportedName}</h3>
                    <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer', color: 'var(--text-secondary)' }}>&times;</button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: '20px' }}>
                        <h4 style={{ marginBottom: '8px' }}>Reason for Reporting</h4>
                        <select 
                            className="form-input-large" 
                            style={{ appearance: 'auto' }}
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            required
                        >
                            <option value="">Select a reason...</option>
                            <option value="Inappropriate Profile">Inappropriate Profile</option>
                            <option value="Scam/Fraudulent Activity">Scam/Fraudulent Activity</option>
                            <option value="Unprofessional Behavior">Unprofessional Behavior</option>
                            <option value="Harassment">Harassment</option>
                            <option value="Spam">Spam</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>

                    <div style={{ marginBottom: '20px' }}>
                        <h4 style={{ marginBottom: '8px' }}>Additional Details</h4>
                        <textarea 
                            className="form-input-large" 
                            style={{ height: '120px', resize: 'none' }}
                            placeholder="Please provide more context..."
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                        ></textarea>
                    </div>

                    <div style={{ display: 'flex', gap: '10px', marginTop: '30px' }}>
                        <button type="submit" className="btn-logout" style={{ flex: 1 }} disabled={isSubmitting}>
                            {isSubmitting ? 'Submitting...' : 'Submit Report'}
                        </button>
                        <button type="button" className="btn-cancel" style={{ flex: 1 }} onClick={onClose}>Cancel</button>
                    </div>
                </form>
            </div>
            {toast && (
                <Toast 
                    message={toast.message} 
                    type={toast.type} 
                    onClose={() => setToast(null)} 
                />
            )}
        </div>
    );
}

export default ReportModal;
