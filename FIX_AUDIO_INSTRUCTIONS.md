# Fix Audio & Transcriptions - Step by Step

## Current Issue
- Node.js v24.8.0 is incompatible with naudiodon
- Audio capture and playback are disabled
- No audio = no transcriptions in frontend

## Solution: Install Node.js v20 LTS

### Step 1: Install nvm (Node Version Manager)
```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash

# Restart your terminal or run:
source ~/.bashrc  # or ~/.zshrc if using zsh
```

### Step 2: Install Node.js v20
```bash
nvm install 20
nvm use 20

# Verify
node --version  # Should show v20.x.x
```

### Step 3: Reinstall Dependencies
```bash
cd /Users/vichakshaviduranga/Documents/IDEA_8_ML_CarWash_Product/Prestine_car_wash_Project/backend

# Clean install
rm -rf node_modules package-lock.json
npm install
```

### Step 4: Re-enable AudioService

Edit `backend/src/services/init-services.js`:

**Around line 51-55, UNCOMMENT these lines:**
```javascript
// Change from:
// audioService.start();
console.log('⚠️  Audio service disabled (naudiodon compatibility issue)');

// To:
audioService.start();
console.log('🎵 Audio service started');
```

**Around line 76-77, UNCOMMENT these lines:**
```javascript
// Change from:
// audioService.stop();
// console.log('🎵 Audio service stopped');

// To:
audioService.stop();
console.log('🎵 Audio service stopped');
```

### Step 5: Start Backend
```bash
cd backend
npm run dev
```

### Step 6: Expected Output (When Call Goes ONGOING)
```
✅ Event: Call started - Creating new session
🤖 Gemini Live API connected and ready

🎵 Starting AudioService...

🎧 Available Audio Devices:
Input Devices: ['External Microphone', 'Built-in Microphone', ...]
Output Devices: ['External Headphones', 'Built-in Output', ...]

🎤 Starting audio capture...
   Device: External Microphone
   Sample Rate: 16000Hz
   Channels: 1
✅ Audio capture started

🔊 Starting audio playback...
   Device: External Headphones
   Sample Rate: 24000Hz
   Channels: 1
✅ Audio playback started
```

### Step 7: Test
1. Make a call
2. Speak into phone
3. You should:
   - Hear AI responses through headphone port
   - See transcriptions in frontend
   - Audio flows: Phone → Mic → Gemini → Headphones → Phone

## Troubleshooting

### If naudiodon still fails:
```bash
# Install portaudio
brew install portaudio

# Rebuild naudiodon
cd backend
npm rebuild naudiodon
```

### If Terminal doesn't have microphone access:
1. System Preferences → Security & Privacy → Microphone
2. Enable access for Terminal

### If devices aren't detected:
```bash
# Test device detection
node -e "const nad = require('naudiodon'); console.log(nad.getDevices());"
```

## Alternative: Use Node.js v18 LTS

If Node.js v20 doesn't work, try v18:
```bash
nvm install 18
nvm use 18
cd backend
rm -rf node_modules package-lock.json
npm install
```

## What's Working Now (Without Audio)

Current system works for:
- ✅ CallCatch integration
- ✅ Gemini connection
- ✅ Session management
- ✅ Tool calling (bookings, complaints)
- ✅ PDF generation

But NOT:
- ❌ Audio capture from phone
- ❌ Audio playback to phone
- ❌ Real-time transcriptions (needs audio)
