/**
 * Initialize Services
 * Wire up CallCatch events → Session Management → Gemini → Frontend
 */

import callCatchClient from './CallCatchClient.js';
import sessionService from './SessionService.js';
import geminiLiveService from './GeminiLiveService.js';
import audioService from './AudioService.js';
import { broadcastToClients } from '../utils/websocket.js';
import { getSystemInstruction } from '../config/system-prompt.js';
import { getToolDeclarations } from '../config/tools.js';

/**
 * Initialize all service event listeners
 */
export function initializeServices() {
  console.log('🔧 Initializing services...');

  // Register CallCatch error handler BEFORE connecting (prevents crash)
  callCatchClient.on('error', (error) => {
    console.warn('⚠️  CallCatch error (non-fatal):', error.message || error);
    // Don't crash the server if CallCatch is unavailable
    // The client will keep trying to reconnect automatically
  });

  // Connect to CallCatch backend
  callCatchClient.connect();

  // CallCatch Events → Session Management
  callCatchClient.on('incoming_call', ({ number }) => {
    console.log(`📞 Event: Incoming call from ${number || 'unknown'}`);

    // Broadcast to frontend
    broadcastToClients({
      type: 'incoming_call',
      data: {
        number,
        timestamp: new Date()
      }
    });
  });

  callCatchClient.on('call_started', async ({ number }) => {
    console.log(`✅ Event: Call started - Creating new session`);

    // Clear previous session and start fresh
    const session = sessionService.startSession();

    // Start Gemini Live API connection
    try {
      await geminiLiveService.connect({
        systemInstruction: getSystemInstruction(),
        tools: getToolDeclarations()
      });
      console.log('🤖 Gemini Live API connected and ready');

      // Start audio capture and playback
      audioService.start();
      console.log('🎵 Audio service started');

    } catch (error) {
      console.error('❌ Failed to connect Gemini:', error);
    }

    // Broadcast to frontend (triggers refresh)
    broadcastToClients({
      type: 'call_started',
      data: {
        sessionId: session.id,
        number,
        timestamp: session.startTime,
        action: 'refresh' // Frontend should refresh on this
      }
    });
  });

  callCatchClient.on('call_ended', ({ number }) => {
    console.log(`📴 Event: Call ended - Closing session`);

    // Stop audio service
    audioService.stop();
    console.log('🎵 Audio service stopped');

    // Disconnect Gemini Live API
    if (geminiLiveService.isConnected()) {
      geminiLiveService.disconnect();
      console.log('🤖 Gemini Live API disconnected');
    }

    const session = sessionService.getCurrentSession();
    const duration = session?.startTime
      ? Math.round((Date.now() - session.startTime) / 1000)
      : 0;

    // End session
    const endedSession = sessionService.endSession(duration);

    // Broadcast to frontend (triggers PDF download)
    broadcastToClients({
      type: 'call_ended',
      data: {
        sessionId: endedSession?.id,
        number,
        duration,
        transcriptionCount: endedSession?.transcriptions.length || 0,
        transcriptions: endedSession?.transcriptions || [],
        timestamp: new Date(),
        action: 'download_pdf' // Frontend should download PDF
      }
    });
  });

  // CallCatch connection events
  callCatchClient.on('connected', () => {
    console.log('📡 CallCatch client connected');
    broadcastToClients({
      type: 'callcatch_connected',
      data: { timestamp: new Date() }
    });
  });

  callCatchClient.on('disconnected', () => {
    console.warn('⚠️  CallCatch client disconnected');
    broadcastToClients({
      type: 'callcatch_disconnected',
      data: { timestamp: new Date() }
    });
  });

  // Session → Frontend (for real-time transcription updates)
  sessionService.on('transcription_added', (transcription) => {
    broadcastToClients({
      type: 'transcription',
      data: transcription
    });
  });

  sessionService.on('session_started', (session) => {
    console.log(`🆕 Session started: ${session.id}`);
  });

  sessionService.on('session_ended', (session) => {
    console.log(`📝 Session ended: ${session.id} (${session.transcriptions?.length || 0} transcriptions)`);
  });

  console.log('✅ Services initialized successfully');
  console.log(`📞 Listening for CallCatch events on ${callCatchClient.callCatchUrl}`);
}
