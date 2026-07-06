const Country = require('../models/Country');

/**
 * Create a new country.
 * POST /api/countries
 */
const createCountry = async (req, res) => {
  try {
    const {
      name,
      capital,
      region,
      subRegion,
      population,
      area,
      currency,
      language,
      flag
    } = req.body;

    // Check if country already exists by name (case-insensitive lookup is best, or exact)
    const existingCountry = await Country.findOne({
      name: { $regex: new RegExp(`^${name.trim()}$`, 'i') }
    });

    if (existingCountry) {
      return res.status(400).json({
        success: false,
        message: 'Country with this name already exists'
      });
    }

    const country = await Country.create({
      name: name.trim(),
      capital: capital.trim(),
      region: region.trim(),
      subRegion: subRegion ? subRegion.trim() : undefined,
      population,
      area,
      currency: currency ? currency.trim() : undefined,
      language: language ? language.trim() : undefined,
      flag: flag ? flag.trim() : undefined
    });

    return res.status(201).json({
      success: true,
      message: 'Country created successfully',
      data: country
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error while creating country',
      error: error.message
    });
  }
};

/**
 * Get all countries with search, filter, sort, and pagination.
 * GET /api/countries
 */
const getAllCountries = async (req, res) => {
  try {
    const { search, region, sort, page, limit } = req.query;

    // Build query object
    const query = {};

    // 1. Search by name (case-insensitive)
    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }

    // 2. Filter by region (case-insensitive)
    if (region) {
      query.region = { $regex: new RegExp(`^${region.trim()}$`, 'i') };
    }

    // 3. Sort alphabetically by name
    let sortOptions = {};
    if (sort) {
      const order = sort.toLowerCase() === 'desc' ? -1 : 1;
      sortOptions.name = order;
    } else {
      // Default sorting: newest created first
      sortOptions.createdAt = -1;
    }

    // 4. Pagination
    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 10;
    const skipNum = (pageNum - 1) * limitNum;

    // Count records matching query
    const totalRecords = await Country.countDocuments(query);
    const totalPages = Math.ceil(totalRecords / limitNum);

    // Fetch paginated, sorted, filtered, and searched data
    const data = await Country.find(query)
      .sort(sortOptions)
      .skip(skipNum)
      .limit(limitNum);

    return res.status(200).json({
      success: true,
      totalRecords,
      totalPages,
      currentPage: pageNum,
      data
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching countries',
      error: error.message
    });
  }
};

/**
 * Get a single country by ID.
 * GET /api/countries/:id
 */
const getCountryById = async (req, res) => {
  try {
    const country = await Country.findById(req.params.id);

    if (!country) {
      return res.status(404).json({
        success: false,
        message: 'Country not found'
      });
    }

    return res.status(200).json({
      success: true,
      data: country
    });
  } catch (error) {
    // If invalid Mongoose ObjectId is passed, return 404
    if (error.kind === 'ObjectId') {
      return res.status(404).json({
        success: false,
        message: 'Country not found'
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Server error while retrieving country',
      error: error.message
    });
  }
};

/**
 * Update a country by ID.
 * PUT /api/countries/:id
 */
const updateCountry = async (req, res) => {
  try {
    const {
      name,
      capital,
      region,
      subRegion,
      population,
      area,
      currency,
      language,
      flag
    } = req.body;

    // Find first to verify existence
    const country = await Country.findById(req.params.id);
    if (!country) {
      return res.status(404).json({
        success: false,
        message: 'Country not found'
      });
    }

    // Check name conflict with other countries if name is being changed
    if (name && name.trim().toLowerCase() !== country.name.toLowerCase()) {
      const nameConflict = await Country.findOne({
        name: { $regex: new RegExp(`^${name.trim()}$`, 'i') },
        _id: { $ne: req.params.id }
      });
      if (nameConflict) {
        return res.status(400).json({
          success: false,
          message: 'Country with this name already exists'
        });
      }
    }

    // Update fields
    country.name = name ? name.trim() : country.name;
    country.capital = capital ? capital.trim() : country.capital;
    country.region = region ? region.trim() : country.region;
    country.subRegion = subRegion !== undefined ? subRegion.trim() : country.subRegion;
    country.population = population !== undefined ? population : country.population;
    country.area = area !== undefined ? area : country.area;
    country.currency = currency !== undefined ? currency.trim() : country.currency;
    country.language = language !== undefined ? language.trim() : country.language;
    country.flag = flag !== undefined ? flag.trim() : country.flag;

    const updatedCountry = await country.save();

    return res.status(200).json({
      success: true,
      message: 'Country updated successfully',
      data: updatedCountry
    });
  } catch (error) {
    if (error.kind === 'ObjectId') {
      return res.status(404).json({
        success: false,
        message: 'Country not found'
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Server error while updating country',
      error: error.message
    });
  }
};

/**
 * Delete a country by ID.
 * DELETE /api/countries/:id
 */
const deleteCountry = async (req, res) => {
  try {
    const country = await Country.findById(req.params.id);

    if (!country) {
      return res.status(404).json({
        success: false,
        message: 'Country not found'
      });
    }

    await Country.deleteOne({ _id: req.params.id });

    return res.status(200).json({
      success: true,
      message: 'Country deleted successfully'
    });
  } catch (error) {
    if (error.kind === 'ObjectId') {
      return res.status(404).json({
        success: false,
        message: 'Country not found'
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Server error while deleting country',
      error: error.message
    });
  }
};

module.exports = {
  createCountry,
  getAllCountries,
  getCountryById,
  updateCountry,
  deleteCountry
};
