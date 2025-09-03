import { Audio } from 'expo-av';
import * as Speech from 'expo-speech';
import * as SecureStore from 'expo-secure-store';

class VoiceService {
  constructor() {
    this.recording = null;
    this.sound = null;
    this.isRecording = false;
    this.isSpeaking = false;
    this.voiceEnabled = true;
    this.loadSettings();
  }

  async loadSettings() {
    try {
      const voiceEnabled = await SecureStore.getItemAsync('voice_enabled');
      this.voiceEnabled = voiceEnabled !== 'false';
    } catch (error) {
      console.error('Error loading voice settings:', error);
    }
  }

  async setVoiceEnabled(enabled) {
    try {
      this.voiceEnabled = enabled;
      await SecureStore.setItemAsync('voice_enabled', enabled.toString());
    } catch (error) {
      console.error('Error setting voice enabled:', error);
    }
  }

  async requestPermissions() {
    try {
      const { status } = await Audio.requestPermissionsAsync();
      return status === 'granted';
    } catch (error) {
      console.error('Error requesting audio permissions:', error);
      return false;
    }
  }

  async startRecording() {
    try {
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) {
        throw new Error('Audio permission not granted');
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );

      this.recording = recording;
      this.isRecording = true;

      return recording;
    } catch (error) {
      console.error('Error starting recording:', error);
      throw error;
    }
  }

  async stopRecording() {
    try {
      if (!this.recording) {
        throw new Error('No recording in progress');
      }

      await this.recording.stopAndUnloadAsync();
      const uri = this.recording.getURI();
      
      this.isRecording = false;
      this.recording = null;

      return uri;
    } catch (error) {
      console.error('Error stopping recording:', error);
      throw error;
    }
  }

  async transcribeAudio(audioUri) {
    try {
      // For a real app, you would integrate with a speech-to-text service
      // like Google Speech-to-Text, Azure Speech Services, or OpenAI Whisper
      
      // This is a mock implementation - replace with actual STT service
      const mockTranscription = await this.mockTranscription(audioUri);
      return mockTranscription;
    } catch (error) {
      console.error('Error transcribing audio:', error);
      throw error;
    }
  }

  async mockTranscription(audioUri) {
    // Simulate transcription delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Return a mock transcription
    const mockPhrases = [
      "Can you explain calculus?",
      "What is the derivative of x squared?",
      "How do I solve this equation?",
      "Can you help me with this problem?",
      "What does this formula mean?",
      "I don't understand this concept",
      "Can you give me an example?",
      "What's the next step?",
    ];
    
    return mockPhrases[Math.floor(Math.random() * mockPhrases.length)];
  }

  async speakText(text, options = {}) {
    if (!this.voiceEnabled) {
      return;
    }

    try {
      const defaultOptions = {
        language: 'en-US',
        pitch: 1.0,
        rate: 0.9,
        volume: 1.0,
        onDone: () => {
          this.isSpeaking = false;
        },
        onError: (error) => {
          console.error('Speech error:', error);
          this.isSpeaking = false;
        },
      };

      const speechOptions = { ...defaultOptions, ...options };
      
      this.isSpeaking = true;
      await Speech.speak(text, speechOptions);
    } catch (error) {
      console.error('Error speaking text:', error);
      this.isSpeaking = false;
    }
  }

  async stopSpeaking() {
    try {
      await Speech.stop();
      this.isSpeaking = false;
    } catch (error) {
      console.error('Error stopping speech:', error);
    }
  }

  async playAudio(audioUri) {
    try {
      const { sound } = await Audio.Sound.createAsync({ uri: audioUri });
      this.sound = sound;
      
      await sound.playAsync();
      
      sound.setOnPlaybackStatusUpdate((status) => {
        if (status.didJustFinish) {
          this.sound = null;
        }
      });
    } catch (error) {
      console.error('Error playing audio:', error);
      throw error;
    }
  }

  async stopAudio() {
    try {
      if (this.sound) {
        await this.sound.stopAsync();
        await this.sound.unloadAsync();
        this.sound = null;
      }
    } catch (error) {
      console.error('Error stopping audio:', error);
    }
  }

  isCurrentlyRecording() {
    return this.isRecording;
  }

  isCurrentlySpeaking() {
    return this.isSpeaking;
  }

  getVoiceEnabled() {
    return this.voiceEnabled;
  }

  // Utility method to convert text to speech and play it
  async speakAndPlay(text, options = {}) {
    if (!this.voiceEnabled) {
      return;
    }

    try {
      await this.speakText(text, options);
    } catch (error) {
      console.error('Error in speak and play:', error);
    }
  }

  // Method to handle voice input and return transcribed text
  async handleVoiceInput() {
    try {
      const recording = await this.startRecording();
      
      // Return a promise that resolves when recording stops
      return new Promise((resolve, reject) => {
        const checkRecording = setInterval(async () => {
          if (!this.isRecording) {
            clearInterval(checkRecording);
            try {
              const audioUri = await this.stopRecording();
              const transcription = await this.transcribeAudio(audioUri);
              resolve(transcription);
            } catch (error) {
              reject(error);
            }
          }
        }, 100);
      });
    } catch (error) {
      console.error('Error handling voice input:', error);
      throw error;
    }
  }
}

export default new VoiceService();
