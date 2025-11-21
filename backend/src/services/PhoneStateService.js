/**
 * Phone State Service
 * Handles phone state detection from CallCatch app
 * States: IDLE, RINGING, OFFHOOK, ACTIVE
 */

import EventEmitter from 'events';

class PhoneStateService extends EventEmitter {
  constructor() {
    super();
    this.currentState = 'IDLE';
    this.previousState = 'IDLE';
    this.callActive = false;
    this.callStartTime = null;
  }

  /**
   * Update phone state from CallCatch app
   */
  updateState(newState) {
    this.previousState = this.currentState;
    this.currentState = newState;

    const timestamp = new Date();
    console.log(`📞 Phone State: ${this.previousState} → ${newState} at ${timestamp.toISOString()}`);

    // Detect state transitions
    if (newState === 'RINGING' && this.previousState === 'IDLE') {
      this.emit('incoming_call');
      console.log('🔔 Incoming call detected!');
    }

    if ((newState === 'OFFHOOK' || newState === 'ACTIVE') && !this.callActive) {
      this.callActive = true;
      this.callStartTime = timestamp;
      this.emit('call_started');
      console.log('✅ Call answered and active');
    }

    if (newState === 'IDLE' && this.callActive) {
      this.callActive = false;
      const duration = this.callStartTime
        ? Math.round((timestamp - this.callStartTime) / 1000)
        : 0;
      this.emit('call_ended', { duration });
      console.log(`📴 Call ended. Duration: ${duration}s`);
      this.callStartTime = null;
    }

    return {
      currentState: this.currentState,
      previousState: this.previousState,
      callActive: this.callActive,
      timestamp
    };
  }

  /**
   * Get current phone state
   */
  getState() {
    return {
      currentState: this.currentState,
      previousState: this.previousState,
      callActive: this.callActive,
      callStartTime: this.callStartTime,
      callDuration: this.callActive && this.callStartTime
        ? Math.round((Date.now() - this.callStartTime) / 1000)
        : 0
    };
  }

  /**
   * Reset state (for testing)
   */
  reset() {
    this.currentState = 'IDLE';
    this.previousState = 'IDLE';
    this.callActive = false;
    this.callStartTime = null;
    this.emit('state_reset');
    console.log('🔄 Phone state reset');
  }
}

// Singleton instance
const phoneStateService = new PhoneStateService();

export default phoneStateService;
