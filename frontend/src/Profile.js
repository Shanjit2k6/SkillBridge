// Profile.js
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopNav from './TopNav';
import Toast from './Toast';
import ReportModal from './ReportModal';
import { endpoints, API_BASE_URL, getProfilePicUrl } from './api';
import SriLankaMap from './SriLankaMap';
import './Dashboard.css';
import './Profile.css';

const PROGRAMMING_LANGUAGES = [
    'JavaScript', 'Python', 'Java', 'C++', 'C#', 'PHP', 'Ruby', 'Swift', 'Go', 
    'Rust', 'Kotlin', 'TypeScript', 'SQL', 'HTML/CSS', 'React', 'Node.js', 
    'Angular', 'Vue.js', 'Flutter', 'Dart', 'Solidity', 'R', 'MATLAB', 'Scala'
];

const CORE_SKILLS = [
    'Web Development', 'Mobile App Development', 'UI/UX Design', 'Graphic Design',
    'Data Science', 'Machine Learning', 'Artificial Intelligence', 'Cybersecurity',
    'Digital Marketing', 'Social Media Management', 'Content Writing', 'Copywriting',
    'Video Editing', 'Motion Graphics', 'Project Management', 'Business Analysis',
    'Blockchain Development', 'Game Development', 'Cloud Computing (AWS/Azure)', 
    'Database Management', 'DevOps', 'Sales & Lead Generation', 'Virtual Assistant'
];

function Profile() {
    const navigate = useNavigate();
    const { id: profileId } = useParams();
    const fileInputRef = useRef(null);
    const [user, setUser] = useState(null); // The user being viewed
    const [toast, setToast] = useState(null);
    const [isSaving, setIsSaving] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [isReadOnly, setIsReadOnly] = useState(false);

    // Form State
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [bio, setBio] = useState('');
    const [experience, setExperience] = useState(0);
    const [skills, setSkills] = useState([]);
    const [skillInput, setSkillInput] = useState('');
    const [languages, setLanguages] = useState([]);
    const [langInput, setLangInput] = useState('');
    const [socialLinks, setSocialLinks] = useState({ linkedin: '', github: '', portfolio: '' });
    const [locationInput, setLocationInput] = useState('');
    const [industry, setIndustry] = useState('');
    const [lat, setLat] = useState('');
    const [lng, setLng] = useState('');
    const [showReportModal, setShowReportModal] = useState(false);
    const [showDeactivateModal, setShowDeactivateModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loggedInUserId, setLoggedInUserId] = useState(null);

    useEffect(() => {
        const timer = setTimeout(() => {
            if (locationInput && locationInput.length > 2) {
                fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(locationInput)}`)
                    .then(res => res.json())
                    .then(data => {
                        if (data && data.length > 0) {
                            const { lat: newLat, lon: newLng } = data[0];
                            setLat(newLat);
                            setLng(newLng);
                        }
                    })
                    .catch(err => console.error("Geocoding error:", err));
            }
        }, 1000); // 1-second debounce

        return () => clearTimeout(timer);
    }, [locationInput]);

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (!storedUser || storedUser === 'undefined') {
            navigate('/login');
            return;
        }
        const loggedInUser = JSON.parse(storedUser);
        setLoggedInUserId(loggedInUser.user_id);

        const fetchUserData = async () => {
            // Case 1: Viewing my own profile or no ID specified
            if (!profileId || Number(profileId) === loggedInUser.user_id) {
                setIsReadOnly(false);
                setUser(loggedInUser);
                initializeForm(loggedInUser);
            } 
            // Case 2: Viewing someone else
            else {
                setIsReadOnly(true);
                try {
                    const res = await fetch(endpoints.freelancers.get(profileId));
                    if (res.ok) {
                        const otherUser = await res.json();
                        setUser(otherUser);
                        initializeForm(otherUser);
                    } else {
                        setToast({ type: 'error', message: 'User not found' });
                    }
                } catch (err) {
                    console.error("Error fetching profile:", err);
                }
            }
        };

        const initializeForm = (userData) => {
            setFullName(userData.full_name || '');
            setEmail(userData.email || '');
            setBio(userData.bio || '');
            setExperience(userData.experience || 0);
            try {
                const rawSkills = typeof userData.skills === 'string' ? JSON.parse(userData.skills || '[]') : (userData.skills || []);
                setSkills(Array.isArray(rawSkills) ? rawSkills : []);
                const rawLanguages = typeof userData.languages === 'string' ? JSON.parse(userData.languages || '[]') : (userData.languages || []);
                setLanguages(Array.isArray(rawLanguages) ? rawLanguages : []);
                const rawSocial = typeof userData.social_links === 'string' ? JSON.parse(userData.social_links || '{}') : (userData.social_links || {});
                setSocialLinks({
                    linkedin: rawSocial?.linkedin || '',
                    github: rawSocial?.github || '',
                    portfolio: rawSocial?.portfolio || ''
                });
                setLocationInput(userData.location || '');
                setIndustry(userData.industry || '');
                setLat(userData.latitude || '');
                setLng(userData.longitude || '');
            } catch (e) {
                console.error("Error parsing user data", e);
            }
        };

        fetchUserData();
    }, [navigate, profileId]);

    const handleSave = async (e) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            const response = await fetch(endpoints.auth.updateProfile, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    user_id: user.user_id,
                    full_name: fullName,
                    email,
                    bio,
                    skills,
                    experience,
                    languages,
                    social_links: socialLinks,
                    profile_picture: user.profile_picture,
                    role: user.role,
                    location: locationInput,
                    industry,
                    latitude: lat,
                    longitude: lng
                }),
            });
            const data = await response.json();
            if (response.ok) {
                localStorage.setItem('user', JSON.stringify(data.user));
                setUser(data.user);
                setToast({ type: 'success', message: 'Profile updated successfully!' });
            } else {
                setToast({ type: 'error', message: data.message || 'Update failed' });
            }
        } catch (error) {
            setToast({ type: 'error', message: 'Network Error' });
        } finally {
            setIsSaving(false);
        }
    };

    const handlePhotoUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('profile_pic', file);
        formData.append('user_id', user.user_id);

        setIsUploading(true);
        try {
            const response = await fetch(endpoints.auth.uploadPfp, {
                method: 'POST',
                body: formData,
            });

            if (response.status === 404) {
                throw new Error("Server route not found. Please ensure you restarted the backend server (node server.js).");
            }

            const contentType = response.headers.get("content-type");
            if (!contentType || !contentType.includes("application/json")) {
                const text = await response.text();
                console.error("Non-JSON response:", text);
                throw new Error("Server returned an invalid response. Please restart your backend server.");
            }

            const data = await response.json();
            if (response.ok) {
                localStorage.setItem('user', JSON.stringify(data.user));
                setUser(data.user);
                setToast({ type: 'success', message: 'Profile picture updated!' });
            } else {
                setToast({ type: 'error', message: data.message || 'Upload failed' });
            }
        } catch (error) {
            console.error("Upload error:", error);
            setToast({ type: 'error', message: error.message || 'Network Error - Is the backend running?' });
        } finally {
            setIsUploading(false);
        }
    };

    const removePhoto = async () => {
        // Simple logic: just clear the field in the database
        setIsUploading(true);
        try {
            const response = await fetch(endpoints.auth.updateProfile, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...user,
                    profile_picture: null
                }),
            });
            const data = await response.json();
            if (response.ok) {
                localStorage.setItem('user', JSON.stringify(data.user));
                setUser(data.user);
                setToast({ type: 'success', message: 'Photo removed' });
            }
        } catch (err) {
            setToast({ type: 'error', message: 'Network Error' });
        } finally {
            setIsUploading(false);
        }
    };

    const handleLocationSelect = (selectedLat, selectedLng) => {
        setLat(selectedLat.toFixed(6));
        setLng(selectedLng.toFixed(6));
    };

    const addSkill = () => {
        const valueToAdd = skillInput;
        if (valueToAdd && !skills.includes(valueToAdd)) {
            setSkills([...skills, valueToAdd]);
            setSkillInput('');
        }
    };

    const removeSkill = (skill) => {
        setSkills(skills.filter(s => s !== skill));
    };

    const addLanguage = () => {
        const valueToAdd = langInput;
        if (valueToAdd && !languages.includes(valueToAdd)) {
            setLanguages([...languages, valueToAdd]);
            setLangInput('');
        }
    };

    const removeLanguage = (lang) => {
        setLanguages(languages.filter(l => l !== lang));
    };

    const handleDeactivate = async () => {
        setIsSaving(true);
        try {
            const response = await fetch(endpoints.auth.deactivate, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ user_id: user.user_id }),
            });
            if (response.ok) {
                localStorage.removeItem('user');
                localStorage.removeItem('token');
                setToast({ type: 'success', message: 'Account deactivated. You will be logged out.' });
                setTimeout(() => navigate('/login'), 2000);
            } else {
                const data = await response.json();
                setToast({ type: 'error', message: data.message || 'Deactivation failed' });
            }
        } catch (error) {
            setToast({ type: 'error', message: 'Network Error' });
        } finally {
            setIsSaving(false);
            setShowDeactivateModal(false);
        }
    };

    const handleDelete = async () => {
        setIsSaving(true);
        try {
            const response = await fetch(endpoints.auth.delete, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ user_id: user.user_id, password: confirmPassword }),
            });
            if (response.ok) {
                localStorage.removeItem('user');
                localStorage.removeItem('token');
                setToast({ type: 'success', message: 'Account deleted. Farewell!' });
                setTimeout(() => navigate('/'), 2000);
            } else {
                const data = await response.json();
                setToast({ type: 'error', message: data.message || 'Deletion failed' });
            }
        } catch (error) {
            setToast({ type: 'error', message: 'Network Error' });
        } finally {
            setIsSaving(false);
            if (showDeleteModal) setConfirmPassword(''); // Reset password on modal close
            setShowDeleteModal(false);
        }
    };

    if (!user) {
        return (
            <div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center', background: 'var(--theme-bg)', color: 'var(--text-secondary)' }}>
                <div style={{ textAlign: 'center' }}>
                    <div className="loading-spinner" style={{ marginBottom: '16px' }}></div>
                    <p>Loading profile information...</p>
                    {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
                </div>
            </div>
        );
    }

    const isFreelancer = user?.role === 'freelancer';
    const userInitials = user?.full_name ? user.full_name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2) : 'U';
    const profilePicUrl = getProfilePicUrl(user?.profile_picture);

    return (
        <div className={`profile-container ${!isFreelancer ? 'client-theme' : ''}`}>
            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

            <Sidebar user={user} />

            <ReportModal 
                isOpen={showReportModal} 
                onClose={() => setShowReportModal(false)}
                reporterId={loggedInUserId}
                reportedId={user.user_id}
                reportedName={user.full_name}
            />

            {/* Main Content */}
            <main className="profile-main">
                <TopNav user={user} isFreelancer={isFreelancer} API_BASE_URL={API_BASE_URL} />

                <div className="profile-content-wrapper">
                    <div className="profile-form-column">
                        <div className="profile-card">
                            <h3>Edit Profile</h3>
                            <p style={{ color: '#64748b', fontSize: '14px', marginTop: '-16px', marginBottom: '32px' }}>
                                {isFreelancer ? "Update your professional information for clients" : "Update your company or personal client details"}
                            </p>

                            <h4>Profile Picture</h4>
                            <div className="photo-upload-section">
                                <div className="avatar-large" style={{ overflow: 'hidden' }}>
                                    {profilePicUrl ? <img src={profilePicUrl} alt="PFP" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : userInitials}
                                </div>
                                <div className="photo-actions">
                                    {!isReadOnly && (
                                        <>
                                            <input
                                                type="file"
                                                ref={fileInputRef}
                                                style={{ display: 'none' }}
                                                accept="image/*"
                                                onChange={handlePhotoUpload}
                                            />
                                            <button className="btn-upload" onClick={() => fileInputRef.current.click()} disabled={isUploading}>
                                                {isUploading ? 'Uploading...' : 'Upload Photo'}
                                            </button>
                                            <button className="btn-remove" onClick={removePhoto}>Remove</button>
                                        </>
                                    )}
                                </div>
                            </div>

                            <form onSubmit={handleSave}>
                                <div className="price-time-row" style={{ marginTop: '32px' }}>
                                    <div style={{ flex: 1 }}>
                                        <h4>Full Name</h4>
                                        <input
                                            type="text"
                                            className="form-input-large"
                                            value={fullName}
                                            onChange={(e) => setFullName(e.target.value)}
                                            required
                                            disabled={isReadOnly}
                                        />
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <h4>Email Address</h4>
                                        <input
                                            type="email"
                                            className="form-input-large"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            required
                                            disabled={isReadOnly}
                                        />
                                    </div>
                                </div>

                                <div style={{ marginTop: '24px' }}>
                                    <h4>{isFreelancer ? "Professional Bio" : "Company/About Bio"}</h4>
                                    <textarea
                                        className="form-input-large"
                                        style={{ height: '120px', resize: 'none' }}
                                        placeholder={isReadOnly ? "" : "Describe your background..."}
                                        value={bio}
                                        onChange={(e) => setBio(e.target.value)}
                                        disabled={isReadOnly}
                                    ></textarea>
                                </div>

                                {isFreelancer && (
                                    <>
                                        <div style={{ marginTop: '24px' }}>
                                            <h4>Professional Skills</h4>
                                            {!isReadOnly && (
                                                <div className="pill-input-group">
                                                    <select
                                                        className="form-input-large"
                                                        value={skillInput}
                                                        onChange={(e) => setSkillInput(e.target.value)}
                                                        disabled={isReadOnly}
                                                        style={{ appearance: 'auto' }}
                                                    >
                                                        <option value="">Select a skill</option>
                                                        {CORE_SKILLS.filter(s => !skills.includes(s)).map(s => (
                                                            <option key={s} value={s}>{s}</option>
                                                        ))}
                                                    </select>
                                                    <button type="button" className="btn-remove" onClick={addSkill} disabled={isReadOnly || !skillInput}>Add</button>
                                                </div>
                                            )}
                                            <div className="pill-container">
                                                {(skills || []).map(skill => (
                                                    <span key={skill} className="pill-tag">{skill} <span style={{ cursor: 'pointer' }} onClick={() => removeSkill(skill)}>x</span></span>
                                                ))}
                                            </div>
                                        </div>

                                        <div style={{ marginTop: '24px' }}>
                                            <h4>Years of Experience</h4>
                                            <input
                                                type="number"
                                                className="form-input-large"
                                                placeholder="e.g. 5"
                                                value={experience}
                                                onChange={(e) => setExperience(e.target.value)}
                                                disabled={isReadOnly}
                                            />
                                        </div>
                                    </>
                                )}

                                <div style={{ marginTop: '24px' }}>
                                    <h4>Programming Languages / Tech Stacks</h4>
                                    <div className="pill-input-group">
                                        <select
                                            className="form-input-large"
                                            value={langInput}
                                            onChange={(e) => setLangInput(e.target.value)}
                                            disabled={isReadOnly}
                                            style={{ appearance: 'auto' }}
                                        >
                                            <option value="">Select a language</option>
                                            {PROGRAMMING_LANGUAGES.filter(lang => !languages.includes(lang)).map(lang => (
                                                <option key={lang} value={lang}>{lang}</option>
                                            ))}
                                        </select>
                                        <button type="button" className="btn-remove" onClick={addLanguage} disabled={isReadOnly || !langInput}>Add</button>
                                    </div>
                                    <div className="pill-container">
                                        {(languages || []).map(lang => (
                                            <span key={lang} className="pill-tag" style={{ background: '#f5f3ff', color: '#7c3aed' }}>
                                                {lang} <span style={{ cursor: 'pointer' }} onClick={() => removeLanguage(lang)}>x</span>
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                <div style={{ marginTop: '24px' }}>
                                    <h4>Social Links</h4>
                                    <SocialInput
                                        icon="💼"
                                        placeholder="LinkedIn URL"
                                        value={socialLinks.linkedin}
                                        onChange={(val) => setSocialLinks({ ...socialLinks, linkedin: val })}
                                    />
                                    <SocialInput
                                        icon="💻"
                                        placeholder="GitHub URL"
                                        value={socialLinks.github}
                                        onChange={(val) => setSocialLinks({ ...socialLinks, github: val })}
                                    />
                                    <SocialInput
                                        icon="🌐"
                                        placeholder="Portfolio URL"
                                        value={socialLinks.portfolio}
                                        onChange={(val) => setSocialLinks({ ...socialLinks, portfolio: val })}
                                    />
                                </div>
                                <div style={{ marginTop: '24px' }}>
                                    <h4>Geographic Location</h4>
                                    <input
                                        type="text"
                                        className="form-input-large"
                                        placeholder="City, Country (e.g. Colombo, Sri Lanka)"
                                        value={locationInput}
                                        onChange={(e) => setLocationInput(e.target.value)}
                                        disabled={isReadOnly}
                                    />
                                    {!isReadOnly && (
                                        <div style={{ marginTop: '16px', marginBottom: '24px' }}>
                                            <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '8px' }}>
                                                Select your location on the map below to automatically set coordinates:
                                            </p>
                                            <SriLankaMap 
                                                lat={lat} 
                                                lng={lng} 
                                                isPicker={true} 
                                                onLocationSelect={handleLocationSelect} 
                                            />
                                        </div>
                                    )}
                                    {!isFreelancer && (
                                        <div style={{ marginTop: '24px' }}>
                                            <h4>Industry</h4>
                                            <input
                                                type="text"
                                                className="form-input-large"
                                                placeholder="e.g. Software, Banking, Retail"
                                                value={industry}
                                                onChange={(e) => setIndustry(e.target.value)}
                                                disabled={isReadOnly}
                                            />
                                        </div>
                                    )}
                                </div>

                                <div className="form-actions" style={{ marginTop: '40px' }}>
                                    {!isReadOnly ? (
                                        <>
                                            <button type="submit" className="btn-publish" style={{ flex: 'none', padding: '14px 60px' }} disabled={isSaving}>
                                                {isSaving ? 'Saving...' : 'Save Changes'}
                                            </button>
                                            <button type="button" className="btn-cancel" onClick={() => navigate('/dashboard')}>Cancel</button>
                                        </>
                                    ) : (
                                        <div style={{ display: 'flex', gap: '12px' }}>
                                            <button type="button" className="btn-publish" style={{ flex: 'none', padding: '14px 40px' }} onClick={() => navigate(-1)}>
                                                Back to Chat
                                            </button>
                                            <button type="button" className="btn-logout" style={{ flex: 'none', padding: '14px 40px' }} onClick={() => setShowReportModal(true)}>
                                                🚩 Report User
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </form>

                            {!isReadOnly && (
                                <div className="danger-zone">
                                    <div className="danger-card">
                                        <h3>Danger Zone</h3>
                                        <p style={{ color: '#94a3b8', fontSize: '14px', marginBottom: '8px' }}>
                                            Once you delete your account, there is no going back. Please be certain.
                                        </p>
                                        <div className="danger-actions">
                                            <button 
                                                className="btn-outline-danger" 
                                                onClick={() => setShowDeactivateModal(true)}
                                                disabled={isSaving}
                                            >
                                                Deactivate Account
                                            </button>
                                            <button 
                                                className="btn-danger" 
                                                onClick={() => setShowDeleteModal(true)}
                                                disabled={isSaving}
                                            >
                                                Delete Account
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Sidebar Column */}
                    <aside className="profile-sidebar">
                        <div className="sidebar-card">
                            <div className="strength-header">
                                <strong>Profile Strength</strong>
                            </div>
                            <div className="strength-bar">
                                <div className="strength-fill" style={{ width: bio ? '100%' : '50%' }}></div>
                            </div>
                            <div className="strength-checklist">
                                <div className="check-item">✓ Account created</div>
                                {bio && <div className="check-item">✓ Bio completed</div>}
                                {(skills || []).length > 0 && <div className="check-item">✓ Skills listed</div>}
                            </div>
                        </div>


                        <div className="sidebar-card">
                            <h4>📊 Account Stats</h4>
                            <div className="sidebar-stat-item">
                                <div className="sidebar-stat-val">Active</div>
                                <div className="sidebar-stat-label">Account Status</div>
                            </div>
                            <div className="sidebar-stat-item">
                                <div className="sidebar-stat-val">{user.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}</div>
                                <div className="sidebar-stat-label">Member Since</div>
                            </div>
                        </div>
                    </aside>
                </div>
            </main>

            {/* Deactivation Confirmation Modal */}
            {showDeactivateModal && (
                <div className="profile-modal-overlay">
                    <div className="profile-modal">
                        <div className="confirm-icon-xl">⏸️</div>
                        <h2>Deactivate Account?</h2>
                        <p>
                            Your profile will be hidden and you'll be logged out. You can reactivate your account later by contacting support.
                        </p>
                        <div className="form-actions" style={{ justifyContent: 'center' }}>
                            <button className="btn-cancel" onClick={() => setShowDeactivateModal(false)}>Cancel</button>
                            <button className="btn-outline-danger" onClick={handleDeactivate}>Yes, Deactivate</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Deletion Confirmation Modal */}
            {showDeleteModal && (
                <div className="profile-modal-overlay">
                    <div className="profile-modal">
                        <div className="confirm-icon-xl">⚠️</div>
                        <h2>Permanent Deletion?</h2>
                        <p>
                            This will permanently flag your account for deletion. All your data will be removed from our active systems. This action cannot be undone.
                        </p>
                        <div className="admin-form-group" style={{ marginTop: '20px', textAlign: 'left' }}>
                            <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)' }}>Enter Password to Confirm</label>
                            <input 
                                type="password" 
                                className="form-input-large" 
                                placeholder="Your account password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                style={{ marginTop: '8px' }}
                            />
                        </div>
                        <div className="form-actions" style={{ justifyContent: 'center', marginTop: '32px' }}>
                            <button className="btn-cancel" onClick={() => { setShowDeleteModal(false); setConfirmPassword(''); }}>Cancel</button>
                            <button className="btn-danger" onClick={handleDelete} disabled={!confirmPassword || isSaving}>
                                {isSaving ? 'Verifying...' : 'Yes, Delete Permanently'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

function SocialInput({ icon, placeholder, value, onChange }) {
    return (
        <div className="social-input-group">
            <div className="social-icon-box">{icon}</div>
            <input
                type="text"
                className="form-input-large"
                placeholder={placeholder}
                value={value}
                onChange={(e) => onChange(e.target.value)}
            />
        </div>
    );
}

export default Profile;
