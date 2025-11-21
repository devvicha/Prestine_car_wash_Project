/**
 * WebSocket Hook for Frontend
 * Connects to backend WebSocket server to receive real-time events
 */

import { useEffect, useState, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:4002';

export interface Transcription {
  id: number;
  timestamp: Date;
  role: 'user' | 'agent' | 'system';
  text: string;
  isFinal: boolean;
}

export interface CallState {
  isActive: boolean;
  sessionId?: string;
  number?: string;
  startTime?: Date;
}

export function useWebSocket() {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [connected, setConnected] = useState(false);
  const [transcriptions, setTranscriptions] = useState<Transcription[]>([]);
  const [callState, setCallState] = useState<CallState>({ isActive: false });

  useEffect(() => {
    console.log('🔌 Connecting to backend WebSocket:', BACKEND_URL);

    // Create Socket.IO client
    const newSocket = io(BACKEND_URL, {
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: Infinity,
      transports: ['websocket', 'polling']
    });

    // Connection events
    newSocket.on('connect', () => {
      console.log('✅ Connected to backend WebSocket');
      setConnected(true);
    });

    newSocket.on('disconnect', () => {
      console.warn('⚠️ Disconnected from backend WebSocket');
      setConnected(false);
    });

    newSocket.on('connect_error', (error) => {
      console.error('❌ WebSocket connection error:', error);
      setConnected(false);
    });

    // Call events
    newSocket.on('incoming_call', (data) => {
      console.log('📞 Incoming call:', data);
      setCallState({
        isActive: false,
        number: data.number
      });
    });

    newSocket.on('call_started', (data) => {
      console.log('📲 Call started:', data);
      setCallState({
        isActive: true,
        sessionId: data.sessionId,
        number: data.number,
        startTime: new Date(data.timestamp)
      });

      // Clear transcriptions on new call
      if (data.action === 'refresh') {
        setTranscriptions([]);
      }
    });

    newSocket.on('call_ended', (data) => {
      console.log('📴 Call ended:', data);
      setCallState({
        isActive: false
      });

      // Trigger PDF download if action is present
      if (data.action === 'download_pdf' && data.transcriptions) {
        console.log('📄 Triggering PDF download with transcriptions:', data.transcriptions.length);
        // Emit custom event for PDF generation
        window.dispatchEvent(new CustomEvent('download_pdf', { detail: data.transcriptions }));
      }
    });

    // Transcription events
    newSocket.on('transcription', (data: Transcription) => {
      console.log(`📝 Transcription (${data.role}):`, data.text);

      setTranscriptions((prev) => {
        // If it's not final, replace the last one from the same role if it exists and is not final
        if (!data.isFinal) {
          const lastIndex = prev.length - 1;
          if (lastIndex >= 0 && prev[lastIndex].role === data.role && !prev[lastIndex].isFinal) {
            const updated = [...prev];
            updated[lastIndex] = data;
            return updated;
          }
        }

        // Otherwise, add new transcription
        return [...prev, data];
      });
    });

    // CallCatch connection status
    newSocket.on('callcatch_connected', () => {
      console.log('📡 CallCatch connected');
    });

    newSocket.on('callcatch_disconnected', () => {
      console.warn('⚠️ CallCatch disconnected');
    });

    setSocket(newSocket);

    // Cleanup on unmount
    return () => {
      console.log('🔌 Disconnecting WebSocket');
      newSocket.disconnect();
    };
  }, []);

  const clearTranscriptions = useCallback(() => {
    setTranscriptions([]);
  }, []);

  return {
    socket,
    connected,
    transcriptions,
    callState,
    clearTranscriptions
  };
}
