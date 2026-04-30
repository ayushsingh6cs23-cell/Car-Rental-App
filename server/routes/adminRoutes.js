const express = require('express');
const {
  getDashboardStats,
  getUsers,
  updateUserRole,
  deleteUser,
  getAdminBookings,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/stats', getDashboardStats);
router.get('/users', getUsers);
router.patch('/users/:id/role', updateUserRole);
router.delete('/users/:id', deleteUser);
router.get('/bookings', getAdminBookings);

module.exports = router;
