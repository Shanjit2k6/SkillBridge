// Centralized API configuration
// This dynamically determines the base URL based on the environment.

const isProduction = process.env.NODE_ENV === 'production';

// In production, the backend serves the frontend, so the API is on the same origin.
// In development, the backend is likely on port 5000.
export const API_BASE_URL = isProduction
    ? '' // Empty string means use the same host/port as the frontend
    : `http://${window.location.hostname}:5001`;
    
export const getProfilePicUrl = (path) => {
    if (!path) return null;
    if (path.startsWith('http')) return path;
    // If it already has /uploads/profiles/, just prepend API_BASE_URL
    if (path.startsWith('/uploads/profiles/')) return `${API_BASE_URL}${path}`;
    // If it starts with /uploads/ but not /profiles/, handle it
    if (path.startsWith('/uploads/')) return `${API_BASE_URL}${path}`;
    // Otherwise assume it's just a filename in the profiles directory
    return `${API_BASE_URL}/uploads/profiles/${path}`;
};

export const endpoints = {
    auth: {
        login: `${API_BASE_URL}/api/auth/login`,
        adminLogin: `${API_BASE_URL}/api/auth/admin-login`,
        register: `${API_BASE_URL}/api/auth/register`,
        forgotPassword: `${API_BASE_URL}/api/auth/forgot-password`,
        verifyOtp: `${API_BASE_URL}/api/auth/verify-otp`,
        resetPassword: `${API_BASE_URL}/api/auth/reset-password`,
        updateProfile: `${API_BASE_URL}/api/auth/update-profile`,
        uploadPfp: `${API_BASE_URL}/api/auth/upload-pfp`,
        googleOAuth: `${API_BASE_URL}/api/auth/google`,
        facebookOAuth: `${API_BASE_URL}/api/auth/facebook`,
        checkEmail: (email) => `${API_BASE_URL}/api/auth/check-email/${email}`,
        deactivate: `${API_BASE_URL}/api/auth/deactivate`,
        delete: `${API_BASE_URL}/api/auth/delete`,
    },
    gigs: {
        list: `${API_BASE_URL}/api/gigs`,
        create: `${API_BASE_URL}/api/gigs/create`,
        freelancer: (id) => `${API_BASE_URL}/api/gigs/freelancer/${id}`,
        get: (id) => `${API_BASE_URL}/api/gigs/details/${id}`,
        update: (id) => `${API_BASE_URL}/api/gigs/${id}`,
        remove: (id) => `${API_BASE_URL}/api/gigs/${id}`,
    },
    jobs: {
        list: `${API_BASE_URL}/api/jobs`,
        create: `${API_BASE_URL}/api/jobs/create`,
        apply: `${API_BASE_URL}/api/jobs/apply`,
        proposals: (jobId) => `${API_BASE_URL}/api/jobs/proposals/${jobId}`,
        proposalStatus: (appId) => `${API_BASE_URL}/api/jobs/proposals/${appId}/status`,
        recommendations: (jobId) => `${API_BASE_URL}/api/jobs/recommendations/${jobId}`,
        personalized: (freelancerId) => `${API_BASE_URL}/api/jobs/personalized/${freelancerId}`,
    },
    freelancers: {
        list: `${API_BASE_URL}/api/freelancers/all`,
        get: (id) => `${API_BASE_URL}/api/freelancers/${id}`,
        create: `${API_BASE_URL}/api/freelancers/create`,
        performance: (id) => `${API_BASE_URL}/api/freelancers/performance/${id}`,
        uploadCertificate: `${API_BASE_URL}/api/freelancers/upload-certificate`,
        certificates: (id) => `${API_BASE_URL}/api/freelancers/certificates/${id}`,
    },
    stats: {
        freelancer: (userId) => `${API_BASE_URL}/api/stats/freelancer/${userId}`,
        client: (userId) => `${API_BASE_URL}/api/stats/client/${userId}`,
        trends: `${API_BASE_URL}/api/stats/trends`,
    },
    admin: {
        stats: `${API_BASE_URL}/api/stats/admin`,
        chartData: `${API_BASE_URL}/api/stats/admin/chart`,
        fraudAlerts: `${API_BASE_URL}/api/stats/admin/fraud`,
        fraudDetails: `${API_BASE_URL}/api/stats/admin/fraud-details`,
        payments: `${API_BASE_URL}/api/stats/admin/payments`,
        forecastInsights: `${API_BASE_URL}/api/stats/admin/forecast-insights`,
        users: `${API_BASE_URL}/api/auth/admin/users`,
        aiLogs: `${API_BASE_URL}/api/stats/admin/ai-logs`,
        userDetails: (id) => `${API_BASE_URL}/api/auth/admin/users/${id}`,
        updateUser: (id) => `${API_BASE_URL}/api/auth/admin/users/${id}`,
        updateStatus: (id) => `${API_BASE_URL}/api/auth/admin/users/${id}/status`,
    },
    notifications: {
        get: (userId) => `${API_BASE_URL}/api/notifications/${userId}`,
        markRead: (id) => `${API_BASE_URL}/api/notifications/${id}/read`,
        markAllRead: (userId) => `${API_BASE_URL}/api/notifications/user/${userId}/readAll`,
    },
    messages: {
        conversations: (userId) => `${API_BASE_URL}/api/messages/conversations/${userId}`,
        history: (userId, otherId) => `${API_BASE_URL}/api/messages/${userId}/${otherId}`,
        send: `${API_BASE_URL}/api/messages`,
        upload: `${API_BASE_URL}/api/messages/upload`,
        clear: (userId, otherId) => `${API_BASE_URL}/api/messages/clear/${userId}/${otherId}`,
    },
    reports: {
        submit: `${API_BASE_URL}/api/reports`,
        list: `${API_BASE_URL}/api/reports`,
        updateStatus: (id) => `${API_BASE_URL}/api/reports/${id}/status`,
    },
    payments: {
        process: `${API_BASE_URL}/api/payments/process`
    },
    hiring: {
        sendRequest: `${API_BASE_URL}/api/hiring/request`,
        getRequests: (userId, role) => `${API_BASE_URL}/api/hiring/requests?user_id=${userId}&role=${role}`,
        respond: `${API_BASE_URL}/api/hiring/respond`,
        notifications: (userId) => `${API_BASE_URL}/api/notifications/${userId}`,
        readAll: (userId) => `${API_BASE_URL}/api/notifications/user/${userId}/readAll`
    }
};
