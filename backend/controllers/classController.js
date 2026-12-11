const ClassModel = require('../models/ClassModel');
const Subject = require('../models/Subject');
const Material = require('../models/Material');
const { parseGoogleDriveUrl } = require('../utils/googleDrive');

// GET /api/classes
const getClasses = async (req, res, next) => {
  try {
    const includeInactive = req.query.includeInactive === 'true';
    const filter = includeInactive
      ? { classNumber: { $gte: 5, $lte: 10 } }
      : { isActive: true, classNumber: { $gte: 5, $lte: 10 } };

    const [classes, subjectCounts, materialCounts] = await Promise.all([
      ClassModel.find(filter).sort({ classNumber: 1 }).lean(),
      Subject.aggregate([{ $group: { _id: '$class', count: { $sum: 1 } } }]),
      Material.aggregate([
        { $match: { isPublished: true } },
        { $group: { _id: '$class', count: { $sum: 1 } } },
      ]),
    ]);

    const subMap = new Map(subjectCounts.map((s) => [s._id, s.count]));
    const matMap = new Map(materialCounts.map((m) => [m._id, m.count]));

    const enriched = classes.map((cls) => ({
      ...cls,
      subjectCount: subMap.get(cls.classNumber) || 0,
      materialCount: matMap.get(cls.classNumber) || 0,
    }));

    res.set('Cache-Control', 'public, max-age=20, stale-while-revalidate=60');
    return res.status(200).json({
      success: true,
      classes: enriched,
    });
  } catch (error) {
    return next(error);
  }
};

// GET /api/classes/:classNumber
const getClassByNumber = async (req, res, next) => {
  try {
    const classNumber = Number(req.params.classNumber);
    if (!Number.isInteger(classNumber) || classNumber < 5 || classNumber > 10) {
      return res.status(400).json({
        success: false,
        message: 'Class number must be an integer between 5 and 10.',
      });
    }

    const classDoc = await ClassModel.findOne({ classNumber }).lean();
    if (!classDoc) {
      return res.status(404).json({
        success: false,
        message: `Class ${classNumber} not found.`,
      });
    }

    const [subjects, materials, matBySubject] = await Promise.all([
      Subject.find({ class: classNumber }).sort({ name: 1 }).lean(),
      Material.find({ class: classNumber, isPublished: true })
        .populate('subject', 'name class color')
        .sort({ createdAt: -1 })
        .lean(),
      Material.aggregate([
        { $match: { class: classNumber, isPublished: true } },
        { $group: { _id: '$subject', count: { $sum: 1 } } },
      ]),
    ]);

    const countMap = new Map(matBySubject.map((item) => [String(item._id), item.count]));

    const enrichedSubjects = subjects.map((sub) => ({
      ...sub,
      materialCount: countMap.get(String(sub._id)) || 0,
    }));

    const enrichedMaterials = materials.map((mat) => ({
      ...mat,
      driveLinks: parseGoogleDriveUrl(mat.googleDriveUrl),
    }));

    res.set('Cache-Control', 'public, max-age=20, stale-while-revalidate=60');
    return res.status(200).json({
      success: true,
      classInfo: classDoc,
      subjects: enrichedSubjects,
      materials: enrichedMaterials,
    });
  } catch (error) {
    return next(error);
  }
};

// POST /api/classes (Admin)
const createClass = async (req, res, next) => {
  try {
    const { classNumber, name, tagline, description, accentColor, isActive } = req.body;
    const num = Number(classNumber);

    if (!Number.isInteger(num) || num < 5 || num > 10) {
      return res.status(400).json({
        success: false,
        message: 'Class number must be an integer between 5 and 10.',
      });
    }

    const created = await ClassModel.create({
      classNumber: num,
      name: (name || `Class ${num}`).trim(),
      tagline: tagline ? tagline.trim() : undefined,
      description: description ? description.trim() : '',
      accentColor: accentColor ? accentColor.trim() : undefined,
      isActive: isActive !== undefined ? Boolean(isActive) : true,
    });

    return res.status(201).json({
      success: true,
      message: 'Class created successfully.',
      classInfo: created,
    });
  } catch (error) {
    return next(error);
  }
};

// PUT /api/classes/:id (Admin)
const updateClass = async (req, res, next) => {
  try {
    const { name, tagline, description, accentColor, isActive } = req.body;
    const classDoc = await ClassModel.findById(req.params.id);

    if (!classDoc) {
      return res.status(404).json({
        success: false,
        message: 'Class not found.',
      });
    }

    if (name !== undefined) classDoc.name = name.trim();
    if (tagline !== undefined) classDoc.tagline = tagline.trim();
    if (description !== undefined) classDoc.description = description.trim();
    if (accentColor !== undefined) classDoc.accentColor = accentColor.trim();
    if (isActive !== undefined) classDoc.isActive = Boolean(isActive);

    await classDoc.save();

    return res.status(200).json({
      success: true,
      message: 'Class updated successfully.',
      classInfo: classDoc,
    });
  } catch (error) {
    return next(error);
  }
};

// DELETE /api/classes/:id (Admin)
const deleteClass = async (req, res, next) => {
  try {
    const classDoc = await ClassModel.findById(req.params.id);
    if (!classDoc) {
      return res.status(404).json({
        success: false,
        message: 'Class not found.',
      });
    }

    const [subjectCount, materialCount] = await Promise.all([
      Subject.countDocuments({ class: classDoc.classNumber }),
      Material.countDocuments({ class: classDoc.classNumber }),
    ]);

    if (subjectCount > 0 || materialCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete ${classDoc.name} because it still has ${subjectCount} subject(s) and ${materialCount} material(s).`,
      });
    }

    await classDoc.deleteOne();

    return res.status(200).json({
      success: true,
      message: `${classDoc.name} deleted successfully.`,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getClasses,
  getClassByNumber,
  createClass,
  updateClass,
  deleteClass,
};
