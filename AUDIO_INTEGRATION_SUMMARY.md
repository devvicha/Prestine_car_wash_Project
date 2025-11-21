# Audio Integration Summary

## What Was Implemented

### 1. AudioService.js
Created a new service that bridges external hardware audio devices with the Gemini Live API.

**Location:** `backend/src/services/AudioService.js`

**Features:**
- Uses `naudiodon` library to access Mac audio hardware
- Captures audio from "External Microphone" (headphone jack mic)
- Plays audio to "External Headphones" (AUX output)
- Converts audio to correct formats:
  - **Input:** 16kHz PCM mono (required by Gemini)
  - **Output:** 24kHz PCM mono (Gemini output format)

**Key Methods:**
- `listDevices()` - Shows all available audio devices
- `startCapture()` - Begins capturing from external microphone
- `startPlayback()` - Begins playing to external headphones
- `start()` - Starts both capture and playback
- `stop()` - Stops both capture and playback

### 2. Integration with Call Flow

**Updated:** `backend/src/services/init-services.js`

**Call Flow with Audio:**
1. **INCOMING call** → Log notification only
2. **ONGOING call** (call answered):
   - Clear previous session
   - Connect to Gemini Live API with system prompt and tools
   - **Start AudioService** (capture mic + playback speaker)
   - Frontend receives refresh signal
3. **During call:**
   - External mic audio → AudioService → Gemini (sendAudio)
   - Gemini responses → AudioService → External headphones
   - Transcriptions → Frontend (real-time via Socket.IO)
4. **ENDED call**:
   - **Stop AudioService** (stop capture + playback)
   - Disconnect Gemini
   - Send transcriptions to frontend
   - Trigger PDF download

### 3. Audio Flow Diagram

```
Phone Call Audio Flow:
=====================

Android Phone (via ADB logcat monitoring)
   |
   v
CallCatch (port 4001) - detects INCOMING/ONGOING/ENDED
   |
   v
Backend CallCatchClient listens for events
   |
   v
ONGOING event triggers:
   ├─ SessionService.startSession()
   ├─ GeminiLiveService.connect()
   └─ AudioService.start()
       |
       ├─ External Mic (Headphone Jack)
       |    └─> Captures phone audio @ 16kHz PCM
       |         └─> Base64 encode
       |              └─> GeminiLiveService.sendAudio()
       |                   └─> Gemini Live API processes
       |                        └─> Returns:
       |                             ├─ Audio response (24kHz PCM)
       |                             ├─ Transcriptions
       |                             └─> Tool calls
       |
       └─ External Headphones (AUX)
            └─< Plays Gemini audio responses to phone

ENDED event triggers:
   ├─ AudioService.stop()
   ├─ GeminiLiveService.disconnect()
   └─ Generate PDF transcript
```

### 4. Hardware Requirements

**Input Device:**
- Name: "External Microphone" or contains "microphone"
- Connection: Mac headphone jack (microphone port)
- Captures phone audio during call

**Output Device:**
- Name: "External Headphones" or contains "headphones"
- Connection: Mac AUX port (headphone port)
- Plays AI responses back to phone

**Cable Setup:**
- Phone earpiece → External mic cable → Mac mic port
- Mac headphone port → AUX cable → Phone microphone

## Current Status

### ✅ Completed
- [x] AudioService created with naudiodon integration
- [x] Integrated into call flow (ONGOING → start, ENDED → stop)
- [x] Device discovery and selection logic
- [x] Audio format conversion (16kHz input, 24kHz output)
- [x] Backend server running successfully
- [x] Frontend connected via Socket.IO
- [x] CallCatch errors handled gracefully (non-fatal warnings)

### ⚠️ Not Yet Tested
- [ ] Actual audio capture from external microphone
- [ ] Audio playback to external headphones
- [ ] End-to-end call flow with real phone call
- [ ] CallCatch integration (currently showing connection errors as CallCatch is not running)

## Next Steps to Test

### 1. Start CallCatch
```bash
cd /path/to/CallCatch
npm run dev
```

### 2. Verify Backend is Running
Backend should already be running on port 4002. If not:
```bash
cd backend
npm run dev
```

### 3. Start Frontend
```bash
cd frontend
npm run dev
```

### 4. Make a Test Call
1. CallCatch will detect phone state via ADB logcat
2. When call goes ONGOING:
   - Check backend logs for: "🎵 Audio service started"
   - Check for: "🎤 Starting audio capture..."
   - Check for: "🔊 Starting audio playback..."
3. Speak into phone - audio should flow through system
4. When call ends:
   - Check for: "🎵 Audio service stopped"
   - Frontend should auto-download PDF transcript

## Troubleshooting

### If No Audio Devices Found
Run this in backend to list devices:
```javascript
import { AudioIO } from 'naudiodon';
console.log(AudioIO.getDevices());
```

### If Audio Not Flowing
1. Check Mac System Preferences → Sound
   - Input: "External Microphone" should be selected
   - Output: "External Headphones" should be selected
2. Check backend logs for:
   - "✅ Found input device: ..."
   - "✅ Found output device: ..."
3. Verify cables are properly connected

### CallCatch Not Available
- Server will show warnings but won't crash
- Can manually trigger call events for testing via API:
  ```bash
  curl -X POST http://localhost:4002/api/phone/state \
    -H "Content-Type: application/json" \
    -d '{"state": "ONGOING", "number": "+94771234567"}'
  ```

## Files Modified/Created

### New Files
- `backend/src/services/AudioService.js`

### Modified Files
- `backend/src/services/init-services.js` - Added audioService.start() and .stop() calls
- `backend/src/services/GeminiLiveService.js` - Already had audio handling via sendAudio()

### Configuration
- `backend/package.json` - naudiodon already installed
- `backend/.env` - GEMINI_API_KEY configured

## System Architecture

```
┌─────────────────────────────────────────────────────┐
│                   Android Phone                      │
│  (ADB Logcat monitored by CallCatch)               │
└──────────────────┬──────────────────────────────────┘
                   │
           ┌───────▼───────┐
           │   CallCatch   │  Port 4001
           │  (Socket.IO)  │
           └───────┬───────┘
                   │ Socket.IO Events
                   │ (INCOMING/ONGOING/ENDED)
           ┌───────▼───────────────────────────────┐
           │         Backend (Port 4002)           │
           │                                       │
           │  ┌─────────────────────────────────┐ │
           │  │    CallCatchClient.js           │ │
           │  │   (Socket.IO client)            │ │
           │  └────────┬────────────────────────┘ │
           │           │                           │
           │  ┌────────▼────────────────────────┐ │
           │  │    init-services.js             │ │
           │  │  (Event orchestrator)           │ │
           │  └─┬──────┬──────┬─────────────────┘ │
           │    │      │      │                    │
           │ ┌──▼──┐ ┌▼────┐ ┌▼──────────────┐   │
           │ │Sess │ │Gemi-│ │AudioService   │   │
           │ │ion  │ │ni   │ │               │   │
           │ │Svc  │ │Live │ │  ┌────────┐   │   │
           │ └──┬──┘ │API  │ │  │naudio- │   │   │
           │    │    └─┬───┘ │  │don     │   │   │
           │    │      │     └──┴────────┴───┘   │
           │    │      │           │  │            │
           └────┼──────┼───────────┼──┼───────────┘
                │      │           │  │
                │      └───────────┼──┼─ Gemini Live API
                │                  │  │   (Google Cloud)
         Socket.IO                 │  │
                │               Mic│  │Speaker
                │                  │  │
           ┌────▼──────────────────▼──▼────────┐
           │      Mac Audio Hardware            │
           │                                    │
           │  External Mic  ←  Phone Audio     │
           │  (Jack Input)                      │
           │                                    │
           │  External Headphones → Phone Mic   │
           │  (AUX Output)                      │
           └────────────────────────────────────┘
                          │
           ┌──────────────▼──────────────────┐
           │   Frontend (Port 3000)          │
           │                                  │
           │  - Display Transcriptions       │
           │  - Generate PDF on call end     │
           │  - WebSocket client             │
           └──────────────────────────────────┘
```

## Key Dependencies

- **@google/genai**: Gemini Live API SDK
- **naudiodon**: Node.js audio device access
- **socket.io**: WebSocket for real-time communication
- **socket.io-client**: Connect to CallCatch
- **jsPDF**: PDF generation in frontend

## Environment Variables

```env
PORT=4002
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
CALLCATCH_URL=http://localhost:4001
GEMINI_API_KEY=AIzaSyCplPhwAKpGwlSAxtuBzahu27kPpJwSdpU
```
