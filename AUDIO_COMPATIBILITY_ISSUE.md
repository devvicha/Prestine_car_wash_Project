# Audio Compatibility Issue & Solutions

## 🔴 Issue: naudiodon Segmentation Fault

**Problem:**
The `naudiodon` native audio library (v2.3.6) crashes with a segmentation fault (SIGSEGV) when running on Node.js v24.8.0.

**Error:**
```
PID 76652 received SIGSEGV for address: 0x0
naudiodon.node _ZN10streampunk10getDevicesEP10napi_env__P20napi_callback_info__ + 56
```

**Root Cause:**
- Node.js v24.8.0 is very new (not yet LTS)
- Native modules like naudiodon require native code compilation
- naudiodon hasn't been updated for Node.js v24 compatibility yet
- Native module ABI (Application Binary Interface) changes between Node versions

## ✅ Current Status

**What's Working:**
- ✅ Backend server running successfully
- ✅ CallCatch integration working
- ✅ Gemini Live API connection working
- ✅ Frontend receiving transcriptions
- ✅ Session management working
- ✅ Tool calling (bookings, complaints) working
- ✅ PDF generation working

**What's Temporarily Disabled:**
- ❌ Audio capture from external microphone
- ❌ Audio playback to external headphones

**Temporary Fix Applied:**
AudioService has been disabled in [init-services.js](backend/src/services/init-services.js:59-62) to prevent crashes while maintaining all other functionality.

## 🔧 Solutions (Choose One)

### Solution 1: Downgrade to Node.js v20 LTS (Recommended)

Node.js v20 is the current LTS (Long Term Support) version with better native module compatibility.

**Steps:**

1. **Install Node.js v20 using nvm (Node Version Manager):**
   ```bash
   # Install nvm if you don't have it
   curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash

   # Install Node.js v20 LTS
   nvm install 20
   nvm use 20

   # Verify version
   node --version  # Should show v20.x.x
   ```

2. **Reinstall dependencies:**
   ```bash
   cd backend
   rm -rf node_modules package-lock.json
   npm install
   ```

3. **Re-enable AudioService:**
   In `backend/src/services/init-services.js`:
   ```javascript
   // Uncomment these lines:
   audioService.start();
   console.log('🎵 Audio service started');

   // And on call_ended:
   audioService.stop();
   console.log('🎵 Audio service stopped');
   ```

4. **Test:**
   ```bash
   npm run dev
   ```

### Solution 2: Try Alternative Audio Libraries

If you prefer to stay on Node.js v24, try these alternatives:

#### Option A: node-speaker + mic (Pure JavaScript)
```bash
npm install speaker mic
```

Pros: No native compilation issues
Cons: May have higher latency

#### Option B: Web Audio API via Puppeteer
Use browser's Web Audio API through headless browser
Cons: More complex, higher overhead

#### Option C: portaudio (naudiodon's underlying library)
Try compiling from source with latest patches

### Solution 3: Wait for naudiodon Update

Monitor the naudiodon repository:
- GitHub: https://github.com/Streampunk/naudiodon
- Check for Node.js v24 compatibility updates
- Currently on v2.3.6 (May 2021)

## 🎯 Recommended Path Forward

### For Production Use:
**Use Node.js v20 LTS** - This is the most stable and recommended approach for production systems.

### For Development/Testing Without Audio:
Current setup works fine! You can:
- Test Gemini API integration
- Test tool calling (bookings, complaints)
- Test transcription flow
- Test PDF generation
- Send audio manually via Gemini API if needed

## 📝 Manual Audio Testing

While audio hardware is disabled, you can still test Gemini's audio capabilities:

### Send Text to Gemini (Get Audio Response):
```javascript
// In GeminiLiveService.js, add this method:
sendText(text) {
  if (!this.session || !this.connected) return;

  this.session.send({
    client_content: {
      turns: [{
        parts: [{ text }]
      }]
    }
  });
}
```

### Receive Audio from Gemini:
The system already handles this - audio responses come through the `audioOut` event.

## 🔍 Verifying Audio Device Access

Once you have Node.js v20, verify audio access:

```bash
node -e "const nad = require('naudiodon'); console.log(nad.getDevices());"
```

Expected output:
```javascript
[
  {
    id: 0,
    name: 'External Microphone',
    maxInputChannels: 1,
    maxOutputChannels: 0,
    ...
  },
  {
    id: 1,
    name: 'External Headphones',
    maxInputChannels: 0,
    maxOutputChannels: 2,
    ...
  }
]
```

## 📊 System Architecture (Current State)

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
                   │
           ┌───────▼───────────────────────────────┐
           │         Backend (Port 4002)           │
           │                                       │
           │  ✅ CallCatchClient                   │
           │  ✅ SessionService                    │
           │  ✅ GeminiLiveService                 │
           │  ⚠️  AudioService (DISABLED)         │
           │  ✅ BookingService                    │
           │  ✅ ComplaintService                  │
           └───────┬───────────────────────────────┘
                   │
                   │ Socket.IO
                   │
           ┌───────▼──────────────────┐
           │   Frontend (Port 3000)   │
           │                          │
           │  ✅ Real-time transcriptions │
           │  ✅ PDF generation       │
           │  ✅ Call state display   │
           └──────────────────────────┘
```

## 🐛 Debugging naudiodon Issues

If you encounter issues even on Node.js v20:

1. **Check system permissions:**
   ```bash
   # macOS - Grant Terminal microphone access
   System Preferences → Security & Privacy → Microphone
   ```

2. **Rebuild native modules:**
   ```bash
   npm rebuild naudiodon
   ```

3. **Check for portaudio:**
   ```bash
   # macOS
   brew install portaudio
   ```

4. **Verbose build:**
   ```bash
   npm install naudiodon --verbose
   ```

## 📚 Additional Resources

- [naudiodon GitHub](https://github.com/Streampunk/naudiodon)
- [Node.js Native Addons](https://nodejs.org/api/addons.html)
- [Node.js Release Schedule](https://github.com/nodejs/release#release-schedule)
- [nvm Documentation](https://github.com/nvm-sh/nvm)

## 🎬 Next Steps

1. **Choose a solution** (Recommendation: Node.js v20 LTS)
2. **Implement the solution**
3. **Test audio device detection**
4. **Re-enable AudioService**
5. **Test complete call flow**

## 📞 Support

If you continue to have issues:
1. Check naudiodon version compatibility
2. Verify Node.js version
3. Check system audio permissions
4. Try alternative audio libraries
5. Consider containerization (Docker) with specific Node version
