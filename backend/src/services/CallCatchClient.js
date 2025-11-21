/**
 * CallCatch Socket.IO Client
 * Connects to CallCatch backend to receive phone state events
 * CallCatch backend broadcasts: INCOMING, ONGOING, ENDED
 */

import { io } from 'socket.io-client';
import EventEmitter from 'events';

class CallCatchClient extends EventEmitter {
  constructor() {
    super();
    this.socket = null;
    this.connected = false;
    this.callCatchUrl = process.env.CALLCATCH_URL || 'http://localhost:4001';
  }

  /**
   * Connect to CallCatch backend
   */
  connect() {
    console.log(`📞 Connecting to CallCatch at ${this.callCatchUrl}...`);

    this.socket = io(this.callCatchUrl, {
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: Infinity
    });

    // Connection events
    this.socket.on('connect', () => {
      this.connected = true;
      console.log('✅ Connected to CallCatch backend');
      this.emit('connected');
    });

    this.socket.on('disconnect', () => {
      this.connected = false;
      console.log('❌ Disconnected from CallCatch backend');
      this.emit('disconnected');
    });

    this.socket.on('connect_error', (error) => {
      console.error('❌ CallCatch connection error:', error.message);
      this.emit('error', error);
    });

    // Call state events from CallCatch
    this.socket.on('call-event', (event) => {
      console.log(`📱 Call Event: ${event.state} ${event.number ? `(${event.number})` : ''}`);
      this.handleCallEvent(event);
    });

    return this.socket;
  }

  /**
   * Handle call events from CallCatch
   */
  handleCallEvent(event) {
    const { state, number } = event;

    switch (state) {
      case 'INCOMING':
        console.log('🔔 INCOMING CALL detected');
        this.emit('incoming_call', { number });
        break;

      case 'ONGOING':
        console.log('✅ CALL STARTED (ONGOING)');
        this.emit('call_started', { number });
        break;

      case 'ENDED':
        console.log('📴 CALL ENDED');
        this.emit('call_ended', { number });
        break;

      default:
        console.warn(`⚠️ Unknown call state: ${state}`);
    }
  }

  /**
   * Disconnect from CallCatch
   */
  disconnect() {
    if (this.socket) {
      console.log('🔌 Disconnecting from CallCatch...');
      this.socket.disconnect();
      this.socket = null;
      this.connected = false;
    }
  }

  /**
   * Check if connected
   */
  isConnected() {
    return this.connected;
  }

  /**
   * Get connection status
   */
  getStatus() {
    return {
      connected: this.connected,
      url: this.callCatchUrl
    };
  }
}

// Singleton instance
const callCatchClient = new CallCatchClient();

export default callCatchClient;
