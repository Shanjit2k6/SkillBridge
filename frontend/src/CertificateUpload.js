// CertificateUpload.js
import React, { useState, useEffect } from 'react';
import { endpoints } from './api';
import './CertificateUpload.css';

function CertificateUpload({ user }) {
    const [certificates, setCertificates] = useState([]);
    const [uploading, setUploading] = useState(false);
    const [form, setForm] = useState({ title: '', issued_by: '' });
    const [file, setFile] = useState(null);
    const [result, setResult] = useState(null);
    const [dragOver, setDragOver] = useState(false);

    useEffect(() => {
        if (user?.user_id) fetchCertificates();
    }, [user]);

    const fetchCertificates = async () => {
        try {
            const res = await fetch(endpoints.freelancers.certificates(user.user_id));
            const data = await res.json();
            setCertificates(data);
        } catch (e) { console.error(e); }
    };

    const handleUpload = async (e) => {
        e.preventDefault();
        if (!file || !form.title) return alert('Please fill in all fields');

        setUploading(true);
        setResult(null);

        const formData = new FormData();
        formData.append('certificate', file);
        formData.append('freelancer_id', user.user_id);
        formData.append('title', form.title);
        formData.append('issued_by', form.issued_by);

        try {
            const res = await fetch(endpoints.freelancers.uploadCertificate, {
                method: 'POST',
                body: formData
            });
            const data = await res.json();
            setResult(data);
            setForm({ title: '', issued_by: '' });
            setFile(null);
            fetchCertificates();
        } catch (e) {
            setResult({ message: 'Upload failed. Please try again.' });
        }
        setUploading(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setDragOver(false);
        const dropped = e.dataTransfer.files[0];
        if (dropped) setFile(dropped);
    };

    const getStatusIcon = (status) => {
        if (status === 'verified') return { icon: '✅', color: '#10b981', label: 'AI Verified' };
        if (status === 'rejected') return { icon: '⚠️', color: '#ef4444', label: 'Flagged by AI' };
        return { icon: '⏳', color: '#f59e0b', label: 'Pending Review' };
    };

    return (
        <div className="cert-container">
            {/* Upload Form */}
            <div className="cert-upload-card">
                <div className="cert-card-header">
                    <span className="cert-icon">🎓</span>
                    <div>
                        <h3 className="cert-card-title">Upload Certificate</h3>
                        <p className="cert-card-sub">Our AI engine will verify your documents and extract verified skills to boost your job recommendations.</p>
                    </div>
                </div>

                <form onSubmit={handleUpload} className="cert-form">
                    <div className="cert-form-row">
                        <div className="cert-input-group">
                            <label>Certificate Title *</label>
                            <input
                                type="text"
                                value={form.title}
                                onChange={(e) => setForm({ ...form, title: e.target.value })}
                                placeholder="e.g. AWS Certified Solutions Architect"
                                className="cert-input"
                                required
                            />
                        </div>
                        <div className="cert-input-group">
                            <label>Issued By</label>
                            <input
                                type="text"
                                value={form.issued_by}
                                onChange={(e) => setForm({ ...form, issued_by: e.target.value })}
                                placeholder="e.g. Amazon Web Services"
                                className="cert-input"
                            />
                        </div>
                    </div>

                    {/* Drag and Drop Zone */}
                    <div
                        className={`cert-dropzone ${dragOver ? 'drag-over' : ''} ${file ? 'file-selected' : ''}`}
                        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                        onDragLeave={() => setDragOver(false)}
                        onDrop={handleDrop}
                        onClick={() => document.getElementById('cert-file-input').click()}
                    >
                        <input
                            id="cert-file-input"
                            type="file"
                            accept=".pdf,.jpg,.jpeg,.png"
                            style={{ display: 'none' }}
                            onChange={(e) => setFile(e.target.files[0])}
                        />
                        {file ? (
                            <>
                                <div className="cert-file-icon">📄</div>
                                <strong className="cert-file-name">{file.name}</strong>
                                <span className="cert-file-size">{(file.size / 1024).toFixed(1)} KB</span>
                            </>
                        ) : (
                            <>
                                <div className="cert-upload-icon">📤</div>
                                <strong>Drop document here or click to browse</strong>
                                <span className="cert-file-hint">Supports PDF, JPG, PNG</span>
                            </>
                        )}
                    </div>

                    <button type="submit" className="cert-upload-btn" disabled={uploading}>
                        {uploading ? (
                            <><span className="cert-btn-spinner" /> AI Analyzing...</>
                        ) : (
                            <><span>🤖</span> Upload & Verify with AI</>
                        )}
                    </button>
                </form>

                {/* AI Result Panel */}
                {result && (
                    <div className={`cert-result ${result.verified ? 'result-verified' : 'result-rejected'}`}>
                        <div className="cert-result-header">
                            <span style={{ fontSize: '24px' }}>{result.verified ? '✅' : '⚠️'}</span>
                            <div>
                                <strong>{result.verified ? 'AI Verification Passed!' : 'AI Flagged Potential Issue'}</strong>
                                <p className="cert-result-msg">{result.message}</p>
                            </div>
                        </div>
                        {result.extractedSkills && result.extractedSkills.length > 0 && (
                            <div className="cert-skills-extracted">
                                <span className="cert-skills-label">🧠 Skills Extracted by AI:</span>
                                <div className="cert-tags">
                                    {result.extractedSkills.map((s, i) => (
                                        <span key={i} className="cert-tag">{s}</span>
                                    ))}
                                </div>
                            </div>
                        )}
                        {result.score !== undefined && (
                            <div className="cert-score-bar">
                                <span>Verification Score: <strong>{result.score}%</strong></span>
                                <div className="cert-score-track">
                                    <div
                                        className="cert-score-fill"
                                        style={{
                                            width: `${result.score}%`,
                                            background: result.verified ? '#10b981' : '#ef4444'
                                        }}
                                    />
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Uploaded Certificates List */}
            <div className="cert-list-card">
                <h3 className="cert-list-title">My Documents</h3>
                {certificates.length === 0 ? (
                    <div className="cert-empty">
                        <span style={{ fontSize: '40px' }}>📂</span>
                        <p>No certificates uploaded yet.<br/>Upload your first document to unlock AI-powered job matches!</p>
                    </div>
                ) : (
                    <div className="cert-items">
                        {certificates.map((cert, idx) => {
                            const status = getStatusIcon(cert.verified_status);
                            let skills = [];
                            try { skills = JSON.parse(cert.extracted_skills) || []; } catch {}
                            return (
                                <div key={idx} className="cert-item">
                                    <div className="cert-item-left">
                                        <div className="cert-doc-icon">📃</div>
                                        <div>
                                            <strong className="cert-item-title">{cert.title}</strong>
                                            <span className="cert-item-sub">{cert.issued_by || 'Unknown issuer'}</span>
                                            {skills.length > 0 && (
                                                <div className="cert-tags" style={{ marginTop: '6px' }}>
                                                    {skills.map((s, i) => (
                                                        <span key={i} className="cert-tag cert-tag-small">{s}</span>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    <div className="cert-item-right">
                                        <span className="cert-status-badge" style={{ color: status.color, borderColor: status.color }}>
                                            {status.icon} {status.label}
                                        </span>
                                        {cert.ai_score !== null && (
                                            <span className="cert-score-mini">{Math.round(cert.ai_score * 100)}% AI Score</span>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}

export default CertificateUpload;
