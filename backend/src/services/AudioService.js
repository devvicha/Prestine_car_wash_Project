/**
 * Audio Service - Handles external microphone input and speaker output
 * Uses naudiodon to capture from "External Microphone" and play to "External Headphones"
 */

import naudiodon from 'naudiodon';
import EventEmitter from 'events';
import geminiLiveService from './GeminiLiveService.js';

class AudioService extends EventEmitter {
  constructor() {
    super();
    this.audioInput = null;
    this.audioOutput = null;
    this.isRecording = false;
    this.isPlaying = false;

    // Audio configuration
    this.INPUT_SAMPLE_RATE = 16000;  // Gemini requires 16kHz for input
    this.OUTPUT_SAMPLE_RATE = 24000; // Gemini outputs 24kHz
    this.CHANNELS = 1; // Mono
  }

  /**
   * List available audio devices
   */
  listDevices() {
    try {
      const devices = naudiodon.getDevices();
      console.log('\n🎧 Available Audio Devices:');
      console.log('Input Devices:', devices.filter(d => d.maxInputChannels > 0).map(d => d.name));
      console.log('Output Devices:', devices.filter(d => d.maxOutputChannels > 0).map(d => d.name));
      return devices;
    } catch (error) {
      console.error('❌ Error listing devices:', error);
      return [];
    }
  }

  /**
   * Find device by name pattern
   */
  findDevice(namePattern, isInput = true) {
    const devices = naudiodon.getDevices();
    const filtered = devices.filter(d => {
      const matchesName = d.name.toLowerCase().includes(namePattern.toLowerCase());
      const hasCorrectChannels = isInput ? d.maxInputChannels > 0 : d.maxOutputChannels > 0;
      return matchesName && hasCorrectChannels;
    });

    if (filtered.length > 0) {
      console.log(`✅ Found ${isInput ? 'input' : 'output'} device: ${filtered[0].name} (ID: ${filtered[0].id})`);
      return filtered[0];
    }

    console.warn(`⚠️  No ${isInput ? 'input' : 'output'} device found matching: ${namePattern}`);
    return null;
  }

  /**
   * Start capturing audio from external microphone
   */
  startCapture() {
    if (this.isRecording) {
      console.log('⚠️  Already recording');
      return;
    }

    try {
      // Find external microphone
      const inputDevice = this.findDevice('external microphone', true) ||
                         this.findDevice('microphone', true);

      if (!inputDevice) {
        throw new Error('External microphone not found');
      }

      console.log('\n🎤 Starting audio capture...');
      console.log(`   Device: ${inputDevice.name}`);
      console.log(`   Sample Rate: ${this.INPUT_SAMPLE_RATE}Hz`);
      console.log(`   Channels: ${this.CHANNELS}`);

      // Create audio input stream
      this.audioInput = new naudiodon.AudioIO({
        inOptions: {
          channelCount: this.CHANNELS,
          sampleFormat: naudiodon.SampleFormat16Bit,
          sampleRate: this.INPUT_SAMPLE_RATE,
          deviceId: inputDevice.id,
          closeOnError: false
        }
      });

      // Handle audio data
      this.audioInput.on('data', (buffer) => {
        if (geminiLiveService.isConnected()) {
          // Convert buffer to base64 for Gemini
          const base64Audio = buffer.toString('base64');
          geminiLiveService.sendAudio(base64Audio);
        }
      });

      this.audioInput.on('error', (error) => {
        console.error('❌ Audio input error:', error);
        this.stopCapture();
      });

      // Start the stream
      this.audioInput.start();
      this.isRecording = true;
      console.log('✅ Audio capture started');

      this.emit('captureStarted');

    } catch (error) {
      console.error('❌ Failed to start audio capture:', error);
      this.emit('error', error);
    }
  }

  /**
   * Stop capturing audio
   */
  stopCapture() {
    if (!this.isRecording) {
      return;
    }

    try {
      console.log('🛑 Stopping audio capture...');
      if (this.audioInput) {
        this.audioInput.quit();
        this.audioInput = null;
      }
      this.isRecording = false;
      console.log('✅ Audio capture stopped');
      this.emit('captureStopped');
    } catch (error) {
      console.error('❌ Error stopping capture:', error);
    }
  }

  /**
   * Start playing audio to external headphones
   */
  startPlayback() {
    if (this.isPlaying) {
      console.log('⚠️  Already playing');
      return;
    }

    try {
      // Find external headphones
      const outputDevice = this.findDevice('external headphones', false) ||
                          this.findDevice('headphones', false);

      if (!outputDevice) {
        throw new Error('External headphones not found');
      }

      console.log('\n🔊 Starting audio playback...');
      console.log(`   Device: ${outputDevice.name}`);
      console.log(`   Sample Rate: ${this.OUTPUT_SAMPLE_RATE}Hz`);
      console.log(`   Channels: ${this.CHANNELS}`);

      // Create audio output stream
      this.audioOutput = new naudiodon.AudioIO({
        outOptions: {
          channelCount: this.CHANNELS,
          sampleFormat: naudiodon.SampleFormat16Bit,
          sampleRate: this.OUTPUT_SAMPLE_RATE,
          deviceId: outputDevice.id,
          closeOnError: false
        }
      });

      this.audioOutput.on('error', (error) => {
        console.error('❌ Audio output error:', error);
        this.stopPlayback();
      });

      // Listen for audio from Gemini
      geminiLiveService.on('audioOut', (audioData) => {
        this.playAudio(audioData);
      });

      this.audioOutput.start();
      this.isPlaying = true;
      console.log('✅ Audio playback started');

      this.emit('playbackStarted');

    } catch (error) {
      console.error('❌ Failed to start audio playback:', error);
      this.emit('error', error);
    }
  }

  /**
   * Play audio buffer through external headphones
   */
  playAudio(audioData) {
    if (!this.audioOutput || !this.isPlaying) {
      return;
    }

    try {
      // Convert base64 to buffer if needed
      const buffer = typeof audioData === 'string'
        ? Buffer.from(audioData, 'base64')
        : audioData;

      // Write to audio output
      this.audioOutput.write(buffer);
    } catch (error) {
      console.error('❌ Error playing audio:', error);
    }
  }

  /**
   * Stop audio playback
   */
  stopPlayback() {
    if (!this.isPlaying) {
      return;
    }

    try {
      console.log('🛑 Stopping audio playback...');
      if (this.audioOutput) {
        this.audioOutput.quit();
        this.audioOutput = null;
      }
      this.isPlaying = false;
      console.log('✅ Audio playback stopped');
      this.emit('playbackStopped');
    } catch (error) {
      console.error('❌ Error stopping playback:', error);
    }
  }

  /**
   * Start both capture and playback
   */
  start() {
    console.log('\n🎵 Starting AudioService...');
    this.listDevices(); // Show available devices
    this.startCapture();
    this.startPlayback();
  }

  /**
   * Stop both capture and playback
   */
  stop() {
    console.log('\n🎵 Stopping AudioService...');
    this.stopCapture();
    this.stopPlayback();
  }

  /**
   * Get current status
   */
  getStatus() {
    return {
      recording: this.isRecording,
      playing: this.isPlaying
    };
  }
}

// Singleton instance
const audioService = new AudioService();

export default audioService;
