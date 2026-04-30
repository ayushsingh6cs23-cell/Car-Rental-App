import api from './api';

export const fetchCars = (params = {}) => api.get('/cars', { params });
export const fetchCarById = (id) => api.get(`/cars/${id}`);
export const createCar = (payload) => api.post('/cars', payload);
export const updateCar = (id, payload) => api.put(`/cars/${id}`, payload);
export const deleteCar = (id) => api.delete(`/cars/${id}`);
