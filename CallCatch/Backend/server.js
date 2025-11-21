const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");
const { spawn } = require("child_process");
const path = require("path");

const app = express();
app.use(cors({ origin: "*" }));
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" },
});

// Simple health check
app.get("/", (req, res) => {
  res.json({ status: "ok" });
});

// Optional: manual trigger (for testing from Postman)
app.post("/call-event", (req, res) => {
  const { state, number } = req.body || {};
  console.log("Manual call event:", state, number);
  io.emit("call-event", { state, number: number || "" });
  res.json({ ok: true });
});

// ===== ADB LOGCAT LISTENER =====

// Use adb from system PATH (installed via Homebrew on macOS)
// On Windows, you would need to specify the full path to adb.exe
const adbPath = "adb";

// Track the last call state to prevent duplicate events
let lastCallState = null;
let lastPhoneNumber = null;
let lastEventTime = 0;
const DEBOUNCE_MS = 2000; // Ignore duplicate events within 2 seconds

function startAdbListener() {
  console.log("Starting adb logcat listener...");

  // Clear logcat buffer first to avoid processing old events
  const clearCmd = spawn(adbPath, ["logcat", "-c"]);

  clearCmd.on("close", () => {
    console.log("Logcat buffer cleared. Monitoring for NEW call events only...");
    // Now start reading only NEW logs
    const adbReader = spawn(adbPath, ["logcat", "-v", "time"]);

    adbReader.stdout.on("data", (data) => {
      const text = data.toString();
      const lines = text.split("\n");

      for (const line of lines) {
        if (!line.trim()) continue;

        let detectedState = null;
        let phoneNumber = null;

        // Extract phone number if present
        const numberMatch = line.match(/\+?\d{10,15}/);
        if (numberMatch) {
          phoneNumber = numberMatch[0].replace(/[^\d+]/g, '');
        }

        // Detect call states with multiple patterns for different Android versions/manufacturers
        // INCOMING - phone ringing
        if (line.match(/\bCALL_STATE_RINGING\b/i) || 
            line.match(/TelephonyManager.*state.*RINGING/i) ||
            line.match(/state=RINGING/i)) {
          detectedState = "INCOMING";
        }
        // ONGOING - call answered/active
        else if (line.match(/\bCALL_STATE_OFFHOOK\b/i) || 
                 line.match(/TelephonyManager.*state.*OFFHOOK/i) ||
                 line.match(/state=OFFHOOK/i) ||
                 line.match(/state=ACTIVE/i)) {
          detectedState = "ONGOING";
        }
        // ENDED - call disconnected
        else if (line.match(/\bCALL_STATE_IDLE\b/i) || 
                 line.match(/TelephonyManager.*state.*IDLE/i) ||
                 line.match(/state=IDLE/i)) {
          // Only mark as ENDED if we were previously in a call
          if (lastCallState === "INCOMING" || lastCallState === "ONGOING") {
            detectedState = "ENDED";
          }
        }

        // Only emit if state actually changed AND enough time has passed (debounce)
        const now = Date.now();
        if (detectedState && 
            (detectedState !== lastCallState || now - lastEventTime > DEBOUNCE_MS)) {
          
          // Skip if same state within debounce period
          if (detectedState === lastCallState && now - lastEventTime < DEBOUNCE_MS) {
            continue;
          }

          lastCallState = detectedState;
          lastEventTime = now;
          
          if (phoneNumber) {
            lastPhoneNumber = phoneNumber;
          }

          // Clean console output
          if (detectedState === "INCOMING") {
            console.log("📞 Incoming call" + (lastPhoneNumber ? ` from ${lastPhoneNumber}` : ""));
          } else if (detectedState === "ONGOING") {
            console.log("📲 Call in progress");
          } else if (detectedState === "ENDED") {
            console.log("✅ Call ended");
          }

          io.emit("call-event", {
            state: detectedState,
            number: lastPhoneNumber || ""
          });

          // Reset state after ENDED
          if (detectedState === "ENDED") {
            setTimeout(() => {
              lastCallState = null;
              lastPhoneNumber = null;
            }, 3000);
          }
        }
      }
    });

    adbReader.stderr.on("data", (data) => {
      console.error("ADB error:", data.toString());
    });

    adbReader.on("close", (code) => {
      console.log("adb logcat exited - restarting in 3s...");
      setTimeout(startAdbListener, 3000);
    });
  });
}

startAdbListener();

// ===== START HTTP + SOCKET.IO SERVER =====
const PORT = 4001;
server.listen(PORT, () => {
  console.log(`Call listener server on http://localhost:${PORT}`);
});
