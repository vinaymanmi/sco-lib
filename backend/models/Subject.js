const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Subject name is required'],
      trim: true,
      maxlength: [80, 'Subject name cannot exceed 80 characters'],
    },
    class: {
      type: Number,
      required: [true, 'Class number (5-10) is required'],
      min: [5, 'Class must be between 5 and 10'],
      max: [10, 'Class must be between 5 and 10'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [400, 'Description cannot exceed 400 characters'],
    },
    color: {
      type: String,
      trim: true,
      default: 'blue',
    },
  },
  {
    timestamps: true,
  }
);

subjectSchema.index({ class: 1, name: 1 }, { unique: true });

module.exports = mongoose.model('Subject', subjectSchema);
