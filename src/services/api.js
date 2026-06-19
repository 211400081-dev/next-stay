import axios from 'axios';

// Base API URL - change this to your backend URL
const API_URL = 'http://localhost:5000/api';

// Create axios instance with default config
const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Add request interceptor to include user ID in headers (simple auth)
api.interceptors.request.use(
    (config) => {
        const user = localStorage.getItem('user');
        if (user) {
            const userData = JSON.parse(user);
            config.headers['x-user-id'] = userData._id;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// ==================== AUTH API ====================
export const authAPI = {
    register: async (userData) => {
        const response = await api.post('/auth/register', userData);
        return response.data;
    },

    login: async (credentials) => {
        const response = await api.post('/auth/login', credentials);
        return response.data;
    },

    getCurrentUser: async () => {
        const response = await api.get('/auth/me');
        return response.data;
    },

    forgotPassword: async (email) => {
        const response = await api.post('/auth/forgot-password', { email });
        return response.data;
    },

    resetPassword: async (token, newPassword) => {
        const response = await api.post('/auth/reset-password', { token, newPassword });
        return response.data;
    },

    updateProfile: async (profileData) => {
        const response = await api.put('/auth/profile', profileData);
        return response.data;
    }
};

// ==================== ROOMS API ====================
export const roomsAPI = {
    getAllRooms: async () => {
        const response = await api.get('/rooms');
        return response.data;
    },

    getRoomById: async (id) => {
        const response = await api.get(`/rooms/${id}`);
        return response.data;
    },

    createRoom: async (roomData) => {
        const response = await api.post('/rooms', roomData);
        return response.data;
    },

    updateRoom: async (id, roomData) => {
        const response = await api.put(`/rooms/${id}`, roomData);
        return response.data;
    },

    deleteRoom: async (id) => {
        const response = await api.delete(`/rooms/${id}`);
        return response.data;
    },

    seedRooms: async () => {
        const response = await api.get('/seed-rooms');
        return response.data;
    }
};

// ==================== BOOKINGS API ====================
export const bookingsAPI = {
    createBooking: async (bookingData) => {
        const response = await api.post('/bookings', bookingData);
        return response.data;
    },

    getUserBookings: async (userId) => {
        const response = await api.get(`/bookings/user/${userId}`);
        return response.data;
    },

    getAllBookings: async () => {
        const response = await api.get('/bookings');
        return response.data;
    },

    updateBookingStatus: async (id, status, paymentDetails = {}) => {
        const response = await api.put(`/bookings/${id}/status`, {
            status,
            ...paymentDetails
        });
        return response.data;
    },

    updateGuestDetails: async (id, guestDetails) => {
        const response = await api.put(`/bookings/${id}/guest-details`, guestDetails);
        return response.data;
    },

    checkRoomAvailability: async (roomId, checkIn, checkOut) => {
        const response = await api.get('/rooms/check-availability', {
            params: { roomId, checkIn, checkOut }
        });
        return response.data;
    }
};

// ==================== USERS API ====================
export const usersAPI = {
    getAllUsers: async () => {
        const response = await api.get('/users');
        return response.data;
    },

    createUser: async (userData) => {
        const response = await api.post('/users', userData);
        return response.data;
    },

    updateUser: async (id, userData) => {
        const response = await api.put(`/users/${id}`, userData);
        return response.data;
    },

    deleteUser: async (id) => {
        const response = await api.delete(`/users/${id}`);
        return response.data;
    }
};

// ==================== HOUSEKEEPING API ====================
export const housekeepingAPI = {
    // Get all cleaning tasks (dirty and in-progress rooms)
    getTasks: async () => {
        const response = await api.get('/housekeeping/tasks');
        return response.data;
    },

    // Start cleaning a room
    startCleaning: async (roomId) => {
        const response = await api.put(`/housekeeping/rooms/${roomId}/start-cleaning`);
        return response.data;
    },

    // Complete cleaning a room
    completeCleaning: async (roomId, userId) => {
        const response = await api.put(`/housekeeping/rooms/${roomId}/complete-cleaning`, { userId });
        return response.data;
    },

    // Report maintenance issue
    reportIssue: async (roomId, issueType, description, userId) => {
        const response = await api.put(`/housekeeping/rooms/${roomId}/report-issue`, {
            issueType,
            description,
            userId
        });
        return response.data;
    },

    // Get personal work records
    getMyRecords: async () => {
        const response = await api.get('/housekeeping/my-records');
        return response.data;
    }
};

// ==================== CHECKOUT API ====================
export const checkoutAPI = {
    // Manual checkout by receptionist
    checkoutBooking: async (bookingId) => {
        const response = await api.post(`/bookings/${bookingId}/checkout`);
        return response.data;
    },

    // Auto checkout expired bookings
    autoCheckout: async () => {
        const response = await api.post('/bookings/auto-checkout');
        return response.data;
    }
};

// ==================== DASHBOARD API ====================
export const dashboardAPI = {
    // Get room status statistics
    getStats: async () => {
        const response = await api.get('/dashboard/stats');
        return response.data;
    },

    // Get maintenance rooms (Admin)
    getMaintenanceRooms: async () => {
        const response = await api.get('/admin/maintenance-rooms');
        return response.data;
    },

    // Resolve maintenance issue (Admin)
    resolveMaintenance: async (roomId) => {
        const response = await api.put(`/admin/rooms/${roomId}/resolve-maintenance`);
        return response.data;
    },

    // Get audit logs (Admin)
    getAuditLogs: async () => {
        const response = await api.get('/admin/audit-logs');
        return response.data;
    }
};

export const notificationsAPI = {
    getNotifications: async (filters = {}) => {
        const { role, unreadOnly, userId } = filters;
        let query = [];
        if (role) query.push(`role=${role}`);
        if (unreadOnly) query.push(`unreadOnly=true`);
        if (userId) query.push(`userId=${userId}`);

        const response = await api.get(`/notifications?${query.join('&')}`);
        return response.data;
    },
    markAsRead: async (id) => {
        const response = await api.put(`/notifications/${id}/read`);
        return response.data;
    },
    deleteNotification: async (id) => {
        const response = await api.delete(`/notifications/${id}`);
        return response.data;
    }
};

// ==================== SETTINGS API ====================
export const settingsAPI = {
    getSettings: async () => {
        const response = await api.get('/settings');
        return response.data;
    },
    updateSettings: async (settingsData) => {
        const response = await api.put('/settings', settingsData);
        return response.data;
    }
};

// ==================== REVIEWS API ====================
export const reviewsAPI = {
    submitReview: async (reviewData) => {
        const response = await api.post('/reviews', reviewData);
        return response.data;
    },
    getRoomReviews: async (roomId) => {
        const response = await api.get(`/reviews/room/${roomId}`);
        return response.data;
    },
    getHotelReviews: async () => {
        const response = await api.get('/reviews/hotel');
        return response.data;
    },
    getAllReviews: async () => {
        const response = await api.get('/admin/reviews');
        return response.data;
    }
};


export default api;
