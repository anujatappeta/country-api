const express = require('express');
const authRoutes = require('./routes/authRoutes');
const countryRoutes = require('./routes/countryRoutes');

const app = express();

// Middleware to parse incoming JSON payloads
app.use(express.json());

// Mount API routes
app.use('/api/auth', authRoutes);
app.use('/api/countries', countryRoutes);

// Base API landing check
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Welcome to the Country Management REST API'
  });
});

// Fallback error handler for non-existent routes
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: 'Resource not found'
  });
});

// Global internal server error handler middleware
app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({
    success: false,
    message: 'An unexpected error occurred on the server',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

module.exports = app;
