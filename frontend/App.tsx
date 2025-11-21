/**
 * Prestine Mobile Car Wash - Voice Agent Frontend (Simplified)
 * Displays real-time transcriptions from backend and handles PDF downloads
 */

import { useEffect } from 'react';
import { useWebSocket, Transcription } from './hooks/useWebSocket';
import { generateTranscriptPDF } from './lib/pdf-generator';
import './index.css';

/**
 * Main application component
 * - Connects to backend via WebSocket
 * - Displays real-time transcriptions
 * - Auto-downloads PDF on call end
 */
function App() {
  const { connected, transcriptions, callState } = useWebSocket();

  // Listen for PDF download event from WebSocket hook
  useEffect(() => {
    const handlePDFDownload = (event: CustomEvent) => {
      const transcriptionsData = event.detail;
      if (transcriptionsData && transcriptionsData.length > 0) {
        console.log('📄 Generating PDF with transcriptions:', transcriptionsData.length);
        generateTranscriptPDF(transcriptionsData, callState.sessionId);
      }
    };

    window.addEventListener('download_pdf', handlePDFDownload as EventListener);

    return () => {
      window.removeEventListener('download_pdf', handlePDFDownload as EventListener);
    };
  }, [callState.sessionId]);

  return (
    <div className="App" style={{
      fontFamily: 'system-ui, -apple-system, sans-serif',
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '20px'
    }}>
      {/* Header */}
      <header style={{
        borderBottom: '2px solid #333',
        paddingBottom: '20px',
        marginBottom: '30px'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ margin: 0, fontSize: '32px' }}>Prestine Mobile Car Wash</h1>
            <p style={{ margin: '5px 0 0 0', color: '#666' }}>AI Voice Assistant</p>
          </div>
          <div>
            <img
              src="/images/image_Brand.png"
              alt="Prestine Logo"
              style={{ height: '60px' }}
              onError={(e) => { e.currentTarget.style.display = 'none'; }}
            />
          </div>
        </div>
      </header>

      <main>
        {/* Connection Status */}
        <div style={{
          padding: '15px 20px',
          background: connected ? '#d4edda' : '#f8d7da',
          color: connected ? '#155724' : '#721c24',
          borderRadius: '8px',
          marginBottom: '20px',
          fontSize: '16px',
          fontWeight: '500'
        }}>
          {connected ? '🟢 Connected to Backend' : '🔴 Disconnected from Backend'}
          {callState.isActive && (
            <span style={{ marginLeft: '20px', fontSize: '14px' }}>
              📞 Call Active • Session: {callState.sessionId}
            </span>
          )}
        </div>

        {/* Transcriptions */}
        <div>
          <h2 style={{ marginBottom: '15px' }}>
            Live Transcriptions ({transcriptions.length})
          </h2>

          <div style={{
            maxHeight: '600px',
            overflowY: 'auto',
            border: '1px solid #ddd',
            borderRadius: '8px',
            padding: '15px',
            backgroundColor: '#f9f9f9'
          }}>
            {transcriptions.length === 0 ? (
              <p style={{
                color: '#999',
                textAlign: 'center',
                padding: '40px 0',
                fontSize: '16px'
              }}>
                {connected
                  ? '⏳ Waiting for transcriptions...'
                  : '⚠️ Connect to backend to see transcriptions'}
              </p>
            ) : (
              transcriptions.map((trans: Transcription) => (
                <div
                  key={trans.id}
                  style={{
                    marginBottom: '15px',
                    padding: '15px',
                    background: trans.role === 'user' ? '#e3f2fd' : trans.role === 'agent' ? '#e8f5e9' : '#f5f5f5',
                    borderRadius: '8px',
                    borderLeft: `5px solid ${trans.role === 'user' ? '#2196f3' : trans.role === 'agent' ? '#4caf50' : '#999'}`,
                    boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                  }}
                >
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginBottom: '8px',
                    fontSize: '14px'
                  }}>
                    <strong style={{ fontSize: '15px' }}>
                      {trans.role === 'user' ? '👤 Customer' : trans.role === 'agent' ? '🤖 Agent' : '⚙️ System'}
                    </strong>
                    <span style={{ color: '#666', fontSize: '13px' }}>
                      {new Date(trans.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                  <div style={{
                    opacity: trans.isFinal ? 1 : 0.6,
                    fontSize: '15px',
                    lineHeight: '1.5'
                  }}>
                    {trans.text}
                    {!trans.isFinal && (
                      <span style={{ color: '#999', fontStyle: 'italic' }}> (typing...)</span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Info Footer */}
        <div style={{
          marginTop: '30px',
          padding: '15px',
          background: '#f0f0f0',
          borderRadius: '8px',
          fontSize: '13px',
          color: '#666'
        }}>
          <p style={{ margin: '0 0 5px 0' }}>
            <strong>How it works:</strong>
          </p>
          <ul style={{ margin: '5px 0', paddingLeft: '20px' }}>
            <li>Backend processes calls via CallCatch (ADB logcat monitoring)</li>
            <li>Gemini Live API handles voice recognition and responses</li>
            <li>Transcriptions stream in real-time via WebSocket</li>
            <li>PDF transcript auto-downloads when call ends</li>
          </ul>
        </div>
      </main>
    </div>
  );
}

export default App;
