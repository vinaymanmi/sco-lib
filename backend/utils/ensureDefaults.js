const ClassModel = require('../models/ClassModel');
const Category = require('../models/Category');
const Admin = require('../models/Admin');

const DEFAULT_CLASSES = [
  {
    classNumber: 5,
    name: 'Class 5',
    tagline: 'Primary foundation, core math, science & language mastery',
    description: 'Chapter-wise notes, model papers, and important questions for Class 5.',
    accentColor: 'from-sky-500 to-blue-600',
  },
  {
    classNumber: 6,
    name: 'Class 6',
    tagline: 'Primary middle-school concepts & structured notes',
    description: 'Detailed chapter notes, diagrams, and previous question papers for Class 6.',
    accentColor: 'from-blue-500 to-indigo-600',
  },
  {
    classNumber: 7,
    name: 'Class 7',
    tagline: 'Analytical thinking & strong primary completion',
    description: 'Concept-rich notes, solved examples, model papers, and key questions for Class 7.',
    accentColor: 'from-indigo-500 to-violet-600',
  },
  {
    classNumber: 8,
    name: 'Class 8',
    tagline: 'High-school foundation & exam confidence',
    description: 'Comprehensive study notes, science & math guides, and previous papers for Class 8.',
    accentColor: 'from-violet-500 to-purple-600',
  },
  {
    classNumber: 9,
    name: 'Class 9',
    tagline: 'Pre-board preparation & deep conceptual clarity',
    description: 'Exam-focused chapter notes, question banks, and model papers for Class 9.',
    accentColor: 'from-purple-500 to-fuchsia-600',
  },
  {
    classNumber: 10,
    name: 'Class 10',
    tagline: 'SSLC / Board exam excellence & top resources',
    description: 'Board-ready revision notes, previous years question papers, model papers, and important questions for Class 10.',
    accentColor: 'from-indigo-600 to-cyan-600',
  },
];

const DEFAULT_CATEGORIES = [
  {
    name: 'Notes',
    slug: 'notes',
    description: 'Chapter-wise study notes and summaries',
    color: 'blue',
  },
  {
    name: 'Question Paper',
    slug: 'question-paper',
    description: 'Previous year and term question papers',
    color: 'emerald',
  },
  {
    name: 'Model Paper',
    slug: 'model-paper',
    description: 'Sample and model practice question papers',
    color: 'violet',
  },
  {
    name: 'Important Questions',
    slug: 'important-questions',
    description: 'Curated chapter-wise important exam questions',
    color: 'amber',
  },
];

const ensureDefaults = async () => {
  // Remove any legacy classes below Class 5
  await ClassModel.deleteMany({ classNumber: { $lt: 5 } });

  // Ensure Classes 5–10 exist
  const existingClasses = await ClassModel.find({}, { classNumber: 1 }).lean();
  const existingNums = new Set(existingClasses.map((c) => c.classNumber));
  const missingClasses = DEFAULT_CLASSES.filter((c) => !existingNums.has(c.classNumber));

  if (missingClasses.length > 0) {
    await ClassModel.insertMany(missingClasses);
    console.log('Initialized default Classes 5–10.');
  }

  const catCount = await Category.countDocuments();
  if (catCount === 0) {
    await Category.insertMany(DEFAULT_CATEGORIES);
    console.log('Initialized default Material Categories.');
  }

  const adminCount = await Admin.countDocuments();
  const envEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const envUsername = process.env.ADMIN_USERNAME?.trim() || 'admin';
  const envPassword = process.env.ADMIN_PASSWORD;

  if (adminCount === 0 && envEmail && envPassword && envPassword.length >= 6) {
    await Admin.create({
      username: envUsername,
      email: envEmail,
      password: envPassword,
    });
    console.log(`Initialized initial administrator account (${envEmail}).`);
  }
};

module.exports = { ensureDefaults, DEFAULT_CLASSES, DEFAULT_CATEGORIES };
