/**
 * State Routes
 */

import express from 'express';
import {
  getState,
  refreshState,
  healthCheck
} from '../controllers/stateController.js';

const router = express.Router();

// GET /api/state - Get current state
router.get('/', getState);

// POST /api/state/refresh - Refresh state and clear cache
router.post('/refresh', refreshState);

// GET /api/health - Health check
router.get('/health', healthCheck);

export default router;
