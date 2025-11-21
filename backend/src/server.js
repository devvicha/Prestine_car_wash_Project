/**
 * Prestine Mobile Car Wash - Backend Server
 * Port: 4001
 * Features: REST API, WebSocket, State Management, Cache
 */

import express from 'express';
import cors from 'cors';
import { Server } from 'socket.io';
import http from 'http';
import dotenv from 'dotenv';

// Import routes
import bookingRoutes from './routes/bookingRoutes.js';
import complaintRoutes from './routes/complaintRoutes.js';
import stateRoutes from './routes/stateRoutes.js';
import phoneRoutes from './routes/phoneRoutes.js';

// Import Socket.IO utility
import { initializeSocketIO, getConnectedClientsCount } from './utils/websocket.js';

// Import services initialization
import { initializeServices } from './services/init-services.js';

// Load environment variables
dotenv.config();

const PORT = process.env.PORT || 4002;
const app = express();

// Create HTTP server
const server = http.createServer(app);

// Create Socket.IO server
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: ['GET', 'POST'],
    credentials: true
  }
});

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.path}`);
  next();
});

// API Routes
app.use('/api/bookings', bookingRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/state', stateRoutes);
app.use('/api/phone', phoneRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Prestine Mobile Car Wash - Backend API',
    version: '1.0.0',
    status: 'running',
    endpoints: {
      bookings: '/api/bookings',
      complaints: '/api/complaints',
      state: '/api/state',
      health: '/api/state/health',
      websocket: `ws://localhost:${PORT}`
    },
    connected_clients: getConnectedClientsCount(),
    timestamp: new Date()
  });
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    connected_clients: getConnectedClientsCount(),
    timestamp: new Date()
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found',
    path: req.path
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// Initialize Socket.IO
initializeSocketIO(io);

// Initialize services (phone state → session management)
initializeServices();

// Start server
server.listen(PORT, '0.0.0.0', () => {
  console.log('\n' + '='.repeat(60));
  console.log('🚗 PRESTINE MOBILE CAR WASH - BACKEND SERVER');
  console.log('='.repeat(60));
  console.log(`🌐 HTTP Server: http://localhost:${PORT}`);
  console.log(`🔌 WebSocket Server: ws://localhost:${PORT}`);
  console.log(`📡 Frontend URL: ${process.env.FRONTEND_URL || 'http://localhost:3000'}`);
  console.log(`🔧 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log('='.repeat(60));
  console.log('\n📋 Available Endpoints:');
  console.log('  - POST   /api/bookings');
  console.log('  - GET    /api/bookings');
  console.log('  - GET    /api/bookings/:id');
  console.log('  - PATCH  /api/bookings/:id/status');
  console.log('  - DELETE /api/bookings/:id');
  console.log('  - GET    /api/bookings/stats');
  console.log('');
  console.log('  - POST   /api/complaints');
  console.log('  - GET    /api/complaints');
  console.log('  - GET    /api/complaints/:id');
  console.log('  - PATCH  /api/complaints/:id/status');
  console.log('  - GET    /api/complaints/stats');
  console.log('');
  console.log('  - GET    /api/state');
  console.log('  - POST   /api/state/refresh');
  console.log('  - GET    /api/state/health');
  console.log('');
  console.log('  - POST   /api/phone/state        (CallCatch webhook)');
  console.log('  - GET    /api/phone/state');
  console.log('  - POST   /api/phone/reset');
  console.log('  - GET    /api/phone/session');
  console.log('  - POST   /api/phone/session/clear');
  console.log('');
  console.log('✅ Backend server is ready!\n');
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('\n🛑 SIGTERM received. Shutting down gracefully...');
  server.close(() => {
    console.log('✅ Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('\n🛑 SIGINT received. Shutting down gracefully...');
  server.close(() => {
    console.log('✅ Server closed');
    process.exit(0);
  });
});
