const Category = require('../models/Category');
const Material = require('../models/Material');

const toSlug = (text) =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

// GET /api/categories
const getCategories = async (req, res, next) => {
  try {
    const includeInactive = req.query.includeInactive === 'true';
    const filter = includeInactive ? {} : { isActive: true };

    const [categories, counts] = await Promise.all([
      Category.find(filter).sort({ createdAt: 1 }).lean(),
      Material.aggregate([
        { $match: { isPublished: true } },
        { $group: { _id: '$category', count: { $sum: 1 } } },
      ]),
    ]);

    const countMap = new Map(counts.map((c) => [c._id, c.count]));
    const enriched = categories.map((cat) => ({
      ...cat,
      materialCount: countMap.get(cat.name) || 0,
    }));

    return res.status(200).json({
      success: true,
      categories: enriched,
    });
  } catch (error) {
    return next(error);
  }
};

// POST /api/categories (Admin)
const createCategory = async (req, res, next) => {
  try {
    const { name, description, color } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Category name is required.',
      });
    }

    const cleanName = name.trim();
    const category = await Category.create({
      name: cleanName,
      slug: toSlug(cleanName),
      description: description ? description.trim() : '',
      color: color ? color.trim() : 'indigo',
    });

    return res.status(201).json({
      success: true,
      message: 'Category created successfully.',
      category,
    });
  } catch (error) {
    return next(error);
  }
};

// PUT /api/categories/:id (Admin)
const updateCategory = async (req, res, next) => {
  try {
    const { name, description, color, isActive } = req.body;
    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found.',
      });
    }

    const oldName = category.name;
    if (name !== undefined && name.trim()) {
      category.name = name.trim();
      category.slug = toSlug(name.trim());
    }
    if (description !== undefined) category.description = description.trim();
    if (color !== undefined) category.color = color.trim();
    if (isActive !== undefined) category.isActive = Boolean(isActive);

    await category.save();

    if (category.name !== oldName) {
      await Material.updateMany(
        { category: oldName },
        { $set: { category: category.name } }
      );
    }

    return res.status(200).json({
      success: true,
      message: 'Category updated successfully.',
      category,
    });
  } catch (error) {
    return next(error);
  }
};

// DELETE /api/categories/:id (Admin)
const deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found.',
      });
    }

    const usedCount = await Material.countDocuments({ category: category.name });
    if (usedCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete "${category.name}" because ${usedCount} material(s) use this category.`,
      });
    }

    await category.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Category deleted successfully.',
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
};
