# How to Run - Prestine Car Wash Voice Agent

## Prerequisites

- Node.js 18+ installed
- npm or yarn
- (Optional) Android phone with USB debugging for real phone testing
- (Optional) External microphone and headphone via AUX/headphone jack

---

## Installation

### Option 1: Install All Dependencies at Once

```bash
# From project root
npm install
npm run install:all
```

### Option 2: Install Individually

```bash
# Backend
cd backend
npm install

# Frontend
cd frontend
npm install

# CallCatch (if exists)
cd CallCatch
npm install
```

---

## Running the Application

### Method 1: Run All Services Together (Recommended)

This will run backend, frontend, and CallCatch all in one terminal with color-coded output:

```bash
# From project root
npm install  # Install concurrently
npm run dev
```

**Output:**
```
[backend]   🚀 Server running on http://localhost:4002
[frontend]  ➜  Local:   http://localhost:5173/
[callcatch] 📱 CallCatch running on http://localhost:4001
```

Press `Ctrl+C` to stop all services.

---

### Method 2: Run Services Separately (Manual)

Open **3 separate terminals**:

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

**Terminal 3 - CallCatch:**
```bash
cd CallCatch
npm run dev
```

---

### Method 3: Individual Services

```bash
# Run only backend
npm run dev:backend

# Run only frontend
npm run dev:frontend

# Run only CallCatch
npm run dev:callcatch
```

---

## Accessing the Application

Once all services are running:

1. **Frontend:** Open browser to `http://localhost:5173`
2. **Backend API:** `http://localhost:4002`
3. **CallCatch:** `http://localhost:4001`

---

## Verification Steps

### 1. Check Frontend Connection

Open `http://localhost:5173` in your browser. You should see:

✅ **Connected:**
```
🟢 Connected to Backend
Waiting for transcriptions...
```

❌ **Disconnected:**
```
🔴 Disconnected from Backend
```

If disconnected, check backend logs.

---

### 2. Check Backend Logs

Backend terminal should show:

```
🚀 Server running on http://localhost:4002
🔧 Initializing services...
🔌 Connecting to CallCatch at http://localhost:4001
✅ Services initialized successfully
📞 Listening for CallCatch events
WebSocket client connected (frontend)
```

---

### 3. Check CallCatch Logs

CallCatch terminal should show:

```
📱 CallCatch server running on http://localhost:4001
Socket.IO client connected (backend)
```

---

## Testing the System

### Option A: Simulate Call Flow (Without Phone)

Run the test script:

```bash
# From project root
node test-call-flow.js
```

This will:
1. Simulate an incoming call
2. Simulate call start (ONGOING)
3. Simulate call end (ENDED)
4. Trigger PDF download in frontend

**Watch for:**
- Backend logs showing session lifecycle
- Frontend showing "Call Active" → "Call Inactive"
- PDF auto-download in browser

---

### Option B: Real Phone Testing (With CallCatch)

1. **Connect Android phone via USB**
   ```bash
   adb devices
   # Should show your device
   ```

2. **Verify CallCatch is monitoring:**
   ```
   📱 Monitoring phone via ADB logcat...
   ```

3. **Make or receive a call on the phone**

4. **Watch the flow:**
   - **INCOMING:** CallCatch detects → Frontend shows notification
   - **ONGOING:** Backend starts Gemini → Frontend shows "Call Active"
   - **During call:** Speak into external mic → Transcriptions appear in real-time
   - **ENDED:** CallCatch detects → Backend stops Gemini → PDF downloads

---

### Option C: Manual Event Testing (curl)

Test individual components:

**Test Backend Health:**
```bash
curl http://localhost:4002/api/health
```

**Test CallCatch Connection:**
```bash
curl http://localhost:4001/health
```

**Manually Trigger Call Start:**
```bash
curl -X POST http://localhost:4002/api/phone/trigger-call-start
```

**Manually Trigger Call End:**
```bash
curl -X POST http://localhost:4002/api/phone/trigger-call-end
```

---

## Expected Flow

```
┌─────────────────────────────────────────────────────────┐
│ 1. Phone Call Starts                                    │
│    → CallCatch detects (ADB logcat)                     │
│    → Emits "ONGOING" event to Backend                   │
└─────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────┐
│ 2. Backend Receives "ONGOING"                           │
│    → Clears previous session                            │
│    → Starts new session                                 │
│    → Connects to Gemini Live API                        │
│    → Broadcasts "call_started" to Frontend              │
└─────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────┐
│ 3. Frontend Receives "call_started"                     │
│    → Shows "🟢 Call Active"                             │
│    → Clears transcriptions display                      │
│    → Ready to receive transcriptions                    │
└─────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────┐
│ 4. During Call (Real-time)                              │
│    → User speaks into external mic                      │
│    → Audio sent to Gemini                               │
│    → Gemini processes with knowledge base               │
│    → Transcriptions streamed to Backend                 │
│    → Backend broadcasts to Frontend                     │
│    → Frontend displays in real-time                     │
│    → Tool calls (bookings/complaints) execute           │
└─────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────┐
│ 5. Phone Call Ends                                      │
│    → CallCatch detects (ADB logcat)                     │
│    → Emits "ENDED" event to Backend                     │
└─────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────┐
│ 6. Backend Receives "ENDED"                             │
│    → Disconnects Gemini                                 │
│    → Ends session                                       │
│    → Broadcasts "call_ended" with transcriptions        │
└─────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────┐
│ 7. Frontend Receives "call_ended"                       │
│    → Shows "🔴 Call Inactive"                           │
│    → Generates PDF from transcriptions                  │
│    → Auto-downloads PDF file                            │
└─────────────────────────────────────────────────────────┘
```

---

## Troubleshooting

### Frontend shows "Disconnected"

**Check:**
1. Backend is running on port 4002
2. No firewall blocking
3. Check browser console for errors
4. Verify `frontend/.env` has correct backend URL:
   ```
   VITE_BACKEND_URL=http://localhost:4002
   ```

**Fix:**
```bash
# Restart backend
cd backend
npm run dev
```

---

### Backend can't connect to CallCatch

**Check:**
1. CallCatch is running on port 4001
2. Check `backend/.env`:
   ```
   CALLCATCH_URL=http://localhost:4001
   ```

**Fix:**
```bash
# Start CallCatch
cd CallCatch
npm run dev
```

---

### Gemini API errors

**Check:**
1. `backend/.env` has valid `GEMINI_API_KEY`
2. API key has correct permissions
3. Internet connection is working

**Verify:**
```bash
# Check if API key is set
cd backend
cat .env | grep GEMINI_API_KEY
```

---

### No transcriptions appearing

**Check:**
1. Gemini is connected (check backend logs)
2. Audio input is configured correctly
3. Call is active (frontend shows "Call Active")
4. Check browser console for WebSocket errors

**Debug:**
- Open browser DevTools → Network → WS (WebSocket)
- Should see active connection to backend
- Should see transcription messages

---

### PDF not downloading

**Check:**
1. Browser allows downloads from localhost
2. Check browser console for errors
3. Verify transcriptions exist before call end

**Debug:**
```javascript
// In browser console during call:
window.addEventListener('download_pdf', (e) => {
  console.log('PDF download triggered:', e.detail);
});
```

---

## Port Configuration

| Service    | Port | Description                    |
|------------|------|--------------------------------|
| Backend    | 4002 | Express + Socket.IO server     |
| Frontend   | 5173 | Vite dev server (default)      |
| CallCatch  | 4001 | Phone state monitoring service |

**To change ports:**

1. **Backend:** Edit `backend/.env` → `PORT=XXXX`
2. **Frontend:** Vite assigns automatically, or add to `vite.config.ts`:
   ```typescript
   export default defineConfig({
     server: { port: 3000 }
   })
   ```
3. **CallCatch:** Check CallCatch configuration

**Important:** If you change ports, update:
- `backend/.env` → `FRONTEND_URL`
- `backend/.env` → `CALLCATCH_URL`
- `frontend/.env` → `VITE_BACKEND_URL`

---

## Development vs Production

### Development (Current Setup)
- Hot reload enabled
- Verbose logging
- Dev servers (Vite, Nodemon)
- CORS enabled for localhost

### Production (TODO)
```bash
# Build frontend
npm run build:frontend

# Start production backend
npm run start:backend

# Serve frontend build
npm run start:frontend
```

---

## Quick Command Reference

```bash
# Install everything
npm run install:all

# Run everything together
npm run dev

# Run individually
npm run dev:backend
npm run dev:frontend
npm run dev:callcatch

# Test call flow
node test-call-flow.js

# Build for production
npm run build:frontend

# Clean install (if issues)
rm -rf node_modules backend/node_modules frontend/node_modules
npm run install:all
```

---

## Environment Variables Reference

### Backend (.env)
```env
PORT=4002
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
CALLCATCH_URL=http://localhost:4001
GEMINI_API_KEY=your_api_key_here
```

### Frontend (.env)
```env
VITE_BACKEND_URL=http://localhost:4002
```

---

## Need Help?

- Check [BACKEND_INTEGRATION_COMPLETE.md](./BACKEND_INTEGRATION_COMPLETE.md) for architecture details
- Check [TELEPHONY_ARCHITECTURE.md](./TELEPHONY_ARCHITECTURE.md) for telephony setup
- Check logs in all three terminals for error messages
- Verify all environment variables are set correctly
- Ensure all services are running on correct ports

**Common Issues:**
- Port already in use → Change port or kill process
- API key invalid → Check Gemini API console
- WebSocket errors → Check CORS settings
- No transcriptions → Verify Gemini connection
