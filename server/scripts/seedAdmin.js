require('dotenv').config({ path: `${__dirname}/../.env` });
const connectDB = require('../config/db');
const User = require('../models/User');

const seedAdmin = async () => {
  try {
    await connectDB();

    const existing = await User.findOne({ email: 'admin@driveflow.com' });
    if (existing) {
      console.log('Admin user already exists: admin@driveflow.com');
      process.exit(0);
    }

    await User.create({
      name: 'DriveFlow Admin',
      email: 'admin@driveflow.com',
      password: 'Admin@12345',
      role: 'admin',
    });

    console.log('Admin seeded successfully');
    console.log('Email: admin@driveflow.com');
    console.log('Password: Admin@12345');
    process.exit(0);
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
};

seedAdmin();
