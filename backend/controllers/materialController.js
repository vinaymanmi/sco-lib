const mongoose = require('mongoose');
const Material = require('../models/Material');
const Subject = require('../models/Subject');
const ClassModel = require('../models/ClassModel');
const Category = require('../models/Category');
const { parseGoogleDriveUrl } = require('../utils/googleDrive');

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const attachDriveLinks = (material) => ({
  ...material,
  driveLinks: parseGoogleDriveUrl(material.googleDriveUrl),
});

// GET /api/materials
const getMaterials = async (req, res, next) => {
  try {
    const {
      class: classParam,
      subject: subjectParam,
      category: categoryParam,
      search,
      sort = 'recent',
      page = 1,
      limit = 24,
      includeUnpublished,
    } = req.query;

    const filter = { class: { $gte: 5, $lte: 10 } };
    if (includeUnpublished !== 'true') {
      filter.isPublished = true;
    }

    if (classParam && classParam !== 'all') {
      const clsNum = Number(classParam);
      if (Number.isInteger(clsNum) && clsNum >= 5 && clsNum <= 10) {
        filter.class = clsNum;
      }
    }

    if (subjectParam && subjectParam !== 'all') {
      if (mongoose.Types.ObjectId.isValid(subjectParam)) {
        filter.subject = new mongoose.Types.ObjectId(subjectParam);
      } else {
        filter.subjectName = { $regex: `^${escapeRegex(subjectParam.trim())}$`, $options: 'i' };
      }
    }

    if (categoryParam && categoryParam !== 'all') {
      filter.category = { $regex: `^${escapeRegex(categoryParam.trim())}$`, $options: 'i' };
    }

    if (search && search.trim()) {
      const safe = escapeRegex(search.trim());
      const regex = { $regex: safe, $options: 'i' };
      const orClauses = [
        { title: regex },
        { chapter: regex },
        { description: regex },
        { subjectName: regex },
        { category: regex },
      ];
      // Allow searching by "Class 10" or "10"
      const classMatch = search.trim().match(/^(?:class\s*)?(\d{1,2})$/i);
      if (classMatch) {
        const num = Number(classMatch[1]);
        if (num >= 5 && num <= 10) {
          orClauses.push({ class: num });
        }
      }
      filter.$or = orClauses;
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 24));
    const skip = (pageNum - 1) * limitNum;

    const sortStage =
      sort === 'popular'
        ? { views: -1, downloads: -1, createdAt: -1 }
        : { createdAt: -1 };

    const [items, total] = await Promise.all([
      Material.find(filter)
        .populate('subject', 'name class color')
        .sort(sortStage)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Material.countDocuments(filter),
    ]);

    if (includeUnpublished !== 'true') {
      res.set('Cache-Control', 'public, max-age=20, stale-while-revalidate=60');
    }
    return res.status(200).json({
      success: true,
      materials: items.map(attachDriveLinks),
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum) || 1,
      },
    });
  } catch (error) {
    return next(error);
  }
};

// GET /api/materials/highlights
const getHomeHighlights = async (req, res, next) => {
  try {
    const [
      classes,
      subjectCounts,
      matCountsByClass,
      popularMaterials,
      recentNotes,
      questionPapers,
      subjectsList,
      matCountsBySubjectName,
      totalMaterials,
      totalSubjects,
      categories,
    ] = await Promise.all([
      ClassModel.find({ isActive: true, classNumber: { $gte: 5, $lte: 10 } })
        .sort({ classNumber: 1 })
        .lean(),
      Subject.aggregate([
        { $match: { class: { $gte: 5, $lte: 10 } } },
        { $group: { _id: '$class', count: { $sum: 1 } } },
      ]),
      Material.aggregate([
        { $match: { isPublished: true, class: { $gte: 5, $lte: 10 } } },
        { $group: { _id: '$class', count: { $sum: 1 } } },
      ]),
      Material.find({ isPublished: true, class: { $gte: 5, $lte: 10 } })
        .populate('subject', 'name class color')
        .sort({ views: -1, downloads: -1, createdAt: -1 })
        .limit(6)
        .lean(),
      Material.find({ isPublished: true, class: { $gte: 5, $lte: 10 }, category: 'Notes' })
        .populate('subject', 'name class color')
        .sort({ createdAt: -1 })
        .limit(6)
        .lean(),
      Material.find({
        isPublished: true,
        class: { $gte: 5, $lte: 10 },
        category: { $in: ['Question Paper', 'Model Paper'] },
      })
        .populate('subject', 'name class color')
        .sort({ createdAt: -1 })
        .limit(6)
        .lean(),
      Subject.aggregate([
        { $match: { class: { $gte: 5, $lte: 10 } } },
        {
          $group: {
            _id: '$name',
            classes: { $addToSet: '$class' },
            color: { $first: '$color' },
            subjectIds: { $push: '$_id' },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      Material.aggregate([
        { $match: { isPublished: true, class: { $gte: 5, $lte: 10 } } },
        { $group: { _id: '$subjectName', count: { $sum: 1 } } },
      ]),
      Material.countDocuments({ isPublished: true, class: { $gte: 5, $lte: 10 } }),
      Subject.countDocuments({ class: { $gte: 5, $lte: 10 } }),
      Category.find({ isActive: true }).sort({ createdAt: 1 }).lean(),
    ]);

    const subCountMap = new Map(subjectCounts.map((s) => [s._id, s.count]));
    const matCountMap = new Map(matCountsByClass.map((m) => [m._id, m.count]));

    const enrichedClasses = classes.map((c) => ({
      ...c,
      subjectCount: subCountMap.get(c.classNumber) || 0,
      materialCount: matCountMap.get(c.classNumber) || 0,
    }));

    const subNameCountMap = new Map(matCountsBySubjectName.map((m) => [m._id, m.count]));

    const subjectHighlights = subjectsList.map((s) => ({
      name: s._id,
      color: s.color || 'blue',
      classes: s.classes.sort((a, b) => a - b),
      materialCount: subNameCountMap.get(s._id) || 0,
    }));

    res.set('Cache-Control', 'public, max-age=20, stale-while-revalidate=60');
    return res.status(200).json({
      success: true,
      classes: enrichedClasses,
      popularMaterials: popularMaterials.map(attachDriveLinks),
      recentNotes: recentNotes.map(attachDriveLinks),
      questionPapers: questionPapers.map(attachDriveLinks),
      subjectHighlights,
      categories,
      stats: {
        totalMaterials,
        totalClasses: classes.length,
        totalSubjects,
      },
    });
  } catch (error) {
    return next(error);
  }
};

// GET /api/materials/:id
const getMaterialById = async (req, res, next) => {
  try {
    const material = await Material.findById(req.params.id)
      .populate('subject', 'name class color description')
      .lean();

    if (!material) {
      return res.status(404).json({
        success: false,
        message: 'Study material not found.',
      });
    }

    return res.status(200).json({
      success: true,
      material: attachDriveLinks(material),
    });
  } catch (error) {
    return next(error);
  }
};

// POST /api/materials/:id/track (Public - views/downloads counter)
const trackMaterialAction = async (req, res, next) => {
  try {
    const { action } = req.body;
    const updateField = action === 'download' ? { downloads: 1 } : { views: 1 };

    const material = await Material.findByIdAndUpdate(
      req.params.id,
      { $inc: updateField },
      { new: true }
    ).lean();

    if (!material) {
      return res.status(404).json({
        success: false,
        message: 'Material not found.',
      });
    }

    return res.status(200).json({
      success: true,
      views: material.views,
      downloads: material.downloads,
    });
  } catch (error) {
    return next(error);
  }
};

// POST /api/materials/validate-drive (Admin)
const validateDriveLink = async (req, res) => {
  const { url } = req.body;
  const result = parseGoogleDriveUrl(url);
  if (!result.isValid) {
    return res.status(400).json({
      success: false,
      message: result.error,
      driveLinks: result,
    });
  }

  return res.status(200).json({
    success: true,
    message: 'Valid Google Drive link detected.',
    driveLinks: result,
  });
};

// POST /api/materials (Admin)
const createMaterial = async (req, res, next) => {
  try {
    const {
      title,
      class: classNum,
      subject: subjectId,
      chapter,
      category,
      description,
      googleDriveUrl,
      thumbnail,
      isPublished,
    } = req.body;

    const parsedClass = Number(classNum);
    if (!Number.isInteger(parsedClass) || parsedClass < 5 || parsedClass > 10) {
      return res.status(400).json({
        success: false,
        message: 'Class must be between 5 and 10.',
      });
    }

    const driveInfo = parseGoogleDriveUrl(googleDriveUrl);
    if (!driveInfo.isValid) {
      return res.status(400).json({
        success: false,
        message: driveInfo.error,
      });
    }

    const subjectDoc = await Subject.findById(subjectId);
    if (!subjectDoc) {
      return res.status(404).json({
        success: false,
        message: 'Selected subject was not found.',
      });
    }

    const material = await Material.create({
      title: title ? title.trim() : '',
      class: parsedClass,
      subject: subjectDoc._id,
      subjectName: subjectDoc.name,
      chapter: chapter ? chapter.trim() : '',
      category: category ? category.trim() : 'Notes',
      description: description ? description.trim() : '',
      googleDriveUrl: googleDriveUrl.trim(),
      googleDriveFileId: driveInfo.fileId || '',
      thumbnail: thumbnail ? thumbnail.trim() : '',
      isPublished: isPublished !== undefined ? Boolean(isPublished) : true,
    });

    const populated = await Material.findById(material._id)
      .populate('subject', 'name class color')
      .lean();

    return res.status(201).json({
      success: true,
      message: 'Study material added successfully.',
      material: attachDriveLinks(populated),
    });
  } catch (error) {
    return next(error);
  }
};

// PUT /api/materials/:id (Admin)
const updateMaterial = async (req, res, next) => {
  try {
    const material = await Material.findById(req.params.id);
    if (!material) {
      return res.status(404).json({
        success: false,
        message: 'Study material not found.',
      });
    }

    const {
      title,
      class: classNum,
      subject: subjectId,
      chapter,
      category,
      description,
      googleDriveUrl,
      thumbnail,
      isPublished,
    } = req.body;

    if (title !== undefined) material.title = title.trim();

    if (classNum !== undefined) {
      const parsedClass = Number(classNum);
      if (!Number.isInteger(parsedClass) || parsedClass < 5 || parsedClass > 10) {
        return res.status(400).json({
          success: false,
          message: 'Class must be between 5 and 10.',
        });
      }
      material.class = parsedClass;
    }

    if (subjectId !== undefined) {
      const subjectDoc = await Subject.findById(subjectId);
      if (!subjectDoc) {
        return res.status(404).json({
          success: false,
          message: 'Selected subject was not found.',
        });
      }
      material.subject = subjectDoc._id;
      material.subjectName = subjectDoc.name;
    }

    if (chapter !== undefined) material.chapter = chapter.trim();
    if (category !== undefined) material.category = category.trim();
    if (description !== undefined) material.description = description.trim();

    if (googleDriveUrl !== undefined) {
      const driveInfo = parseGoogleDriveUrl(googleDriveUrl);
      if (!driveInfo.isValid) {
        return res.status(400).json({
          success: false,
          message: driveInfo.error,
        });
      }
      material.googleDriveUrl = googleDriveUrl.trim();
      material.googleDriveFileId = driveInfo.fileId || '';
    }

    if (thumbnail !== undefined) material.thumbnail = thumbnail.trim();
    if (isPublished !== undefined) material.isPublished = Boolean(isPublished);

    await material.save();

    const populated = await Material.findById(material._id)
      .populate('subject', 'name class color')
      .lean();

    return res.status(200).json({
      success: true,
      message: 'Study material updated successfully.',
      material: attachDriveLinks(populated),
    });
  } catch (error) {
    return next(error);
  }
};

// DELETE /api/materials/:id (Admin)
const deleteMaterial = async (req, res, next) => {
  try {
    const material = await Material.findById(req.params.id);
    if (!material) {
      return res.status(404).json({
        success: false,
        message: 'Study material not found.',
      });
    }

    await material.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Study material deleted successfully.',
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getMaterials,
  getHomeHighlights,
  getMaterialById,
  trackMaterialAction,
  validateDriveLink,
  createMaterial,
  updateMaterial,
  deleteMaterial,
};
