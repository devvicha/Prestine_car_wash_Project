# 🚗 Prestine Mobile Car Wash - AI Voice Assistant

Full-stack AI-powered voice assistant for mobile car wash booking, built with React, Node.js, and Google Gemini Live API.

## 📋 Table of Contents

- [Features](#features)
- [Architecture](#architecture)
- [Quick Start](#quick-start)
- [Project Structure](#project-structure)
- [Technologies](#technologies)
- [Documentation](#documentation)
- [API Reference](#api-reference)

## ✨ Features

### Voice AI Assistant
- 🎤 **Multi-language Support** - Sinhala, English, Tamil
- 🗣️ **Real-time Voice Interaction** - Native audio processing with Gemini
- 📝 **Live Transcription** - See what you say and what AI responds in real-time
- 🔊 **Natural TTS** - 32 different voice options

### Booking System
- 📅 **Intelligent Booking** - AI collects all required information through conversation
- 💰 **Dynamic Pricing** - Calculates prices based on service, vehicle type, and package
- ✅ **Validation** - Backend validates all booking data
- 📋 **Booking Management** - View, update, cancel bookings
- 🔔 **Real-time Updates** - WebSocket notifications for new bookings

### Service Packages
- **Standard Package** - 9 services (Wash + Vacuum, Wax, Leather Treatment, etc.)
- **AutoGlym Premium Package** - 8 premium services
- **Vehicle Types** - Car/Mini Van, Crossover, SUV, Van

### Backend Features
- 🔄 **State Management** - In-memory cache with refresh capability
- 📊 **Statistics** - Real-time booking and complaint analytics
- 🔌 **WebSocket Server** - Live event broadcasting
- 🧹 **Cache Management** - Clear and refresh state independently
- 📡 **REST API** - Full CRUD operations

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│  FRONTEND (Port 3000)                                   │
│  React + TypeScript + Vite                              │
│  - Voice input/output (Gemini Live API)                 │
│  - Transcription display                                │
│  - Tool call handler                                    │
└───────────────────┬─────────────────────────────────────┘
                    │
          HTTP + WebSocket (Port 4001)
                    │
┌───────────────────▼─────────────────────────────────────┐
│  BACKEND (Port 4001)                                    │
│  Express.js + WebSocket + Node.js                       │
│  - Business logic                                       │
│  - Booking/Complaint management                         │
│  - State management & cache                             │
│  - Real-time broadcasting                               │
└─────────────────────────────────────────────────────────┘
```

**Key Separation:**
- **Frontend** handles voice UI, audio processing, and transcription display
- **Backend** handles business logic, data storage, and state management

See [ARCHITECTURE.md](ARCHITECTURE.md) for detailed architecture documentation.

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm
- Google Gemini API key ([Get one here](https://aistudio.google.com/apikey))

### Installation

1. **Clone and navigate to project:**
```bash
cd Prestine_car_wash_Project
```

2. **Set up Frontend:**
```bash
# Install frontend dependencies
npm install

# Create .env file
echo "VITE_API_KEY=your_gemini_api_key_here" > .env
echo "VITE_BACKEND_URL=http://localhost:4001" >> .env
```

3. **Set up Backend:**
```bash
# Navigate to backend
cd backend

# Dependencies already installed, verify .env exists
cat .env
# Should contain:
# PORT=4001
# NODE_ENV=development
# FRONTEND_URL=http://localhost:3000
```

### Running the Application

**You need TWO terminals:**

**Terminal 1 - Backend (Port 4001):**
```bash
cd backend
npm run dev
```

You should see:
```
🚗 PRESTINE MOBILE CAR WASH - BACKEND SERVER
🌐 HTTP Server: http://localhost:4001
🔌 WebSocket Server: ws://localhost:4001
✅ Backend server is ready!
```

**Terminal 2 - Frontend (Port 3000):**
```bash
# From project root
npm run dev
```

You should see:
```
VITE v6.x.x  ready in xxx ms

➜  Local:   http://localhost:3000/
➜  Network: use --host to expose
```

### Access the Application

1. Open browser: **http://localhost:3000**
2. Allow microphone access when prompted
3. Start speaking in Sinhala, English, or Tamil!

### Test the Backend

```bash
# Health check
curl http://localhost:4001/health

# Get all bookings
curl http://localhost:4001/api/bookings

# Get current state
curl http://localhost:4001/api/state

# Refresh cache
curl -X POST http://localhost:4001/api/state/refresh
```

## 📁 Project Structure

```
Prestine_car_wash_Project/
│
├── frontend/ (Port 3000)
│   ├── App.tsx                          # Main React app
│   ├── components/
│   │   ├── AutoStreamingRunner.tsx     # Gemini connection
│   │   ├── Header.tsx                  # UI header
│   │   └── demo/
│   │       └── streaming-console/      # Transcription display
│   ├── llm/
│   │   ├── hooks/
│   │   │   └── useLiveAPI.ts          # Gemini hook + tool handler
│   │   └── lib/
│   │       ├── GenAILiveClient.ts     # WebSocket client
│   │       └── state.ts               # Zustand stores
│   ├── stt/                            # Speech-to-Text
│   │   └── lib/AudioRecorder.ts
│   ├── tts/                            # Text-to-Speech
│   │   └── lib/AudioStreamer.ts
│   ├── lib/
│   │   ├── api/
│   │   │   └── backend-api.ts         # Backend API client
│   │   ├── tools/
│   │   │   └── customer-support.ts    # Function declarations
│   │   └── prompts/
│   │       ├── system-prompt.ts       # AI instructions
│   │       └── knowledge-base.json    # Pricing data
│   └── .env                            # API keys
│
├── backend/ (Port 4001)
│   ├── src/
│   │   ├── server.js                  # Express app entry
│   │   ├── routes/                    # API routing
│   │   ├── controllers/               # Request handlers
│   │   ├── services/                  # Business logic
│   │   ├── models/                    # Data models
│   │   ├── config/                    # Knowledge base
│   │   └── utils/                     # WebSocket utilities
│   ├── .env                           # Backend config
│   ├── package.json
│   └── README.md                      # Backend docs
│
├── ARCHITECTURE.md                     # Detailed architecture
├── README.md                          # This file
└── package.json                       # Frontend dependencies
```

## 🛠️ Technologies

### Frontend
- **React 19** - UI framework
- **TypeScript 5.8** - Type safety
- **Vite 6** - Build tool & dev server
- **Zustand 5** - State management
- **@google/genai 1.4** - Gemini Live API SDK
- **Web Audio API** - Audio processing
- **AudioWorklet** - Low-latency audio

### Backend
- **Node.js** - JavaScript runtime
- **Express.js 4** - Web framework
- **ws (WebSocket)** - Real-time communication
- **CORS** - Cross-origin support
- **In-memory Maps** - Fast data storage

### AI & Voice
- **Google Gemini 2.5 Flash** - AI model with native audio
- **32 Voice Options** - Multiple TTS voices (Zephyr, Puck, Charon, etc.)
- **Real-time Transcription** - Input/output speech-to-text

## 📚 Documentation

- [ARCHITECTURE.md](ARCHITECTURE.md) - Complete system architecture
- [backend/README.md](backend/README.md) - Backend API documentation

## 🔌 API Reference

### Backend Endpoints

#### Bookings
```http
POST   /api/bookings              # Create booking
GET    /api/bookings              # List bookings
GET    /api/bookings/:id          # Get booking by ID
PATCH  /api/bookings/:id/status   # Update status
DELETE /api/bookings/:id          # Delete booking
GET    /api/bookings/stats        # Get statistics
```

#### Complaints
```http
POST   /api/complaints            # Log complaint
GET    /api/complaints            # List complaints
GET    /api/complaints/:id        # Get complaint by ID
PATCH  /api/complaints/:id/status # Update status
GET    /api/complaints/stats      # Get statistics
```

#### State Management
```http
GET    /api/state                 # Get full state
POST   /api/state/refresh         # Clear cache
GET    /api/state/health          # Health check
```

### WebSocket Events

Connect to `ws://localhost:4001` to receive:
- `booking_created` - New booking notification
- `booking_updated` - Booking status changed
- `complaint_created` - New complaint logged
- `state_refreshed` - Cache cleared

## 🎯 Usage Examples

### Example Conversation (Sinhala)

**User:** "හෙලෝ, මට car wash එකක් ඕන"

**AI:** "ආයුබෝවන්! ඔබට mobile car wash service එකක් ඕනද? මට ඔබගේ නම කියන්න පුළුවන්ද?"

**User:** "මගේ නම සමන්"

**AI:** "හරි සමන්, ඔබගේ දුරකථන අංකය මොකක්ද?"

**User:** "ශුන්‍ය හත් හත්, එකක් දෙකක් තුනක්..."

*[Conversation continues, AI collects all required information]*

**AI triggers function call:** `book_car_wash(...)`

**Backend:** Creates booking → Returns ID: `BK1234567890ABC`

**AI:** "ඔබගේ booking confirm වුණා! Booking ID: BK1234567890ABC. අපි හෙට උදේ 10 ට ඔබගේ ස්ථානයට එන්නම්."

### Example API Call

```bash
# Create booking via API
curl -X POST http://localhost:4001/api/bookings \
  -H "Content-Type: application/json" \
  -d '{
    "customer_name": "Saman Perera",
    "customer_phone": "0771234567",
    "service_address": "123 Main St, Colombo",
    "preferred_date": "2025-01-15",
    "preferred_time": "10:00 AM",
    "package_type": "Standard",
    "service_name": "Wash + Vacuum",
    "vehicle_type": "carMiniVan",
    "total_price": 2500
  }'

# Response
{
  "success": true,
  "message": "Booking created successfully",
  "data": {
    "id": "BK1737467890ABC",
    "customer_name": "Saman Perera",
    ...
    "status": "pending"
  }
}
```

## 🔄 State Management

### Frontend State (Zustand)
- Conversation history
- UI settings (sidebar open/close)
- System prompt, model, voice config
- Tool declarations

### Backend State (In-Memory)
- All bookings (Map)
- All complaints (Map)
- Statistics (calculated on-demand)

### Cache Refresh

When backend restarts or state needs refresh:

```bash
curl -X POST http://localhost:4001/api/state/refresh
```

This:
1. Clears all bookings and complaints
2. Resets statistics to zero
3. Broadcasts `state_refreshed` to all WebSocket clients
4. Returns success message

**Note:** Data is lost! In production, use a database.

## 🚧 Development

### Frontend Development
```bash
npm run dev         # Start dev server (port 3000)
npm run build       # Build for production
npm run preview     # Preview production build
```

### Backend Development
```bash
cd backend
npm run dev         # Start with nodemon (auto-reload)
npm start           # Start production server
```

### Environment Variables

**Frontend (.env):**
```env
VITE_API_KEY=your_google_gemini_api_key
VITE_BACKEND_URL=http://localhost:4001
```

**Backend (.env):**
```env
PORT=4001
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

## 🐛 Troubleshooting

### Frontend can't connect to backend
- Check backend is running on port 4001
- Verify `VITE_BACKEND_URL=http://localhost:4001` in frontend `.env`
- Check CORS settings in backend `server.js`

### "Missing required environment variable: VITE_API_KEY"
- Ensure `.env` file exists in project root
- Restart Vite dev server after changing `.env`

### Microphone not working
- Allow microphone access in browser
- Check browser console for audio errors
- Ensure HTTPS (or localhost) for mic permissions

### Backend returns 404
- Verify backend server is running
- Check endpoint URL (should include `/api/`)
- Review backend logs for errors

## 📝 License

Apache-2.0

## 🤝 Contributing

Contributions welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests (if applicable)
5. Submit a pull request

## 📧 Support

For issues or questions, please create an issue in the repository.

---

**Built with ❤️ for Prestine Mobile Car Wash**
