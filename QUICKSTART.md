# ⚡ Quick Start Guide

Get the Prestine Car Wash AI Assistant running in 5 minutes!

## Step 1: Prerequisites ✅

- **Node.js 18+** installed ([Download here](https://nodejs.org/))
- **Google Gemini API Key** ([Get one free](https://aistudio.google.com/apikey))

## Step 2: Open TWO Terminals 💻💻

You need **two terminal windows** open side-by-side.

## Step 3: Start Backend (Terminal 1) 🖥️

```bash
cd backend
npm run dev
```

✅ **Wait for this message:**
```
🚗 PRESTINE MOBILE CAR WASH - BACKEND SERVER
✅ Backend server is ready!
```

**Keep this terminal running!**

## Step 4: Start Frontend (Terminal 2) 🌐

```bash
# From project root (not backend folder)
npm run dev
```

✅ **Wait for:**
```
➜  Local:   http://localhost:3000/
```

**Keep this terminal running too!**

## Step 5: Open Browser 🌍

1. Go to: **http://localhost:3000**
2. Click **"Allow"** when asked for microphone access
3. Start talking! 🎤

## Test It Works 🧪

Try saying (in any language):

- **English:** "Hello, I need a car wash"
- **Sinhala:** "හෙලෝ, මට car wash එකක් ඕන"
- **Tamil:** "வணக்கம், எனக்கு car wash வேண்டும்"

The AI will guide you through the booking!

## Troubleshooting 🔧

### Problem: "Missing required environment variable: VITE_API_KEY"

**Solution:**
```bash
# Make sure .env file exists in project root with:
VITE_API_KEY=your_api_key_here
VITE_BACKEND_URL=http://localhost:4001
```

Then restart frontend:
```bash
# Press Ctrl+C in Terminal 2
npm run dev
```

### Problem: Frontend can't connect to backend

**Solution:**
- Check Terminal 1 - backend should show "✅ Backend server is ready!"
- Check the URL says port 4001
- Try: `curl http://localhost:4001/health`

### Problem: Microphone doesn't work

**Solution:**
- Refresh page and click "Allow" for microphone
- Check browser settings → Privacy → Microphone
- Try in Chrome/Edge (best support)

## Quick Commands 📋

### Test Backend is Running:
```bash
curl http://localhost:4001/health
```

Should return: `{"status":"healthy",...}`

### See All Bookings:
```bash
curl http://localhost:4001/api/bookings
```

### Clear All Data (Refresh Cache):
```bash
curl -X POST http://localhost:4001/api/state/refresh
```

## Architecture Summary 🏗️

```
Frontend (Port 3000)     Backend (Port 4001)
==================       ===================
- React UI               - Express API
- Voice AI (Gemini)      - Business Logic
- Transcription Display  - Booking Storage
- Audio Processing       - WebSocket Server
```

When you speak → Frontend sends to Gemini → AI decides to book → Frontend calls Backend → Backend saves booking → WebSocket notifies all clients → Done! ✅

## What's Next? 📚

- Read [README.md](README.md) for full documentation
- See [ARCHITECTURE.md](ARCHITECTURE.md) for detailed system design
- Check [backend/README.md](backend/README.md) for API reference

## Stop the Servers 🛑

When done:
1. Press **Ctrl+C** in Terminal 1 (backend)
2. Press **Ctrl+C** in Terminal 2 (frontend)

Both servers will shut down gracefully.

---

**Need help?** Create an issue in the repository! 💬
