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

// Allowed Origins
const allowedOrigins = [
  'http://localhost:3000',
  process.env.CLIENT_ORIGIN
].filter(Boolean);

// CORS Middleware
app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  })
);

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Root API
app.get('/', (_req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Task Manager API is running successfully'
  });
});

// Health Check API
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
    if (!MONGO_URI) {
      throw new Error('MONGO_URI is missing');
    }

    await mongoose.connect(MONGO_URI);

    console.log('MongoDB connected successfully');

    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Task Manager API listening on port ${PORT}`);
      console.log(`Allowed Origins: ${allowedOrigins.join(', ')}`);
      console.log(`Health Check: http://localhost:${PORT}/api/health`);
    });

  } catch (error) {
    console.error('Server startup failed:', error.message);
    process.exit(1);
  }
};

if (require.main === module) {
  startServer();
}

module.exports = app;