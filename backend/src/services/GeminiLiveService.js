/**
 * Gemini Live API Service
 * Handles WebSocket connection to Google Gemini Live API
 * Running in backend, not frontend
 */

import { GoogleGenAI, Modality } from '@google/genai';
import EventEmitter from 'events';
import sessionService from './SessionService.js';
import BookingService from './BookingService.js';
import ComplaintService from './ComplaintService.js';

class GeminiLiveService extends EventEmitter {
  constructor() {
    super();
    this.session = null;
    this.connected = false;
    this.model = 'gemini-2.5-flash-native-audio-preview-09-2025';
    this.messageQueue = [];
  }

  /**
   * Connect to Gemini Live API using callbacks
   */
  async connect(config = {}) {
    // Get API key at runtime
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      console.error('❌ GEMINI_API_KEY not found in environment variables');
      console.log('📋 Available env vars:', Object.keys(process.env).filter(k => k.includes('GEMINI')));
      throw new Error('GEMINI_API_KEY not found in environment');
    }

    try {
      console.log('🔌 Connecting to Gemini Live API...');
      console.log('🔑 Using API key:', apiKey.substring(0, 20) + '...');

      const genAI = new GoogleGenAI({ apiKey });

      // Prepare session config
      const sessionConfig = {
        responseModalities: [Modality.AUDIO],
        systemInstruction: config.systemInstruction?.parts?.[0]?.text || this.getDefaultSystemPromptText(),
        tools: config.tools || []
      };

      console.log('📝 Session config:', {
        model: this.model,
        responseModalities: sessionConfig.responseModalities,
        hasSystemInstruction: !!sessionConfig.systemInstruction,
        toolCount: sessionConfig.tools.length
      });

      // Connect with callbacks
      this.session = await genAI.live.connect({
        model: this.model,
        callbacks: {
          onopen: () => {
            console.log('✅ Gemini WebSocket opened');
            this.connected = true;
            this.emit('connected');
          },

          onmessage: (message) => {
            console.log('📨 Gemini message received:', message.type || 'unknown type');
            this.handleMessage(message);
          },

          onerror: (error) => {
            console.error('❌ Gemini error:', error.message || error);
            this.connected = false;
            this.emit('error', error);
          },

          onclose: (event) => {
            console.log('🔒 Gemini connection closed:', event.reason || 'No reason');
            this.connected = false;
            this.emit('close');
          }
        },
        config: sessionConfig
      });

      console.log('✅ Connected to Gemini Live API');
      return this.session;

    } catch (error) {
      console.error('❌ Failed to connect to Gemini:', error);
      this.emit('error', error);
      throw error;
    }
  }

  /**
   * Handle incoming messages from Gemini
   */
  handleMessage(message) {
    try {
      // Handle different message types

      // Server content (model responses)
      if (message.serverContent) {
        const content = message.serverContent;

        // Handle model turn (text response)
        if (content.modelTurn) {
          const parts = content.modelTurn.parts || [];
          parts.forEach(part => {
            if (part.text) {
              console.log('🤖 Agent text:', part.text);
              sessionService.addTranscription({
                role: 'agent',
                text: part.text,
                isFinal: content.turnComplete || true
              });
            }
          });
        }

        // Turn complete flag
        if (content.turnComplete) {
          console.log('✅ Turn complete');
          this.emit('turnComplete');
        }

        // Handle tool calls
        if (content.toolCall) {
          console.log('🔧 Tool call received');
          this.handleToolCall(content.toolCall);
        }
      }

      // Audio data
      if (message.data) {
        console.log('🔊 Audio data received');
        this.emit('audioOut', message.data);
      }

      // Tool call request
      if (message.toolCallRequest) {
        console.log('🔧 Tool call request:', message.toolCallRequest);
        this.handleToolCall(message.toolCallRequest);
      }

      // Input transcription (user speech-to-text)
      if (message.inputTranscription) {
        console.log('🎤 User transcription:', message.inputTranscription);
        sessionService.addTranscription({
          role: 'user',
          text: message.inputTranscription.text || message.inputTranscription,
          isFinal: message.inputTranscription.isFinal !== false
        });
      }

      // Output transcription (agent speech-to-text)
      if (message.outputTranscription) {
        console.log('🤖 Agent transcription:', message.outputTranscription);
        sessionService.addTranscription({
          role: 'agent',
          text: message.outputTranscription.text || message.outputTranscription,
          isFinal: message.outputTranscription.isFinal !== false
        });
      }

    } catch (error) {
      console.error('❌ Error handling message:', error);
    }
  }

  /**
   * Send audio to Gemini (from external microphone)
   */
  sendAudio(audioBase64) {
    if (!this.session || !this.connected) {
      console.warn('⚠️  Cannot send audio: not connected');
      return;
    }

    try {
      this.session.sendRealtimeInput({
        audio: {
          data: audioBase64,
          mimeType: 'audio/pcm;rate=16000'
        }
      });
    } catch (error) {
      console.error('❌ Error sending audio:', error);
    }
  }

  /**
   * Handle tool calls - wired to BookingService and ComplaintService
   */
  async handleToolCall(toolCall) {
    const functionCalls = toolCall.functionCalls || [toolCall];
    const functionResponses = [];

    for (const fc of functionCalls) {
      let response = { result: 'error', message: 'Unknown function' };

      try {
        console.log(`🔧 Handling tool call: ${fc.name}`);

        switch (fc.name) {
          case 'book_car_wash':
            // Call BookingService to create booking
            const booking = await BookingService.createBooking(fc.args);
            response = {
              result: 'success',
              booking_id: booking.id,
              booking_number: booking.booking_number,
              message: `Booking created successfully! Booking number: ${booking.booking_number}`,
              data: booking
            };

            // Log to session
            sessionService.addTranscription({
              role: 'system',
              text: `✅ Booking created: ${booking.booking_number} for ${booking.customer_name}`,
              isFinal: true
            });
            break;

          case 'log_complaint':
            // Call ComplaintService to create complaint
            const complaint = await ComplaintService.createComplaint(fc.args);
            response = {
              result: 'success',
              complaint_id: complaint.id,
              complaint_number: complaint.complaint_number,
              message: `Complaint logged successfully! Reference number: ${complaint.complaint_number}`,
              data: complaint
            };

            // Log to session
            sessionService.addTranscription({
              role: 'system',
              text: `📋 Complaint logged: ${complaint.complaint_number}`,
              isFinal: true
            });
            break;

          default:
            console.warn(`⚠️ Unknown function call: ${fc.name}`);
            response = {
              result: 'error',
              message: `Unknown function: ${fc.name}`
            };
        }
      } catch (error) {
        console.error(`❌ Error handling tool call ${fc.name}:`, error);
        response = {
          result: 'error',
          message: error.message
        };

        // Log error to session
        sessionService.addTranscription({
          role: 'system',
          text: `❌ Error in ${fc.name}: ${error.message}`,
          isFinal: true
        });
      }

      functionResponses.push({
        id: fc.id,
        name: fc.name,
        response
      });
    }

    // Send responses back to Gemini
    if (this.session && this.connected) {
      try {
        this.session.sendToolResponse({ functionResponses });
        console.log(`📤 Sent ${functionResponses.length} tool response(s) to Gemini`);
      } catch (error) {
        console.error('❌ Error sending tool response:', error);
      }
    }
  }

  /**
   * Disconnect from Gemini
   */
  disconnect() {
    if (this.session) {
      console.log('🔌 Disconnecting from Gemini...');
      try {
        this.session.close();
      } catch (error) {
        console.error('Error closing session:', error);
      }
      this.session = null;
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
   * Get default system prompt text
   */
  getDefaultSystemPromptText() {
    return `You are a helpful customer service agent for Prestine Mobile Car Wash.

Your role:
- Assist customers with booking car wash services
- Answer questions about services and pricing
- Handle customer complaints professionally
- Speak naturally in Sinhala, English, or Tamil based on customer's language

Always be polite, helpful, and professional.`;
  }

  /**
   * Get default system prompt (legacy format)
   */
  getDefaultSystemPrompt() {
    return {
      parts: [{
        text: this.getDefaultSystemPromptText()
      }]
    };
  }
}

// Singleton instance
const geminiLiveService = new GeminiLiveService();

export default geminiLiveService;
