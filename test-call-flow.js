/**
 * Test Script - Simulates CallCatch Events
 * Run this to test the complete flow without a real phone call
 */

import { io } from 'socket.io-client';

const BACKEND_URL = 'http://localhost:4002';

async function simulateCall() {
  console.log('📞 Connecting to backend as test client...');

  const socket = io(BACKEND_URL);

  socket.on('connect', () => {
    console.log('✅ Connected to backend\n');

    // Step 1: Simulate incoming call
    console.log('1️⃣ Simulating INCOMING call...');
    socket.emit('test:call_event', { state: 'INCOMING', number: '+94771234567' });

    setTimeout(() => {
      // Step 2: Simulate call start
      console.log('\n2️⃣ Simulating call START (ONGOING)...');
      socket.emit('test:call_event', { state: 'ONGOING', number: '+94771234567' });

      setTimeout(() => {
        // Step 3: Simulate some transcriptions
        console.log('\n3️⃣ Simulating transcriptions...');
        console.log('   (In real scenario, Gemini would send these)');

        setTimeout(() => {
          // Step 4: Simulate call end
          console.log('\n4️⃣ Simulating call END...');
          socket.emit('test:call_event', { state: 'ENDED', number: '+94771234567' });

          setTimeout(() => {
            console.log('\n✅ Test complete! Check:');
            console.log('   - Frontend should have downloaded a PDF');
            console.log('   - Backend logs should show session lifecycle');
            console.log('   - Frontend should show "Call Inactive"\n');
            socket.disconnect();
            process.exit(0);
          }, 2000);
        }, 5000);
      }, 2000);
    }, 2000);
  });

  socket.on('transcription', (data) => {
    console.log(`   📝 Transcription received: [${data.role}] ${data.text}`);
  });

  socket.on('call_started', (data) => {
    console.log(`   ✅ Frontend received: call_started (Session: ${data.sessionId})`);
  });

  socket.on('call_ended', (data) => {
    console.log(`   ✅ Frontend received: call_ended (${data.transcriptionCount} transcriptions)`);
  });
}

simulateCall().catch(console.error);
