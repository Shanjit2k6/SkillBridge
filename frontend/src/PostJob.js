import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopNav from './TopNav';
import { API_BASE_URL, endpoints } from './api';
import './Dashboard.css';
import './PostJob.css';

function PostJob() {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [formData, setFormData] = useState({
        title: '',
        category: '',
        budget: '',
        deadline: '',
        description: ''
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
        if (!storedUser || storedUser === 'undefined') {
            navigate('/login');
            return;
        }
        try {
            setUser(JSON.parse(storedUser));
        } catch (error) {
            console.error('Failed to parse user data:', error);
            localStorage.removeItem('user');
            navigate('/login');
        }
    }, [navigate]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async () => {
        if (!formData.title || !formData.category || !formData.budget || !formData.deadline || !formData.description) {
            showToast('Please fill in all fields', 'error');
            return;
        }

        if (parseFloat(formData.budget) <= 0) {
            showToast('Budget must be a positive number', 'error');
            return;
        }

        if (parseInt(formData.deadline) <= 0) {
            showToast('Deadline must be at least 1 day', 'error');
            return;
        }

        setLoading(true);
        try {
            const response = await fetch(endpoints.jobs.create, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    client_id: user.user_id,
                    ...formData
                })
            });

            const data = await response.json();
            if (response.ok) {
                showToast('Job posted successfully!', 'success');
            } else {
                showToast(data.message || 'Error posting job', 'error');
            }
        } catch (error) {
            console.error('Error posting job:', error);
            showToast('Failed to connect to the server', 'error');
        } finally {
            setLoading(false);
        }
    };

    if (!user) return null;

    return (
        <div className="dashboard-container client-theme">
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
                                    <path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 17c-.77 1.333.192 3 1.732 3z" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            )}
                        </div>
                        <p className="toast-msg">{toast.message}</p>
                    </div>
                </div>
            )}
            <Sidebar user={user} />

            {/* Main Content */}
            <main className="dashboard-main">
                <TopNav user={user} isFreelancer={false} API_BASE_URL={API_BASE_URL} />

                <div className="dashboard-content-wrapper">
                    <div className="dashboard-center-content">
                        <div className="post-job-card">
                            <div className="form-group">
                                <label>Category</label>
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

                            <div className="form-group">
                                <label>Job Title</label>
                                <input
                                    type="text"
                                    name="title"
                                    className="form-input-large"
                                    placeholder="Looking for React Developer to build SaaS platform"
                                    value={formData.title}
                                    onChange={handleInputChange}
                                />
                            </div>

                            <div style={{ display: 'flex', gap: '24px' }}>
                                <div className="form-group" style={{ flex: 1 }}>
                                    <label>Budget (LKR)</label>
                                    <div className="input-with-icon">
                                        <span className="input-icon">LKR</span>
                                        <input
                                            type="number"
                                            name="budget"
                                            className="form-input-large"
                                            placeholder="500"
                                            style={{ paddingLeft: '52px' }}
                                            value={formData.budget}
                                            onChange={handleInputChange}
                                        />
                                    </div>
                                </div>
                                <div className="form-group" style={{ flex: 1 }}>
                                    <label>Project Deadline</label>
                                    <input
                                        type="date"
                                        name="deadline"
                                        className="form-input-large"
                                        value={formData.deadline}
                                        onChange={handleInputChange}
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Project Description</label>
                                <textarea
                                    name="description"
                                    className="form-input-large"
                                    style={{ height: '150px', resize: 'none' }}
                                    placeholder="Describe your project requirements, deliverables, and expectations..."
                                    value={formData.description}
                                    onChange={handleInputChange}
                                ></textarea>
                            </div>

                            <div className="ai-post-matching-banner">
                                <div style={{ display: 'flex', gap: '16px' }}>
                                    <span style={{ fontSize: '24px' }}>✨</span>
                                    <div>
                                        <strong style={{ color: '#2e67f8' }}>AI-Powered Matching</strong>
                                        <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: '#64748b' }}>Our AI will analyze your job requirements and automatically match you with the best freelancers based on skills, experience, and availability.</p>
                                    </div>
                                </div>
                            </div>

                            <div className="form-actions-row">
                                <button className="btn-publish" style={{ padding: '14px 60px' }} onClick={handleSubmit} disabled={loading}>
                                    {loading ? 'Posting...' : 'Post Job'}
                                </button>
                                <button className="btn-edit-outline" style={{ padding: '14px 40px' }} onClick={() => navigate('/dashboard')}>Cancel</button>
                            </div>
                        </div>
                    </div>

                    {/* Right Sidebars */}
                    <aside className="postjob-sidebars">
                        <div className="sidebar-info-card success-tips-card">
                            <h4>✅ Success Tips</h4>
                            <div className="tip-item">
                                <span className="tip-num">1</span>
                                <p>Gigs with images get 5x more views</p>
                            </div>
                            <div className="tip-item">
                                <span className="tip-num">2</span>
                                <p>Detailed descriptions increase bookings by 3x</p>
                            </div>
                            <div className="tip-item">
                                <span className="tip-num">3</span>
                                <p>Fast delivery options boost orders by 40%</p>
                            </div>
                        </div>
                    </aside>
                </div>
            </main>
        </div>
    );
}

export default PostJob;
