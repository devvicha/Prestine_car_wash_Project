/**
 * Complaint Routes
 */

import express from 'express';
import {
  createComplaint,
  getAllComplaints,
  getComplaintById,
  getComplaintByNumber,
  updateComplaintStatus,
  getComplaintStatistics
} from '../controllers/complaintController.js';

const router = express.Router();

// POST /api/complaints - Create new complaint
router.post('/', createComplaint);

// GET /api/complaints - Get all complaints (with optional filters)
router.get('/', getAllComplaints);

// GET /api/complaints/stats - Get complaint statistics
router.get('/stats', getComplaintStatistics);

// GET /api/complaints/number/:number - Get complaint by complaint number
router.get('/number/:number', getComplaintByNumber);

// GET /api/complaints/:id - Get complaint by ID
router.get('/:id', getComplaintById);

// PATCH /api/complaints/:id/status - Update complaint status
router.patch('/:id/status', updateComplaintStatus);

export default router;
