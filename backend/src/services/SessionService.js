/**
 * Session Service
 * Manages call sessions and transcriptions
 * Clears session on new call
 */

import EventEmitter from 'events';

class SessionService extends EventEmitter {
  constructor() {
    super();
    this.currentSession = null;
    this.transcriptions = [];
  }

  /**
   * Start new session (on new call)
   */
  startSession() {
    // Clear previous session
    if (this.currentSession) {
      console.log(`🧹 Clearing previous session: ${this.currentSession.id}`);
      this.emit('session_ended', this.currentSession);
    }

    // Create new session
    this.currentSession = {
      id: this.generateSessionId(),
      startTime: new Date(),
      endTime: null,
      callDuration: 0,
      transcriptions: []
    };

    // Clear transcriptions
    this.transcriptions = [];

    console.log(`🆕 New session started: ${this.currentSession.id}`);
    this.emit('session_started', this.currentSession);

    return this.currentSession;
  }

  /**
   * End current session
   */
  endSession(duration = 0) {
    if (!this.currentSession) {
      return null;
    }

    this.currentSession.endTime = new Date();
    this.currentSession.callDuration = duration;
    this.currentSession.transcriptions = [...this.transcriptions];

    console.log(`📝 Session ended: ${this.currentSession.id} (${duration}s, ${this.transcriptions.length} transcriptions)`);

    const endedSession = { ...this.currentSession };
    this.emit('session_ended', endedSession);

    return endedSession;
  }

  /**
   * Add transcription to current session
   */
  addTranscription(transcription) {
    if (!this.currentSession) {
      console.warn('⚠️ No active session, starting new one');
      this.startSession();
    }

    const entry = {
      id: Date.now(),
      timestamp: new Date(),
      role: transcription.role, // 'user' | 'agent' | 'system'
      text: transcription.text,
      isFinal: transcription.isFinal !== false
    };

    this.transcriptions.push(entry);
    this.currentSession.transcriptions.push(entry);

    // Emit to WebSocket clients
    this.emit('transcription_added', entry);

    return entry;
  }

  /**
   * Get current session
   */
  getCurrentSession() {
    return this.currentSession;
  }

  /**
   * Get all transcriptions for current session
   */
  getTranscriptions() {
    return this.transcriptions;
  }

  /**
   * Clear session (manual reset)
   */
  clearSession() {
    this.currentSession = null;
    this.transcriptions = [];
    console.log('🧹 Session manually cleared');
    this.emit('session_cleared');
  }

  /**
   * Generate unique session ID
   */
  generateSessionId() {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 9).toUpperCase();
    return `SESSION-${timestamp}-${random}`;
  }

  /**
   * Get session statistics
   */
  getStatistics() {
    return {
      currentSessionId: this.currentSession?.id || null,
      transcriptionCount: this.transcriptions.length,
      userMessages: this.transcriptions.filter(t => t.role === 'user').length,
      agentMessages: this.transcriptions.filter(t => t.role === 'agent').length,
      systemMessages: this.transcriptions.filter(t => t.role === 'system').length,
      sessionStartTime: this.currentSession?.startTime || null,
      sessionDuration: this.currentSession?.startTime
        ? Math.round((Date.now() - this.currentSession.startTime) / 1000)
        : 0
    };
  }
}

// Singleton instance
const sessionService = new SessionService();

export default sessionService;
