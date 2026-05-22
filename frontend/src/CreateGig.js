import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopNav from './TopNav';
import { API_BASE_URL, endpoints } from './api';
import './Dashboard.css';
import './CreateGig.css';

function CreateGig() {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [formData, setFormData] = useState({
        title: '',
        category: '',
        description: '',
        price: '',
        delivery_days: ''
    });
    const [loading, setLoading] = useState(false);
    const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

    const showToast = (message, type = 'success') => {
        setToast({ show: true, message, type });
        if (type === 'success') {
            setTimeout(() => {
                navigate('/dashboard');
            }, 2000);
        } else {
            setTimeout(() => {
                setToast(prev => ({ ...prev, show: false }));
            }, 3000);
        }
    };

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (!storedUser) {
            navigate('/login');
            return;
        }
        setUser(JSON.parse(storedUser));
    }, [navigate]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handlePublish = async () => {
        // Validation logic for professional data entry
        if (!formData.category) {
            showToast('Please select a service category', 'error');
            return;
        }
        if (!formData.title || !formData.description) {
            showToast('Please provide a title and detailed description', 'error');
            return;
        }
        if (!formData.price || parseFloat(formData.price) <= 0) {
            showToast('Please set a valid price (greater than 0)', 'error');
            return;
        }
        if (!formData.delivery_days || parseInt(formData.delivery_days) <= 0) {
            showToast('Delivery time must be at least 1 day', 'error');
            return;
        }

        setLoading(true);
        try {
            const response = await fetch(endpoints.gigs.create, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    freelancer_id: user.user_id,
                    ...formData,
                    delivery_days: parseInt(formData.delivery_days)
                })
            });

            const data = await response.json();
            if (response.ok) {
                showToast('Gig published successfully!', 'success');
            } else {
                showToast(data.message || 'Error publishing gig', 'error');
            }
        } catch (error) {
            console.error('Error publishing gig:', error);
            showToast('Failed to connect to the server', 'error');
        } finally {
            setLoading(false);
        }
    };

    if (!user) return null;

    return (
        <div className="creategig-container freelancer-theme">
            {toast.show && (
                <div className="custom-toast-overlay">
                    <div className={`custom-toast ${toast.type}`}>
                        <div className="toast-icon-circle">
                            {toast.type === 'success' ? (
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            ) : (
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 17c-.77 1.333.192 3 1.732 3z" 
                                    strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            )}
                        </div>
                        <p className="toast-msg">{toast.message}</p>
                    </div>
                </div>
            )}
            <Sidebar user={user} />

            {/* Main Content */}
            <main className="creategig-main">
                <TopNav user={user} isFreelancer={true} API_BASE_URL={API_BASE_URL} />

                <div className="creategig-content-wrapper">
                    {/* Form Side */}
                    <div className="creategig-form-side">
                        <div className="form-section-card">
                            <h4>Gig Title</h4>
                            <input
                                type="text"
                                name="title"
                                className="form-input-large"
                                placeholder="I will create a professional website using React"
                                value={formData.title}
                                onChange={handleInputChange}
                            />
                            <p className="form-hint">Be specific and descriptive</p>
                        </div>

                        <div className="form-section-card">
                            <h4>Category</h4>
                            <select
                                name="category"
                                className="form-input-large"
                                value={formData.category}
                                onChange={handleInputChange}
                                style={{ appearance: 'none', cursor: 'pointer' }}
                            >
                                <option value="">Select a category</option>
                                <option value="Web Development">Web Development</option>
                                <option value="Mobile App Development">Mobile App Development</option>
                                <option value="AI & Machine Learning">AI & Machine Learning</option>
                                <option value="UI/UX Design">UI/UX Design</option>
                                <option value="Graphic Design">Graphic Design</option>
                                <option value="Data Science">Data Science</option>
                                <option value="Digital Marketing">Digital Marketing</option>
                                <option value="Content Writing">Content Writing</option>
                                <option value="Cybersecurity">Cybersecurity</option>
                                <option value="Cloud Computing">Cloud Computing</option>
                            </select>
                        </div>

                        <div className="form-section-card">
                            <h4>Description</h4>
                            <textarea
                                name="description"
                                className="form-input-large"
                                style={{ height: '160px', resize: 'none' }}
                                placeholder="Describe your service, what's included, and what makes it unique..."
                                value={formData.description}
                                onChange={handleInputChange}
                            ></textarea>
                            <p className="form-hint">Minimum 120 characters</p>
                        </div>

                        <div className="price-time-row">
                            <div className="form-section-card">
                                <h4>Price (LKR)</h4>
                                <div className="price-input-wrapper">
                                    <span className="price-symbol">LKR</span>
                                    <input
                                        type="number"
                                        name="price"
                                        className="form-input-large"
                                        placeholder="50"
                                        value={formData.price}
                                        onChange={handleInputChange}
                                    />
                                </div>
                            </div>
                            <div className="form-section-card">
                                <h4>Delivery Time (Days)</h4>
                                <input
                                    type="number"
                                    name="delivery_days"
                                    className="form-input-large"
                                    placeholder="e.g. 3"
                                    value={formData.delivery_days}
                                    onChange={handleInputChange}
                                />
                            </div>
                        </div>

                        <div className="form-actions">
                            <button className="btn-publish" onClick={handlePublish} disabled={loading}>
                                {loading ? 'Publishing...' : 'Publish Gig'}
                            </button>
                            <button className="btn-cancel" onClick={() => navigate('/dashboard')}>Cancel</button>
                        </div>
                    </div>

                    {/* Info Sidebar */}
                    <aside className="creategig-info-sidebar">
                        <div className="info-card">
                            <div className="info-card-header">
                                <div className="info-icon-circle" style={{ background: '#eff6ff', color: '#3b82f6' }}>💡</div>
                                <h4>Pro Tips</h4>
                            </div>
                            <div className="pro-tips-list">
                                <ProTip check title="Use Clear Titles" desc="Be specific about what you offer" />
                                <ProTip check title="Add Portfolio Samples" desc="Show your best work" />
                                <ProTip check title="Competitive Pricing" desc="Research similar gigs" />
                                <ProTip check title="Fast Response Time" desc="Reply to inquiries quickly" />
                            </div>
                        </div>

                        <div className="info-card ai-visibility-card">
                            <div className="info-card-header">
                                <span style={{ fontSize: '20px' }}>✨</span>
                                <h4>AI-Powered Visibility</h4>
                            </div>
                            <p style={{ fontSize: '12px', color: '#6b7280', lineHeight: '1.5' }}>
                                Our AI analyzes your gig and automatically recommends it to clients searching for your skills.
                            </p>
                            <div className="quality-meter">
                                <div className="meter-label">
                                    <span>Gig Quality Score</span>
                                    <span>-</span>
                                </div>
                                <div className="meter-bar"></div>
                                <p style={{ fontSize: '10px', color: '#9ca3af', marginTop: '8px' }}>Complete the form to see your score</p>
                            </div>
                        </div>
                    </aside>
                </div>
            </main>
        </div>
    );
}

// Helpers
function ProTip({ check, title, desc }) {
    return (
        <div className="pro-tip">
            {check && <span className="tip-check">✓</span>}
            <div className="pro-tip-text">
                <strong>{title}</strong>
                <span>{desc}</span>
            </div>
        </div>
    );
}

export default CreateGig;
