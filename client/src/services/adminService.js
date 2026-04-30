import api from './api';

export const fetchAdminStats = () => api.get('/admin/stats');
export const fetchAdminBookings = () => api.get('/admin/bookings');
export const fetchUsers = () => api.get('/admin/users');
export const updateUserRole = (id, role) => api.patch(`/admin/users/${id}/role`, { role });
export const deleteUser = (id) => api.delete(`/admin/users/${id}`);
