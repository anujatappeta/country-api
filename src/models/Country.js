const mongoose = require('mongoose');

const countrySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    unique: true,
    trim: true
  },
  capital: {
    type: String,
    required: [true, 'Capital is required'],
    trim: true
  },
  region: {
    type: String,
    required: [true, 'Region is required'],
    trim: true
  },
  subRegion: {
    type: String,
    trim: true
  },
  population: {
    type: Number,
    required: [true, 'Population is required'],
    min: [0, 'Population must be a positive number']
  },
  area: {
    type: Number,
    required: [true, 'Area is required'],
    min: [0, 'Area must be a positive number']
  },
  currency: {
    type: String,
    trim: true
  },
  language: {
    type: String,
    trim: true
  },
  flag: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Country', countrySchema);
