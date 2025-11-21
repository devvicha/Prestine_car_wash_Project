/**
 * Prestine Mobile Car Wash - Voice Agent Frontend
 * Displays real-time transcriptions from backend and handles PDF downloads
 */

import { useEffect } from 'react';
import { useWebSocket, Transcription } from './hooks/useWebSocket';
import { generateTranscriptPDF } from './lib/pdf-generator';
import Header from './components/Header';
import StreamingConsole from './components/demo/streaming-console/StreamingConsole';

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
    <div className="App">
      <Header />
      <div className="streaming-console">
        <main>
          <div className="main-app-area">
            {/* Connection Status */}
            <div style={{
              padding: '10px',
              background: connected ? '#d4edda' : '#f8d7da',
              color: connected ? '#155724' : '#721c24',
              borderRadius: '4px',
              marginBottom: '10px'
            }}>
              {connected ? '🟢 Connected to Backend' : '🔴 Disconnected from Backend'}
              {callState.isActive && (
                <span style={{ marginLeft: '20px' }}>
                  📞 Call Active (Session: {callState.sessionId})
                </span>
              )}
            </div>

            {/* Transcription Display */}
            <StreamingConsole />

            {/* Transcriptions List */}
            <div style={{ padding: '20px' }}>
              <h3>Live Transcriptions ({transcriptions.length})</h3>
              <div style={{
                maxHeight: '400px',
                overflowY: 'auto',
                border: '1px solid #ccc',
                borderRadius: '4px',
                padding: '10px'
              }}>
                {transcriptions.length === 0 ? (
                  <p style={{ color: '#999', textAlign: 'center' }}>
                    Waiting for transcriptions...
                  </p>
                ) : (
                  transcriptions.map((trans: Transcription) => (
                    <div
                      key={trans.id}
                      style={{
                        marginBottom: '15px',
                        padding: '10px',
                        background: trans.role === 'user' ? '#e3f2fd' : trans.role === 'agent' ? '#e8f5e9' : '#f5f5f5',
                        borderRadius: '4px',
                        borderLeft: `4px solid ${trans.role === 'user' ? '#2196f3' : trans.role === 'agent' ? '#4caf50' : '#999'}`
                      }}
                    >
                      <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        marginBottom: '5px'
                      }}>
                        <strong>
                          {trans.role === 'user' ? '👤 Customer' : trans.role === 'agent' ? '🤖 Agent' : '⚙️ System'}
                        </strong>
                        <span style={{ fontSize: '12px', color: '#666' }}>
                          {new Date(trans.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                      <div style={{ opacity: trans.isFinal ? 1 : 0.6 }}>
                        {trans.text}
                        {!trans.isFinal && <span style={{ color: '#999' }}> (typing...)</span>}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
