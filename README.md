# AI-Powered Personal Tutor App

A comprehensive React Native/Expo application that provides AI-powered tutoring with ChatGPT and Gemini integration, voice input/output capabilities, progress tracking, flashcards, quizzes, and personalized learning recommendations.

## Features

### AI Integration
- ChatGPT & Gemini Support
- Intelligent Tutoring
- Quiz Generation
- Flashcard Creation
- Learning Recommendations

### Voice Features
- Speech-to-Text
- Text-to-Speech
- Voice Controls
- Audio Recording

### Progress Tracking
- Study Analytics
- Subject Progress
- Visual Charts
- Streak Tracking
- Quiz Performance

### Learning Tools
- Interactive Flashcards
- AI-Generated Quizzes
- Subject Organization
- Difficulty Levels

### Smart Notifications
- Study Reminders
- Flashcard Reviews
- Streak Notifications
- Achievement Alerts

## Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Expo CLI

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm start
```

3. Run on device/simulator:
```bash
# For iOS
npm run ios

# For Android
npm run android

# For web
npm run web
```

### API Configuration

1. Get API Keys:
   - OpenAI API Key for ChatGPT
   - Google AI Studio for Gemini

2. Configure in App:
   - Go to Settings
   - Tap "API Keys"
   - Enter your API keys

## Project Structure

```
src/
├── components/          # Reusable UI components
├── context/            # React Context providers
├── screens/            # Main app screens
├── services/           # External service integrations
├── utils/              # Utility functions
├── hooks/              # Custom React hooks
└── types/              # TypeScript definitions
```

## Features in Detail

### AI Tutor Integration
- Real-time conversation with AI tutors
- Context-aware responses
- Support for both ChatGPT and Gemini APIs
- Automatic progress tracking

### Voice Functionality
- High-quality speech-to-text conversion
- Natural text-to-speech for AI responses
- Voice command support
- Audio recording and playback

### Progress Analytics
- Comprehensive study time tracking
- Subject-specific progress monitoring
- Visual progress charts and graphs
- Learning streak tracking

### Flashcard System
- Create custom flashcards
- AI-generated flashcards
- Difficulty rating and spaced repetition
- Subject-based organization

### Quiz System
- AI-generated quizzes
- Detailed explanations
- Performance tracking
- Subject-specific generation

## Security & Privacy

- All data stored locally on device
- Encrypted API key storage
- No personal data sent to external servers
- Complete user control over data

## Built with

- React Native with Expo
- React Navigation
- React Native Paper
- Expo SQLite
- OpenAI ChatGPT API
- Google Gemini API
- Expo AV & Speech
- React Native Chart Kit

---

**Built with ❤️ using React Native and Expo**
