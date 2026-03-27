require('dotenv').config();
const express = require('express');
const cors = require('cors');
const dbManager = require('./config/database');
const redisManager = require('./config/redis');
const emergencyAlertService = require('./services/communication/emergency-alert-service');
const { errorHandler, notFoundHandler } = require('./middleware/error-handler.middleware');

// Import routes
const authRoutes = require('./routes/auth.routes');
const alertsRoutes = require('./routes/alerts.routes');
const familiesRoutes = require('./routes/families.routes');
const visitsRoutes = require('./routes/visits.routes');
const eventsRoutes = require('./routes/events.routes');
const eventFoodRoutes = require('./routes/event-food.routes');
const eventExpensesRoutes = require('./routes/event-expenses.routes');

// Intent: Main Express application for Elderly Support System
// Helping families care together with secure coordination and emergency alerts
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3001',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`);
  next();
});

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/alerts', alertsRoutes);
app.use('/api/families', familiesRoutes);
app.use('/api/visits', visitsRoutes);
app.use('/api/events', eventsRoutes);
app.use('/api/events', eventFoodRoutes);
app.use('/api/events', eventExpensesRoutes);

// Future routes (scaffolded)
// app.use('/api/events', require('./routes/events.routes'));
// app.use('/api/communication', require('./routes/communication.routes'));
// app.use('/api/daily-content', require('./routes/daily-content.routes'));

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

// Startup sequence
async function startServer() {
  try {
    console.log('\n🚀 Starting Elderly Support System Backend...\n');

    // Connect to database
    dbManager.connect();

    // Connect to Redis (for background jobs)
    await redisManager.connect();

    // Initialize emergency alert service
    await emergencyAlertService.initialize();

    // Start HTTP server
    app.listen(PORT, () => {
      console.log(`\n✓ Server running on http://localhost:${PORT}`);
      console.log(`✓ Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log('\n📋 Available endpoints:');
      console.log('  - POST /api/auth/signup');
      console.log('  - POST /api/auth/login');
      console.log('  - POST /api/auth/verify/send');
      console.log('  - POST /api/auth/verify/check');
      console.log('  - POST /api/alerts/trigger');
      console.log('  - POST /api/alerts/:id/acknowledge');
      console.log('  - GET  /api/alerts/active');
      console.log('\n💙 Helping families care together\n');
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('\n🛑 Shutting down gracefully...');
  await redisManager.close();
  dbManager.close();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down gracefully...');
  await redisManager.close();
  dbManager.close();
  process.exit(0);
});

// Start the server
startServer();

module.exports = app;
