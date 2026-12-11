const mongoose = require('mongoose');

const materialSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Material title is required'],
      trim: true,
      minlength: [2, 'Title must be at least 2 characters'],
      maxlength: [160, 'Title cannot exceed 160 characters'],
    },
    class: {
      type: Number,
      required: [true, 'Class (5-10) is required'],
      min: [5, 'Class must be between 5 and 10'],
      max: [10, 'Class must be between 5 and 10'],
      index: true,
    },
    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      required: [true, 'Subject is required'],
      index: true,
    },
    subjectName: {
      type: String,
      trim: true,
      default: '',
    },
    chapter: {
      type: String,
      trim: true,
      default: '',
      maxlength: [120, 'Chapter name cannot exceed 120 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
      index: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    googleDriveUrl: {
      type: String,
      required: [true, 'Google Drive URL is required'],
      trim: true,
    },
    googleDriveFileId: {
      type: String,
      trim: true,
      default: '',
    },
    thumbnail: {
      type: String,
      trim: true,
      default: '',
    },
    views: {
      type: Number,
      default: 0,
      min: 0,
    },
    downloads: {
      type: Number,
      default: 0,
      min: 0,
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

materialSchema.index({ class: 1, subject: 1, category: 1 });
materialSchema.index({ createdAt: -1 });
materialSchema.index({ views: -1, downloads: -1 });
materialSchema.index({
  title: 'text',
  chapter: 'text',
  description: 'text',
  subjectName: 'text',
  category: 'text',
});

module.exports = mongoose.model('Material', materialSchema);
