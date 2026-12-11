/**
 * Sample data seeder for Classes 5–10 in SCO Lib.
 * Run with: npm run seed:data
 */
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const { ensureDefaults } = require('./ensureDefaults');
const Subject = require('../models/Subject');
const Material = require('../models/Material');

const SUBJECT_TEMPLATES = {
  upperPrimary: [
    { name: 'Mathematics', description: 'Arithmetic, algebra, fractions, geometry, and mensuration', color: 'indigo' },
    { name: 'Science', description: 'Physics, chemistry, biology, and environmental concepts', color: 'emerald' },
    { name: 'Social Science', description: 'History, geography, and civics', color: 'amber' },
    { name: 'English', description: 'Prose, poetry, grammar, and comprehension', color: 'blue' },
    { name: 'Kannada', description: 'Kannada sahitya, vyakarana, and comprehension', color: 'orange' },
    { name: 'Hindi', description: 'Hindi literature, grammar, and essay writing', color: 'rose' },
  ],
  highSchool: [
    { name: 'Mathematics', description: 'Trigonometry, quadratic equations, coordinate geometry, and statistics', color: 'indigo' },
    { name: 'Science', description: 'Physical science, chemical reactions, and life processes', color: 'emerald' },
    { name: 'Social Science', description: 'Indian history, world geography, economics, and political science', color: 'amber' },
    { name: 'English', description: 'Literature, advanced grammar, and board writing skills', color: 'blue' },
    { name: 'Kannada', description: 'Kannada prose, poetry, and board exam grammar', color: 'orange' },
    { name: 'Hindi', description: 'Hindi prose, poetry, and board exam preparation', color: 'rose' },
  ],
};

const SAMPLE_DRIVE_LINKS = [
  'https://drive.google.com/file/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs/view',
  'https://drive.google.com/file/d/1mG9sK8vN2xP4qR7tW5yZ3bC6dE8fA1hJ/view',
  'https://drive.google.com/file/d/1K7pL2mN9qR4sT6vW8xY0zB3cD5eF7gH9/view',
  'https://drive.google.com/file/d/1Q2wE3rT4yU5iO6pA7sD8fG9hJ0kL1zX2/view',
];

const seedData = async () => {
  try {
    await connectDB();
    await ensureDefaults();

    // Remove legacy subjects & materials below Class 5 if present
    await Promise.all([
      Subject.deleteMany({ class: { $lt: 5 } }),
      Material.deleteMany({ class: { $lt: 5 } }),
    ]);

    for (let classNum = 5; classNum <= 10; classNum += 1) {
      const templates = classNum <= 7 ? SUBJECT_TEMPLATES.upperPrimary : SUBJECT_TEMPLATES.highSchool;

      for (const tpl of templates) {
        await Subject.findOneAndUpdate(
          { class: classNum, name: tpl.name },
          {
            $setOnInsert: {
              name: tpl.name,
              class: classNum,
              description: `${tpl.description} for Class ${classNum}.`,
              color: tpl.color,
            },
          },
          { upsert: true, new: true }
        );
      }
    }

    const existingMaterials = await Material.countDocuments();
    if (existingMaterials === 0) {
      const subjects = await Subject.find({}).lean();
      const findSub = (cls, namePart) =>
        subjects.find((s) => s.class === cls && s.name.toLowerCase().includes(namePart.toLowerCase()));

      const sampleSpecs = [
        {
          cls: 10,
          sub: 'Mathematics',
          title: 'Class 10 Quadratic Equations & Arithmetic Progressions Complete Notes',
          chapter: 'Chapter 4 & 5',
          category: 'Notes',
          description: 'Step-by-step solved formulas, derivations, and board exam tips for Quadratic Equations and AP.',
          views: 142,
          downloads: 95,
        },
        {
          cls: 10,
          sub: 'Science',
          title: 'SSLC Class 10 Science Previous Year Question Paper (2025)',
          chapter: 'Full Syllabus',
          category: 'Question Paper',
          description: 'Official previous year Science board question paper for Class 10 practice and self-assessment.',
          views: 198,
          downloads: 154,
        },
        {
          cls: 10,
          sub: 'Social Science',
          title: 'Class 10 Social Science Model Question Paper Set 1',
          chapter: 'Model Set 1',
          category: 'Model Paper',
          description: 'Blueprint-aligned model question paper covering History, Geography, Civics, and Economics.',
          views: 112,
          downloads: 79,
        },
        {
          cls: 10,
          sub: 'English',
          title: 'Class 10 English Grammar & Essay Writing Important Questions',
          chapter: 'Grammar & Composition',
          category: 'Important Questions',
          description: 'Frequently asked grammar exercises, letter formats, and comprehension passages.',
          views: 88,
          downloads: 61,
        },
        {
          cls: 9,
          sub: 'Science',
          title: 'Class 9 Motion, Force and Laws of Motion Notes',
          chapter: 'Chapter 8 & 9',
          category: 'Notes',
          description: 'Clear conceptual summary, Newton laws illustrations, and numerical problem solutions.',
          views: 76,
          downloads: 48,
        },
        {
          cls: 8,
          sub: 'Mathematics',
          title: 'Class 8 Algebraic Expressions & Factorization Study Notes',
          chapter: 'Chapter 9',
          category: 'Notes',
          description: 'Identities, solved worksheets, and practice questions for Class 8 mathematics.',
          views: 64,
          downloads: 42,
        },
        {
          cls: 7,
          sub: 'Science',
          title: 'Class 7 Nutrition in Plants and Animals Revision Notes',
          chapter: 'Chapter 1 & 2',
          category: 'Notes',
          description: 'Easy-to-remember points, labeled diagrams, and short-answer revisions.',
          views: 53,
          downloads: 35,
        },
        {
          cls: 6,
          sub: 'Mathematics',
          title: 'Class 6 Fractions and Decimals Annual Question Paper',
          chapter: 'Unit Assessment',
          category: 'Question Paper',
          description: 'Practice question paper focusing on fractions, decimals, and basic geometry.',
          views: 47,
          downloads: 29,
        },
        {
          cls: 5,
          sub: 'Science',
          title: 'Class 5 Natural Resources & Ecosystems Study Notes',
          chapter: 'Chapter 3',
          category: 'Notes',
          description: 'Illustrated study notes on ecosystems, water conservation, and habitats.',
          views: 41,
          downloads: 24,
        },
      ];

      const docs = [];
      sampleSpecs.forEach((spec, idx) => {
        const subjectDoc = findSub(spec.cls, spec.sub);
        if (subjectDoc) {
          const url = SAMPLE_DRIVE_LINKS[idx % SAMPLE_DRIVE_LINKS.length];
          const match = url.match(/\/d\/([a-zA-Z0-9_-]+)/);
          docs.push({
            title: spec.title,
            class: spec.cls,
            subject: subjectDoc._id,
            subjectName: subjectDoc.name,
            chapter: spec.chapter,
            category: spec.category,
            description: spec.description,
            googleDriveUrl: url,
            googleDriveFileId: match ? match[1] : '',
            views: spec.views,
            downloads: spec.downloads,
            isPublished: true,
          });
        }
      });

      if (docs.length > 0) {
        await Material.insertMany(docs);
        console.log(`Inserted ${docs.length} sample study materials.`);
      }
    } else {
      console.log(`Materials already present (${existingMaterials}); skipping sample material insertion.`);
    }

    await mongoose.connection.close();
    console.log('Sample data seeding complete.');
    process.exit(0);
  } catch (error) {
    console.error('Data seed failed:', error.message);
    process.exit(1);
  }
};

seedData();
