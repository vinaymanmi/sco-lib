const Material = require('../models/Material');
const ClassModel = require('../models/ClassModel');
const Subject = require('../models/Subject');
const Category = require('../models/Category');
const { parseGoogleDriveUrl } = require('../utils/googleDrive');

// GET /api/admin/dashboard (Admin)
const getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalMaterials,
      publishedMaterials,
      totalClasses,
      totalSubjects,
      totalCategories,
      engagementAgg,
      categoryBreakdown,
      classBreakdown,
      recentMaterials,
    ] = await Promise.all([
      Material.countDocuments(),
      Material.countDocuments({ isPublished: true }),
      ClassModel.countDocuments(),
      Subject.countDocuments(),
      Category.countDocuments(),
      Material.aggregate([
        {
          $group: {
            _id: null,
            totalViews: { $sum: '$views' },
            totalDownloads: { $sum: '$downloads' },
          },
        },
      ]),
      Material.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      Material.aggregate([
        { $group: { _id: '$class', count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
      Material.find()
        .populate('subject', 'name class')
        .sort({ createdAt: -1 })
        .limit(8)
        .lean(),
    ]);

    const engagement = engagementAgg[0] || { totalViews: 0, totalDownloads: 0 };

    return res.status(200).json({
      success: true,
      stats: {
        totalMaterials,
        publishedMaterials,
        totalClasses,
        totalSubjects,
        totalCategories,
        totalViews: engagement.totalViews,
        totalDownloads: engagement.totalDownloads,
      },
      categoryBreakdown,
      classBreakdown,
      recentMaterials: recentMaterials.map((m) => ({
        ...m,
        driveLinks: parseGoogleDriveUrl(m.googleDriveUrl),
      })),
    });
  } catch (error) {
    return next(error);
  }
};

// POST /api/admin/upload-thumbnail (Admin)
const uploadThumbnail = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: 'Please select an image file (JPG, PNG, or WebP).',
    });
  }

  const relativePath = `/uploads/${req.file.filename}`;
  return res.status(201).json({
    success: true,
    message: 'Thumbnail uploaded successfully.',
    thumbnailUrl: relativePath,
  });
};

module.exports = {
  getDashboardStats,
  uploadThumbnail,
};
