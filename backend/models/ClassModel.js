const mongoose = require('mongoose');

const classSchema = new mongoose.Schema(
  {
    classNumber: {
      type: Number,
      required: [true, 'Class number is required'],
      unique: true,
      min: [5, 'Class number must be between 5 and 10'],
      max: [10, 'Class number must be between 5 and 10'],
    },
    name: {
      type: String,
      required: [true, 'Class name is required'],
      trim: true,
      maxlength: [40, 'Class name cannot exceed 40 characters'],
    },
    tagline: {
      type: String,
      trim: true,
      default: 'Core curriculum notes, model papers & practice resources',
      maxlength: [140, 'Tagline cannot exceed 140 characters'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [600, 'Description cannot exceed 600 characters'],
    },
    accentColor: {
      type: String,
      trim: true,
      default: 'from-blue-500 to-indigo-600',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('ClassModel', classSchema);
