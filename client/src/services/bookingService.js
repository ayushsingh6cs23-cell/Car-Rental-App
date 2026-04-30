import api from './api';

export const createBooking = (payload) => api.post('/bookings', payload);
export const fetchMyBookings = () => api.get('/bookings/my');
export const cancelBooking = (id) => api.patch(`/bookings/${id}/cancel`);
