/**
 * Phone State Controller
 * Receives phone state updates from CallCatch app
 */

import phoneStateService from '../services/PhoneStateService.js';
import sessionService from '../services/SessionService.js';
import { broadcastToClients } from '../utils/websocket.js';

/**
 * POST /api/phone/state
 * Update phone state from CallCatch app
 */
export const updatePhoneState = async (req, res) => {
  try {
    const { state } = req.body;

    if (!state) {
      return res.status(400).json({
        success: false,
        message: 'Phone state is required'
      });
    }

    // Valid states: IDLE, RINGING, OFFHOOK, ACTIVE
    const validStates = ['IDLE', 'RINGING', 'OFFHOOK', 'ACTIVE'];
    if (!validStates.includes(state.toUpperCase())) {
      return res.status(400).json({
        success: false,
        message: `Invalid state. Must be one of: ${validStates.join(', ')}`
      });
    }

    // Update phone state
    const stateInfo = phoneStateService.updateState(state.toUpperCase());

    // Broadcast to frontend
    broadcastToClients({
      type: 'phone_state_changed',
      data: stateInfo
    });

    res.status(200).json({
      success: true,
      message: 'Phone state updated',
      data: stateInfo
    });
  } catch (error) {
    console.error('Error updating phone state:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * GET /api/phone/state
 * Get current phone state
 */
export const getPhoneState = async (req, res) => {
  try {
    const state = phoneStateService.getState();

    res.status(200).json({
      success: true,
      data: state
    });
  } catch (error) {
    console.error('Error getting phone state:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * POST /api/phone/reset
 * Reset phone state (for testing)
 */
export const resetPhoneState = async (req, res) => {
  try {
    phoneStateService.reset();

    res.status(200).json({
      success: true,
      message: 'Phone state reset'
    });
  } catch (error) {
    console.error('Error resetting phone state:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * GET /api/session
 * Get current session info
 */
export const getCurrentSession = async (req, res) => {
  try {
    const session = sessionService.getCurrentSession();
    const transcriptions = sessionService.getTranscriptions();
    const stats = sessionService.getStatistics();

    res.status(200).json({
      success: true,
      data: {
        session,
        transcriptions,
        stats
      }
    });
  } catch (error) {
    console.error('Error getting session:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/**
 * POST /api/session/clear
 * Clear current session
 */
export const clearSession = async (req, res) => {
  try {
    sessionService.clearSession();

    // Broadcast to frontend
    broadcastToClients({
      type: 'session_cleared',
      data: { timestamp: new Date() }
    });

    res.status(200).json({
      success: true,
      message: 'Session cleared'
    });
  } catch (error) {
    console.error('Error clearing session:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
