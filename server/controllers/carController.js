const Car = require('../models/Car');

const getCars = async (req, res, next) => {
  try {
    const { minPrice, maxPrice, type, available, search } = req.query;
    const query = {};

    if (minPrice || maxPrice) {
      query.pricePerDay = {};
      if (minPrice) query.pricePerDay.$gte = Number(minPrice);
      if (maxPrice) query.pricePerDay.$lte = Number(maxPrice);
    }

    if (type) query.type = new RegExp(type, 'i');
    if (available !== undefined) query.isAvailable = available === 'true';

    if (search) {
      query.$or = [
        { title: new RegExp(search, 'i') },
        { brand: new RegExp(search, 'i') },
        { fuelType: new RegExp(search, 'i') },
        { transmission: new RegExp(search, 'i') },
      ];
    }

    const cars = await Car.find(query).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, count: cars.length, cars });
  } catch (error) {
    next(error);
  }
};

const getCarById = async (req, res, next) => {
  try {
    const car = await Car.findById(req.params.id);
    if (!car) {
      return res.status(404).json({ success: false, message: 'Car not found' });
    }
    return res.status(200).json({ success: true, car });
  } catch (error) {
    next(error);
  }
};

const createCar = async (req, res, next) => {
  try {
    const car = await Car.create(req.body);
    return res.status(201).json({ success: true, message: 'Car created', car });
  } catch (error) {
    next(error);
  }
};

const updateCar = async (req, res, next) => {
  try {
    const car = await Car.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!car) {
      return res.status(404).json({ success: false, message: 'Car not found' });
    }

    return res.status(200).json({ success: true, message: 'Car updated', car });
  } catch (error) {
    next(error);
  }
};

const deleteCar = async (req, res, next) => {
  try {
    const car = await Car.findByIdAndDelete(req.params.id);
    if (!car) {
      return res.status(404).json({ success: false, message: 'Car not found' });
    }
    return res.status(200).json({ success: true, message: 'Car deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCars,
  getCarById,
  createCar,
  updateCar,
  deleteCar,
};
