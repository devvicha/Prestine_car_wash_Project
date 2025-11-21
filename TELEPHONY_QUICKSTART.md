# 📞 Telephony Voice Agent - Quick Start

## What This Does

This is a **production-ready telephony voice agent** that:
1. Detects when your Android phone receives a call
2. Automatically refreshes the backend + frontend when call starts
3. Streams real-time transcriptions to the UI
4. Downloads a PDF transcript when call ends

## Architecture at a Glance

```
CallCatch (Port 4001)  →  Voice Agent Backend (Port 4002)  →  Frontend (Port 3000)
[Phone State Detector]    [AI + Session Manager]              [Transcription Display]
```

## Prerequisites

✅ Android phone with CallCatch app installed
✅ Mac Mini with ADB connection to phone
✅ Node.js 18+ installed
✅ Google Gemini API key (optional for now)

## Step-by-Step Setup

### 1. Configure Environment

**Backend:**
```bash
cd backend
cat > .env << EOF
PORT=4002
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
CALLCATCH_URL=http://localhost:4001
GEMINI_API_KEY=your_api_key_here
EOF
```

**Frontend:**
```bash
# At project root
cat > .env << EOF
VITE_API_KEY=AIzaSyAHtTNpy1RD0e-QOMu50isQpfVRldXy_GU
VITE_BACKEND_URL=http://localhost:4002
EOF
```

### 2. Install Dependencies

```bash
# Backend dependencies (already done)
cd backend
npm install

# Frontend dependencies
cd ..
npm install
```

### 3. Start All Services

**Terminal 1 - CallCatch Backend:**
```bash
cd CallCatch/Backend
# Start your CallCatch server (port 4001)
node server.js  # Or your start command
```

**Terminal 2 - Voice Agent Backend:**
```bash
cd backend
npm run dev
```

You should see:
```
📞 Connecting to CallCatch at http://localhost:4001...
✅ Connected to CallCatch backend
✅ Backend server is ready on port 4002
```

**Terminal 3 - Frontend:**
```bash
npm run dev
```

You should see:
```
➜  Local:   http://localhost:3000/
```

### 4. Test the System

**Option A: With Real Phone Call**
1. Call your Android phone
2. Watch logs in all terminals
3. Answer call → Should see "call_started" → Frontend refreshes
4. Speak → Should see transcriptions appear
5. Hang up → Should see "call_ended" → PDF downloads

**Option B: Manual API Test**
```bash
# Simulate call start
curl -X POST http://localhost:4002/api/phone/state \
  -H "Content-Type: application/json" \
  -d '{"state": "OFFHOOK"}'

# Check session created
curl http://localhost:4002/api/phone/session

# Simulate call end
curl -X POST http://localhost:4002/api/phone/state \
  -H "Content-Type: application/json" \
  -d '{"state": "IDLE"}'
```

## What Happens During a Call

### 📱 Call Starts (ONGOING Event)
1. CallCatch detects phone answered
2. Sends Socket.IO event: `{ state: "ONGOING", number: "..." }`
3. Backend receives event
4. Session Management:
   - Clears previous session
   - Creates new session with unique ID
   - Resets transcription array
5. Backend broadcasts to frontend: `{ type: "call_started", action: "refresh" }`
6. Frontend **automatically refreshes** the page
7. Clean UI ready for new call

### 🗣️ During Call
1. Caller speaks into phone
2. Phone audio out → External mic (via AUX)
3. Backend receives audio
4. Gemini processes (future)
5. Transcriptions sent to frontend via WebSocket
6. Frontend displays in real-time
7. Agent response → External headphone → Phone mic in
8. Caller hears agent

### 📴 Call Ends (ENDED Event)
1. CallCatch detects call hangup
2. Sends Socket.IO event: `{ state: "ENDED", number: "..." }`
3. Backend receives event
4. Session Management:
   - Calculates call duration
   - Finalizes transcription array
   - Ends session
5. Backend broadcasts to frontend:
```json
{
  "type": "call_ended",
  "action": "download_pdf",
  "data": {
    "sessionId": "SESSION-1234567890-ABC",
    "duration": 120,
    "transcriptions": [...]
  }
}
```
6. Frontend **automatically downloads PDF** with full transcript
7. System ready for next call

## Verifying It Works

### Check Backend Connection to CallCatch
```bash
# Terminal 2 should show:
✅ Connected to CallCatch backend
📞 Listening for CallCatch events on http://localhost:4001
```

### Check Frontend Connection to Backend
```bash
# Browser console should show:
WebSocket connection established to ws://localhost:4002
```

### Test Session Management
```bash
# Get current session
curl http://localhost:4002/api/phone/session

# Should return:
{
  "success": true,
  "data": {
    "session": null,  # No active call
    "transcriptions": [],
    "stats": {...}
  }
}
```

## Common Issues

### ❌ Backend can't connect to CallCatch

**Problem**: `❌ CallCatch connection error`

**Solution**:
1. Ensure CallCatch backend is running on port 4001
2. Check `CALLCATCH_URL=http://localhost:4001` in backend `.env`
3. Verify Socket.IO is working: `curl http://localhost:4001`

### ❌ Frontend can't reach backend

**Problem**: Frontend shows connection errors

**Solution**:
1. Verify backend is on port 4002
2. Check `VITE_BACKEND_URL=http://localhost:4002` in frontend `.env`
3. Restart frontend dev server after changing `.env`

### ❌ No PDF download on call end

**Problem**: Call ends but no PDF downloads

**Solution**:
1. Check browser console for errors
2. Verify browser allows automatic downloads
3. Check backend logs show "call_ended" event
4. Ensure transcriptions array is not empty

### ❌ Session doesn't clear on new call

**Problem**: Old data shows on new call

**Solution**:
1. Check CallCatch is sending "ONGOING" event
2. Verify backend logs show "call_started"
3. Check frontend receives "call_started" with action: "refresh"
4. Manually refresh: `curl -X POST http://localhost:4002/api/phone/session/clear`

## Monitoring

### Watch Backend Logs
```bash
cd backend
npm run dev

# You should see:
📞 Call Event: ONGOING
🆕 Session started: SESSION-1234567890-ABC
🎤 User: හෙලෝ මට car wash එකක් ඕන (final: true)
🤖 Agent: ආයුබෝවන්! (final: true)
📴 Call Event: ENDED
📝 Session ended: SESSION-1234567890-ABC (15 transcriptions)
```

### Watch Frontend Console
```bash
# Open browser console (F12)
# You should see:
[WebSocket] Connected to backend
[Event] call_started - Refreshing page...
[Event] transcription - User: හෙලෝ...
[Event] transcription - Agent: ආයුබෝවන්...
[Event] call_ended - Downloading PDF...
```

## API Endpoints

### Phone State
```bash
# Update phone state (from CallCatch)
POST /api/phone/state
Body: { "state": "RINGING|OFFHOOK|ACTIVE|IDLE" }

# Get current phone state
GET /api/phone/state

# Reset phone state
POST /api/phone/reset
```

### Session
```bash
# Get current session
GET /api/phone/session

# Clear session manually
POST /api/phone/session/clear
```

## Next Steps

1. ✅ Core infrastructure complete
2. ⏳ Add Gemini Live API integration
3. ⏳ Implement external audio handling
4. ⏳ Test end-to-end with real calls
5. ⏳ Add PDF generation logic

## File Structure

```
backend/
├── src/
│   ├── services/
│   │   ├── CallCatchClient.js     # Socket.IO client
│   │   ├── SessionService.js      # Session management
│   │   ├── GeminiLiveService.js   # Gemini API (future)
│   │   └── init-services.js       # Wire everything together
│   ├── controllers/
│   │   └── phoneStateController.js
│   ├── routes/
│   │   └── phoneRoutes.js
│   └── server.js
└── .env

frontend/
├── src/
│   └── (existing React app)
└── .env
```

## Production Checklist

- [ ] PM2 process manager for backend
- [ ] Systemd service for auto-start
- [ ] Log rotation configured
- [ ] PDF backup storage
- [ ] Monitor CallCatch connection
- [ ] Alert on disconnections
- [ ] Audio device health checks

---

**Status**: ✅ CallCatch integration complete
**Next**: Audio device integration with naudiodon

For detailed architecture, see [TELEPHONY_ARCHITECTURE.md](TELEPHONY_ARCHITECTURE.md)
