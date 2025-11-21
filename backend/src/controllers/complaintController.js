/**
 * Complaint Controller - HTTP Request Handlers
 */

import ComplaintService from '../services/ComplaintService.js';
import { broadcastToClients } from '../utils/websocket.js';

export const createComplaint = async (req, res) => {
  try {
    const complaint = await ComplaintService.createComplaint(req.body);

    // Broadcast new complaint to all connected clients
    broadcastToClients({
      type: 'complaint_created',
      data: complaint
    });

    res.status(201).json({
      success: true,
      message: 'Complaint logged successfully',
      data: complaint
    });
  } catch (error) {
    console.error('Error creating complaint:', error);
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

export const getAllComplaints = async (req, res) => {
  try {
    const filters = {
      status: req.query.status,
      customer_contact: req.query.customer_contact
    };

    const complaints = await ComplaintService.getAllComplaints(filters);

    res.status(200).json({
      success: true,
      count: complaints.length,
      data: complaints
    });
  } catch (error) {
    console.error('Error fetching complaints:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

export const getComplaintById = async (req, res) => {
  try {
    const complaint = await ComplaintService.getComplaintById(req.params.id);

    res.status(200).json({
      success: true,
      data: complaint
    });
  } catch (error) {
    console.error('Error fetching complaint:', error);
    res.status(404).json({
      success: false,
      message: error.message
    });
  }
};

export const getComplaintByNumber = async (req, res) => {
  try {
    const complaint = await ComplaintService.getComplaintByNumber(req.params.number);

    res.status(200).json({
      success: true,
      data: complaint
    });
  } catch (error) {
    console.error('Error fetching complaint:', error);
    res.status(404).json({
      success: false,
      message: error.message
    });
  }
};

export const updateComplaintStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const complaint = await ComplaintService.updateComplaintStatus(req.params.id, status);

    // Broadcast status update to all connected clients
    broadcastToClients({
      type: 'complaint_updated',
      data: complaint
    });

    res.status(200).json({
      success: true,
      message: 'Complaint status updated',
      data: complaint
    });
  } catch (error) {
    console.error('Error updating complaint:', error);
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

export const getComplaintStatistics = async (req, res) => {
  try {
    const stats = await ComplaintService.getStatistics();

    res.status(200).json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Error fetching statistics:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
