
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const taskRoutes = require('./src/routes/taskRoutes');
const {
  notFound,
  errorHandler
} = require('./src/middleware/errorHandler');

const app = express();

// Middleware
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:3000',
    credentials: true
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check API
app.get('/api/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'Task Manager API is running',
    database:
      mongoose.connection.readyState === 1
        ? 'connected'
        : 'disconnected'
  });
});

// API Routes
app.use('/api/tasks', taskRoutes);

// 404 Middleware
app.use(notFound);

// Global Error Handler
app.use(errorHandler);

// Server Configuration
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;

// Start Server
const startServer = async () => {
  try {
    // Validate MongoDB URI
    if (!MONGO_URI) {
      throw new Error('MONGO_URI is missing in the .env file');
    }

    // Connect to MongoDB
    await mongoose.connect(MONGO_URI);

    console.log('MongoDB connected successfully');

    // Start Express Server
    app.listen(PORT, () => {
      console.log(`Task Manager API listening on port ${PORT}`);
      console.log(`Health Check: http://localhost:${PORT}/api/health`);
    });

  } catch (error) {
    console.error('Server startup failed:', error.message);
    process.exit(1);
  }
};

// Start only when executed directly
if (require.main === module) {
  startServer();
}

module.exports = app;
