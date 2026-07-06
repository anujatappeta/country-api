const express = require('express');
const router = express.Router();
const {
  createCountry,
  getAllCountries,
  getCountryById,
  updateCountry,
  deleteCountry
} = require('../controllers/countryController');
const { protect } = require('../middleware/authMiddleware');
const { countryValidation } = require('../middleware/validationMiddleware');

// Protect all country endpoints using the protect middleware
router.use(protect);

// Country routes
router.post('/', countryValidation, createCountry);
router.get('/', getAllCountries);
router.get('/:id', getCountryById);
router.put('/:id', countryValidation, updateCountry);
router.delete('/:id', deleteCountry);

module.exports = router;
