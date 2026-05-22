import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopNav from './TopNav';
import { API_BASE_URL, endpoints } from './api';
import './Dashboard.css';
import './CreateGig.css';

function EditGig() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [formData, setFormData] = useState({
        title: '',
        category: '',
        description: '',
        price: '',
        delivery_days: ''
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

    const showToast = (message, type = 'success') => {
        setToast({ show: true, message, type });
        if (type === 'success' && message.includes('successfully')) {
            setTimeout(() => {
                navigate('/my-gigs');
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
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        fetchGigData(id);
    }, [navigate, id]);

    const fetchGigData = async (gigId) => {
        try {
            const response = await fetch(endpoints.gigs.get(gigId));
            if (!response.ok) throw new Error('Failed to fetch gig');
            const data = await response.json();
            setFormData({
                title: data.title,
                category: data.category,
                description: data.description,
                price: data.price,
                delivery_days: data.delivery_days
            });
        } catch (error) {
            console.error('Error fetching gig:', error);
            showToast('Failed to load gig details', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleUpdate = async () => {
        if (!formData.category || !formData.title || !formData.description || !formData.price || !formData.delivery_days) {
            showToast('Please fill in all fields', 'error');
            return;
        }

        setSaving(true);
        try {
            const response = await fetch(endpoints.gigs.update(id), {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...formData,
                    delivery_days: parseInt(formData.delivery_days),
                    price: parseFloat(formData.price)
                })
            });

            const data = await response.json();
            if (response.ok) {
                showToast('Gig updated successfully!', 'success');
            } else {
                showToast(data.message || 'Error updating gig', 'error');
            }
        } catch (error) {
            console.error('Error updating gig:', error);
            showToast('Failed to connect to the server', 'error');
        } finally {
            setSaving(false);
        }
    };

    if (!user || loading) {
        return (
            <div className="dashboard-container freelancer-theme">
                <div style={{ padding: '60px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                    <div style={{ fontSize: '32px', marginBottom: '12px' }}>🔄</div>
                    Loading gig details...
                </div>
            </div>
        );
    }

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
                                    <path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 17c-.77 1.333.192 3 1.732 3z" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            )}
                        </div>
                        <p className="toast-msg">{toast.message}</p>
                    </div>
                </div>
            )}
            <Sidebar user={user} />

            <main className="creategig-main">
                <TopNav user={user} isFreelancer={true} API_BASE_URL={API_BASE_URL} />

                <div className="creategig-content-wrapper">
                    <div className="creategig-form-side">
                        <header style={{ marginBottom: '24px' }}>
                            <h2 style={{ color: 'var(--text-primary)', margin: 0 }}>Edit Your Gig</h2>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Update your professional service details</p>
                        </header>

                        <div className="form-section-card">
                            <h4>Gig Title</h4>
                            <input
                                type="text"
                                name="title"
                                className="form-input-large"
                                placeholder="e.g. I will design a modern logo"
                                value={formData.title}
                                onChange={handleInputChange}
                            />
                        </div>

                        <div className="form-section-card">
                            <h4>Category</h4>
                            <select
                                name="category"
                                className="form-input-large"
                                value={formData.category}
                                onChange={handleInputChange}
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
                                value={formData.description}
                                onChange={handleInputChange}
                            ></textarea>
                        </div>

                        <div className="price-time-row">
                            <div className="form-section-card">
                                <h4>Price (LKR)</h4>
                                <input
                                    type="number"
                                    name="price"
                                    className="form-input-large"
                                    value={formData.price}
                                    onChange={handleInputChange}
                                />
                            </div>
                            <div className="form-section-card">
                                <h4>Delivery Time (Days)</h4>
                                <input
                                    type="number"
                                    name="delivery_days"
                                    className="form-input-large"
                                    value={formData.delivery_days}
                                    onChange={handleInputChange}
                                />
                            </div>
                        </div>

                        <div className="form-actions">
                            <button className="btn-publish" onClick={handleUpdate} disabled={saving}>
                                {saving ? 'Saving...' : 'Save Changes'}
                            </button>
                            <button className="btn-cancel" onClick={() => navigate('/my-gigs')}>Cancel</button>
                        </div>
                    </div>

                    <aside className="creategig-info-sidebar">
                        <div className="info-card">
                            <h4>Status</h4>
                            <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                                This gig is currently <strong>Active</strong>. Updating it will instantaneously reflect changes to potential clients.
                            </p>
                        </div>
                    </aside>
                </div>
            </main>
        </div>
    );
}

export default EditGig;
