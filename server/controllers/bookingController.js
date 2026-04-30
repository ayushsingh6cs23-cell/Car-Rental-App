const Booking = require('../models/Booking');
const Car = require('../models/Car');

const msPerDay = 1000 * 60 * 60 * 24;

const createBooking = async (req, res, next) => {
  try {
    const { carId, startDate, endDate } = req.body;

    if (!carId || !startDate || !endDate) {
      return res.status(400).json({ success: false, message: 'carId, startDate and endDate are required' });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || start > end) {
      return res.status(400).json({ success: false, message: 'Invalid booking date range' });
    }

    const car = await Car.findById(carId);
    if (!car) {
      return res.status(404).json({ success: false, message: 'Car not found' });
    }

    if (!car.isAvailable) {
      return res.status(400).json({ success: false, message: 'Car is currently unavailable' });
    }

    const conflict = await Booking.findOne({
      car: carId,
      status: 'booked',
      startDate: { $lte: end },
      endDate: { $gte: start },
    });

    if (conflict) {
      return res.status(409).json({ success: false, message: 'Car already booked in selected dates' });
    }

    const rentalDays = Math.ceil((end - start) / msPerDay) + 1;
    const totalPrice = rentalDays * car.pricePerDay;

    const booking = await Booking.create({
      user: req.user._id,
      car: carId,
      startDate: start,
      endDate: end,
      totalPrice,
    });

    const populated = await booking.populate(['car', 'user']);

    return res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      booking: populated,
    });
  } catch (error) {
    next(error);
  }
};

const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('car')
      .sort({ createdAt: -1 });

    return res.status(200).json({ success: true, count: bookings.length, bookings });
  } catch (error) {
    next(error);
  }
};

const cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (booking.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not allowed to cancel this booking' });
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({ success: false, message: 'Booking already cancelled' });
    }

    booking.status = 'cancelled';
    await booking.save();

    return res.status(200).json({ success: true, message: 'Booking cancelled', booking });
  } catch (error) {
    next(error);
  }
};

const getAllBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find()
      .populate('car')
      .populate('user', 'name email role')
      .sort({ createdAt: -1 });

    return res.status(200).json({ success: true, count: bookings.length, bookings });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createBooking,
  getMyBookings,
  cancelBooking,
  getAllBookings,
};
