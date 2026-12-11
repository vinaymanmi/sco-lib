require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Admin = require('../models/Admin');

const seedAdmin = async () => {
  try {
    await connectDB();

    const username = (process.env.ADMIN_USERNAME || 'admin').trim();
    const email = (process.env.ADMIN_EMAIL || 'admin@scolibrary.edu.in').trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;

    if (!password || password.length < 6) {
      throw new Error('ADMIN_PASSWORD must be set in backend/.env and be at least 6 characters long.');
    }

    const existing = await Admin.findOne({ $or: [{ email }, { username }] }).select('+password');
    if (existing) {
      existing.username = username;
      existing.email = email;
      existing.password = password;
      await existing.save();
      console.log(`Updated existing admin account: ${existing.email} (${existing.username})`);
    } else {
      const admin = await Admin.create({ username, email, password });
      console.log(`Created new admin account: ${admin.email} (${admin.username})`);
    }

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Admin seed failed:', error.message);
    process.exit(1);
  }
};

seedAdmin();
