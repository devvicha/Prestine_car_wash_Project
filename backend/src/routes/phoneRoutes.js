/**
 * Phone State Routes
 */

import express from 'express';
import {
  updatePhoneState,
  getPhoneState,
  resetPhoneState,
  getCurrentSession,
  clearSession
} from '../controllers/phoneStateController.js';

const router = express.Router();

// Phone state endpoints
router.post('/state', updatePhoneState);
router.get('/state', getPhoneState);
router.post('/reset', resetPhoneState);

// Session endpoints
router.get('/session', getCurrentSession);
router.post('/session/clear', clearSession);

export default router;
