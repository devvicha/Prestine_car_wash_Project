# Telephony Voice Agent Architecture

## System Overview

This is a **production-level telephony voice agent** system with external audio hardware and phone state detection.

```
┌─────────────────────────────────────────────────────────────────┐
│  Android Phone (with CallCatch App)                            │
│  - Detects call states via ADB logcat                          │
│  - States: INCOMING, ONGOING, ENDED                            │
└──────────────────────┬──────────────────────────────────────────┘
                       │ Socket.IO events
                       ▼
┌─────────────────────────────────────────────────────────────────┐
│  CallCatch Backend (Port 4001)                                  │
│  - Monitors phone via ADB                                       │
│  - Broadcasts Socket.IO events: 'call-event'                    │
│    { state: "INCOMING|ONGOING|ENDED", number: "..." }          │
└──────────────────────┬──────────────────────────────────────────┘
                       │ Socket.IO client connection
                       ▼
┌─────────────────────────────────────────────────────────────────┐
│  Voice Agent Backend (Port 4002) - Mac Mini                     │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  CallCatchClient (Socket.IO Client)                      │  │
│  │  - Listens for call-event                                │  │
│  │  - ONGOING → Start new session + clear cache             │  │
│  │  - ENDED → End session + trigger PDF download            │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Session Management                                       │  │
│  │  - Clears on every new call (ONGOING)                     │  │
│  │  - Tracks transcriptions                                  │  │
│  │  - Generates session ID                                   │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Gemini Live API Connection (FUTURE)                      │  │
│  │  - WebSocket to Google Gemini                             │  │
│  │  - Processes voice from external mic                      │  │
│  │  - Sends audio to external headphone                      │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  External Audio (via AUX cables)                          │  │
│  │  - Phone audio out → External Mic (backend input)         │  │
│  │  - Backend output → External Headphone → Phone mic in     │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  WebSocket Server                                         │  │
│  │  - Broadcasts transcriptions to frontend                  │  │
│  │  - Sends call state changes                               │  │
│  │  - Triggers frontend actions (refresh, download PDF)      │  │
│  └──────────────────────────────────────────────────────────┘  │
└───────────────────────┬─────────────────────────────────────────┘
                        │ WebSocket
                        ▼
┌─────────────────────────────────────────────────────────────────┐
│  Frontend (Port 3000) - Mac Mini Browser                        │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Transcription Display                                    │  │
│  │  - Shows user speech (real-time)                          │  │
│  │  - Shows agent responses (real-time)                      │  │
│  │  - Updates via WebSocket                                  │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Auto Actions                                             │  │
│  │  - On call_started: Refresh page (clear UI)               │  │
│  │  - On call_ended: Download transcription as PDF           │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

## Port Allocation

- **4001** - CallCatch Backend (your existing system)
- **4002** - Voice Agent Backend (this new system)
- **3000** - Frontend UI

## Call Flow

### 1. Phone Rings (INCOMING)
```
CallCatch detects → Socket.IO event → Backend receives
→ Logs "Incoming call" → Frontend shows notification
```

### 2. Call Answered (ONGOING)
```
CallCatch detects → Socket.IO event → Backend receives
→ SessionService.startSession() → Clears old data
→ Broadcasts to frontend with action: "refresh"
→ Frontend refreshes page → Clean slate for new call
→ Backend ready to receive audio from external mic
```

### 3. Conversation Happens
```
Phone caller speaks → Phone audio out → AUX cable
→ External microphone → Backend audio input
→ Gemini Live API processes → AI responds
→ Backend audio output → AUX cable → External headphone
→ Phone mic in → Caller hears agent
→ Transcriptions sent to frontend in real-time via WebSocket
```

### 4. Call Ends (ENDED)
```
CallCatch detects → Socket.IO event → Backend receives
→ SessionService.endSession() → Saves transcriptions
→ Broadcasts to frontend with action: "download_pdf"
→ Frontend auto-downloads PDF with full transcript
→ System ready for next call
```

## Environment Variables

### Backend (.env)
```env
PORT=4002
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
CALLCATCH_URL=http://localhost:4001
GEMINI_API_KEY=your_api_key_here
```

### Frontend (.env)
```env
VITE_API_KEY=your_api_key_here
VITE_BACKEND_URL=http://localhost:4002
```

## Hardware Setup

### Audio Connections (AUX Cables)
```
Phone Headphone Jack (Audio Out)
    ↓
3.5mm AUX Cable (Green)
    ↓
External Microphone (Input to Backend)
    ↓
Backend Processing (Gemini Live API)
    ↓
External Headphone (Output from Backend)
    ↓
3.5mm AUX Cable (Pink)
    ↓
Phone Microphone Input
```

### USB Connections
```
Android Phone
    ↓
USB Cable
    ↓
Mac Mini
    ↓
ADB Connection
    ↓
CallCatch Backend (reads logcat)
```

## Key Features

### ✅ Session Management
- **Auto-clear on new call**: Every ONGOING event clears previous session
- **No data leakage**: Each call is completely isolated
- **Session ID tracking**: Unique ID for every call

### ✅ Real-time Transcription
- **User speech**: Displayed as it's spoken
- **Agent responses**: Displayed as AI speaks
- **WebSocket streaming**: Low latency updates

### ✅ Auto Actions
- **Auto-refresh**: Frontend refreshes on call start
- **Auto-download**: PDF downloads on call end
- **No manual intervention**: Fully automated

### ✅ External Audio
- **Hardware independence**: Not using browser mic/speakers
- **Production quality**: Professional audio routing
- **Caller-agent loop**: Seamless two-way communication

## WebSocket Events

### From Backend to Frontend

#### `call_started`
```json
{
  "type": "call_started",
  "data": {
    "sessionId": "SESSION-1234567890-ABC",
    "number": "0771234567",
    "timestamp": "2025-01-15T10:30:00Z",
    "action": "refresh"
  }
}
```
**Frontend Action**: Refresh page immediately

#### `call_ended`
```json
{
  "type": "call_ended",
  "data": {
    "sessionId": "SESSION-1234567890-ABC",
    "number": "0771234567",
    "duration": 120,
    "transcriptionCount": 15,
    "transcriptions": [...],
    "timestamp": "2025-01-15T10:32:00Z",
    "action": "download_pdf"
  }
}
```
**Frontend Action**: Download PDF with all transcriptions

#### `transcription`
```json
{
  "type": "transcription",
  "data": {
    "id": 1737467890123,
    "timestamp": "2025-01-15T10:30:15Z",
    "role": "user",
    "text": "මට car wash එකක් ඕන",
    "isFinal": true
  }
}
```
**Frontend Action**: Append to transcription display

## Running the System

### Step 1: Start CallCatch Backend (Port 4001)
```bash
cd CallCatch/Backend
node server.js  # Or however you start it
```

### Step 2: Start Voice Agent Backend (Port 4002)
```bash
cd backend
npm run dev
```

Expected output:
```
🚗 VOICE AGENT BACKEND
📞 Connecting to CallCatch at http://localhost:4001...
✅ Connected to CallCatch backend
📞 Listening for CallCatch events
✅ Backend server is ready on port 4002
```

### Step 3: Start Frontend (Port 3000)
```bash
npm run dev
```

### Step 4: Test with Phone Call
1. Call your Android phone
2. Watch CallCatch detect INCOMING
3. Answer call → CallCatch detects ONGOING
4. Backend starts new session
5. Frontend refreshes automatically
6. Speak into phone → See transcription appear
7. Hang up → CallCatch detects ENDED
8. PDF downloads automatically with full transcript

## Testing Without Real Calls

### Simulate Call States
```bash
# Simulate incoming call
curl -X POST http://localhost:4002/api/phone/state \
  -H "Content-Type: application/json" \
  -d '{"state": "RINGING"}'

# Simulate call start
curl -X POST http://localhost:4002/api/phone/state \
  -H "Content-Type: application/json" \
  -d '{"state": "OFFHOOK"}'

# Simulate call end
curl -X POST http://localhost:4002/api/phone/state \
  -H "Content-Type: application/json" \
  -d '{"state": "IDLE"}'
```

## Troubleshooting

### Backend not connecting to CallCatch
- Check CallCatch is running on port 4001
- Verify `CALLCATCH_URL=http://localhost:4001` in backend `.env`
- Check backend logs for connection errors

### Frontend not receiving updates
- Check frontend is connecting to port 4002 (not 4001)
- Verify `VITE_BACKEND_URL=http://localhost:4002` in frontend `.env`
- Check browser console for WebSocket errors

### PDF not downloading
- Check browser allows automatic downloads
- Verify `call_ended` event is received (check browser console)
- Check transcriptions array is not empty

### Audio not working
- Verify AUX cables are connected correctly
- Check external mic/headphone are recognized by Mac
- Test audio devices separately first

## Next Steps

1. **Add Gemini Live API integration** in backend
2. **Implement external audio handling** with naudiodon
3. **Test with real phone calls** end-to-end
4. **Add error handling** for audio failures
5. **Optimize PDF generation** for large transcripts

## Security Notes

- CallCatch runs locally (no internet exposure)
- Backend runs locally (no cloud needed)
- API keys stored in `.env` (never committed)
- Audio stays on device (privacy preserved)

## Production Deployment

For production, consider:
- PM2 for process management
- Systemd services for auto-restart
- Log rotation for system logs
- Backup of transcription PDFs
- Monitor for CallCatch disconnections

---

**Status**: Core infrastructure complete, audio integration pending
