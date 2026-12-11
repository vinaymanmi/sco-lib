const Subject = require('../models/Subject');
const Material = require('../models/Material');
const { parseGoogleDriveUrl } = require('../utils/googleDrive');

// GET /api/subjects
const getSubjects = async (req, res, next) => {
  try {
    const filter = { class: { $gte: 5, $lte: 10 } };
    if (req.query.class) {
      const cls = Number(req.query.class);
      if (Number.isInteger(cls) && cls >= 5 && cls <= 10) {
        filter.class = cls;
      }
    }
    if (req.query.search) {
      filter.name = { $regex: req.query.search.trim(), $options: 'i' };
    }

    const [subjects, counts] = await Promise.all([
      Subject.find(filter).sort({ class: 1, name: 1 }).lean(),
      Material.aggregate([
        { $match: { isPublished: true } },
        { $group: { _id: '$subject', count: { $sum: 1 } } },
      ]),
    ]);

    const countMap = new Map(counts.map((c) => [String(c._id), c.count]));
    const enriched = subjects.map((sub) => ({
      ...sub,
      materialCount: countMap.get(String(sub._id)) || 0,
    }));

    res.set('Cache-Control', 'public, max-age=20, stale-while-revalidate=60');
    return res.status(200).json({
      success: true,
      subjects: enriched,
    });
  } catch (error) {
    return next(error);
  }
};

// GET /api/subjects/:id
const getSubjectById = async (req, res, next) => {
  try {
    const subject = await Subject.findById(req.params.id).lean();
    if (!subject) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found.',
      });
    }

    const matFilter = { subject: subject._id, isPublished: true };
    if (req.query.category && req.query.category !== 'all') {
      matFilter.category = req.query.category;
    }

    const materials = await Material.find(matFilter)
      .populate('subject', 'name class color')
      .sort({ createdAt: -1 })
      .lean();

    const enrichedMaterials = materials.map((mat) => ({
      ...mat,
      driveLinks: parseGoogleDriveUrl(mat.googleDriveUrl),
    }));

    return res.status(200).json({
      success: true,
      subject,
      materials: enrichedMaterials,
    });
  } catch (error) {
    return next(error);
  }
};

// POST /api/subjects (Admin)
const createSubject = async (req, res, next) => {
  try {
    const { name, class: classNum, description, color } = req.body;
    const parsedClass = Number(classNum);

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Subject name is required.',
      });
    }

    if (!Number.isInteger(parsedClass) || parsedClass < 5 || parsedClass > 10) {
      return res.status(400).json({
        success: false,
        message: 'Class must be between 5 and 10.',
      });
    }

    const subject = await Subject.create({
      name: name.trim(),
      class: parsedClass,
      description: description ? description.trim() : '',
      color: color ? color.trim() : 'blue',
    });

    return res.status(201).json({
      success: true,
      message: 'Subject created successfully.',
      subject,
    });
  } catch (error) {
    return next(error);
  }
};

// PUT /api/subjects/:id (Admin)
const updateSubject = async (req, res, next) => {
  try {
    const { name, class: classNum, description, color } = req.body;
    const subject = await Subject.findById(req.params.id);

    if (!subject) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found.',
      });
    }

    const prevName = subject.name;
    if (name !== undefined && name.trim()) subject.name = name.trim();
    if (classNum !== undefined) {
      const parsed = Number(classNum);
      if (!Number.isInteger(parsed) || parsed < 5 || parsed > 10) {
        return res.status(400).json({
          success: false,
          message: 'Class must be between 5 and 10.',
        });
      }
      subject.class = parsed;
    }
    if (description !== undefined) subject.description = description.trim();
    if (color !== undefined) subject.color = color.trim();

    await subject.save();

    if (subject.name !== prevName || classNum !== undefined) {
      await Material.updateMany(
        { subject: subject._id },
        { $set: { subjectName: subject.name, class: subject.class } }
      );
    }

    return res.status(200).json({
      success: true,
      message: 'Subject updated successfully.',
      subject,
    });
  } catch (error) {
    return next(error);
  }
};

// DELETE /api/subjects/:id (Admin)
const deleteSubject = async (req, res, next) => {
  try {
    const subject = await Subject.findById(req.params.id);
    if (!subject) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found.',
      });
    }

    const linkedCount = await Material.countDocuments({ subject: subject._id });
    if (linkedCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete "${subject.name}" (Class ${subject.class}) because ${linkedCount} study material(s) depend on it. Delete or reassign those materials first.`,
      });
    }

    await subject.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Subject deleted successfully.',
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getSubjects,
  getSubjectById,
  createSubject,
  updateSubject,
  deleteSubject,
};
