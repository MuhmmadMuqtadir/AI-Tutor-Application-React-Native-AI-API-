import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import {
  Text,
  TextInput,
  Button,
  Card,
  Title,
  Paragraph,
  Surface,
  Chip,
  IconButton,
  ActivityIndicator,
} from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useProgress } from '../context/ProgressContext';
import AIService from '../services/AIService';
import VoiceService from '../services/VoiceService';
import NotificationService from '../services/NotificationService';

const TutorScreen = ({ route }) => {
  const { user } = useAuth();
  const { updateProgress } = useProgress();
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [conversation, setConversation] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState(route.params?.subject || '');
  const [sessionStartTime, setSessionStartTime] = useState(null);
  const scrollViewRef = useRef();

  const subjects = [
    'Mathematics', 'Physics', 'Chemistry', 'Biology', 'History',
    'Geography', 'Literature', 'Computer Science', 'Economics', 'Psychology'
  ];

  useEffect(() => {
    if (selectedSubject) {
      setSessionStartTime(Date.now());
    }
  }, [selectedSubject]);

  const handleAskQuestion = async () => {
    if (!question.trim()) return;

    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: question,
      timestamp: new Date().toISOString(),
    };

    setConversation(prev => [...prev, userMessage]);
    setQuestion('');
    setIsLoading(true);

    try {
      const response = await AIService.askQuestion(
        question,
        conversation.length > 0 ? conversation[conversation.length - 1].content : '',
        selectedSubject
      );

      const aiMessage = {
        id: Date.now() + 1,
        type: 'ai',
        content: response.answer,
        provider: response.provider,
        timestamp: new Date().toISOString(),
      };

      setConversation(prev => [...prev, aiMessage]);
      setAnswer(response.answer);

      // Show demo mode notification if using demo responses
      if (response.provider === 'demo') {
        Alert.alert(
          'Demo Mode',
          'You\'re using demo responses. Configure your API keys in Settings for real AI-powered responses.',
          [{ text: 'OK' }]
        );
      }

      // Auto-speak the response if voice is enabled
      if (user?.preferences?.voiceEnabled) {
        try {
          await VoiceService.speakText(response.answer);
        } catch (voiceError) {
          console.error('Voice error:', voiceError);
          // Don't show error to user for voice issues
        }
      }

      // Update progress
      if (selectedSubject && sessionStartTime) {
        try {
          const sessionDuration = Math.floor((Date.now() - sessionStartTime) / 1000 / 60);
          await updateProgress(selectedSubject, sessionDuration, [question]);
        } catch (progressError) {
          console.error('Progress update error:', progressError);
          // Don't show error to user for progress issues
        }
      }

    } catch (error) {
      console.error('AI Service error:', error);
      
      // Create error message for user
      const errorMessage = {
        id: Date.now() + 1,
        type: 'ai',
        content: `I'm sorry, I encountered an error while processing your question. Please try again or check your internet connection. If the problem persists, you can configure your API keys in Settings.`,
        provider: 'error',
        timestamp: new Date().toISOString(),
      };

      setConversation(prev => [...prev, errorMessage]);
      setAnswer(errorMessage.content);
      
      Alert.alert(
        'Error', 
        'Failed to get response from AI tutor. Please try again or check your API configuration in Settings.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleVoiceInput = async () => {
    if (isRecording) return;

    setIsRecording(true);
    try {
      const transcribedText = await VoiceService.handleVoiceInput();
      setQuestion(transcribedText);
    } catch (error) {
      Alert.alert('Error', 'Failed to record voice input. Please try again.');
    } finally {
      setIsRecording(false);
    }
  };

  const handleSpeakAnswer = async () => {
    if (!answer || isSpeaking) return;

    setIsSpeaking(true);
    try {
      await VoiceService.speakText(answer);
    } catch (error) {
      Alert.alert('Error', 'Failed to speak the answer.');
    } finally {
      setIsSpeaking(false);
    }
  };

  const handleCreateFlashcard = async () => {
    if (!answer) return;

    try {
      const flashcardData = await AIService.generateFlashcards(selectedSubject || 'General', 'Current Topic', 1);
      if (flashcardData.flashcards && flashcardData.flashcards.length > 0) {
        const card = flashcardData.flashcards[0];
        // You can add this to your flashcard system
        Alert.alert('Flashcard Created', 'A flashcard has been created from this conversation!');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to create flashcard.');
    }
  };

  const handleGenerateQuiz = async () => {
    if (!selectedSubject) {
      Alert.alert('Error', 'Please select a subject first.');
      return;
    }

    try {
      const quizData = await AIService.generateQuiz(selectedSubject, 'Current Topic', 'medium', 5);
      // Navigate to quiz screen with the generated quiz
      Alert.alert('Quiz Generated', 'A quiz has been created based on your current subject!');
    } catch (error) {
      Alert.alert('Error', 'Failed to generate quiz.');
    }
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Header */}
      <LinearGradient
        colors={['#6366f1', '#8b5cf6']}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <Title style={styles.headerTitle}>AI Tutor</Title>
          <Paragraph style={styles.headerSubtitle}>
            Ask me anything about {selectedSubject || 'any subject'}
          </Paragraph>
          <Surface style={styles.demoIndicator}>
            <Text style={styles.demoText}>Demo Mode</Text>
          </Surface>
        </View>
      </LinearGradient>

      {/* Subject Selection */}
      <View style={styles.subjectSection}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {subjects.map((subject) => (
            <Chip
              key={subject}
              selected={selectedSubject === subject}
              onPress={() => setSelectedSubject(subject)}
              style={styles.subjectChip}
              mode={selectedSubject === subject ? 'flat' : 'outlined'}
            >
              {subject}
            </Chip>
          ))}
        </ScrollView>
      </View>

      {/* Conversation */}
      <ScrollView
        ref={scrollViewRef}
        style={styles.conversationContainer}
        contentContainerStyle={styles.conversationContent}
        onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
      >
        {conversation.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="chatbubbles" size={64} color="#9ca3af" />
            <Title style={styles.emptyTitle}>Start a conversation</Title>
            <Paragraph style={styles.emptySubtitle}>
              Ask your AI tutor any question about {selectedSubject || 'any subject'}
            </Paragraph>
          </View>
        ) : (
          conversation.map((message) => (
            <View
              key={message.id}
              style={[
                styles.messageContainer,
                message.type === 'user' ? styles.userMessage : styles.aiMessage,
              ]}
            >
              <Surface style={[
                styles.messageBubble,
                message.type === 'user' ? styles.userBubble : styles.aiBubble,
              ]}>
                <Text style={styles.messageText}>{message.content}</Text>
                <View style={styles.messageFooter}>
                  <Text style={styles.messageTime}>
                    {formatTime(message.timestamp)}
                  </Text>
                  {message.type === 'ai' && message.provider && (
                    <Chip size="small" style={styles.providerChip}>
                      {message.provider}
                    </Chip>
                  )}
                </View>
              </Surface>
            </View>
          ))
        )}

        {isLoading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#6366f1" />
            <Text style={styles.loadingText}>AI is thinking...</Text>
          </View>
        )}
      </ScrollView>

      {/* Input Section */}
      <View style={styles.inputSection}>
        <View style={styles.inputContainer}>
          <TextInput
            value={question}
            onChangeText={setQuestion}
            placeholder="Ask your AI tutor..."
            mode="outlined"
            style={styles.textInput}
            multiline
            maxLength={500}
            right={
              <TextInput.Icon
                icon="microphone"
                onPress={handleVoiceInput}
                disabled={isRecording}
                color={isRecording ? '#ef4444' : '#6366f1'}
              />
            }
          />
          <Button
            mode="contained"
            onPress={handleAskQuestion}
            disabled={!question.trim() || isLoading}
            loading={isLoading}
            style={styles.sendButton}
          >
            Send
          </Button>
        </View>

        {/* Action Buttons */}
        {answer && (
          <View style={styles.actionButtons}>
            <Button
              mode="outlined"
              onPress={handleSpeakAnswer}
              disabled={isSpeaking}
              icon="volume-high"
              style={styles.actionButton}
            >
              {isSpeaking ? 'Speaking...' : 'Speak'}
            </Button>
            <Button
              mode="outlined"
              onPress={handleCreateFlashcard}
              icon="card"
              style={styles.actionButton}
            >
              Save as Flashcard
            </Button>
            <Button
              mode="outlined"
              onPress={handleGenerateQuiz}
              icon="help-circle"
              style={styles.actionButton}
            >
              Generate Quiz
            </Button>
          </View>
        )}
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  headerContent: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 4,
  },
  headerSubtitle: {
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
  },
  demoIndicator: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 4,
    marginTop: 8,
  },
  demoText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  subjectSection: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  subjectChip: {
    marginRight: 8,
  },
  conversationContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  conversationContent: {
    paddingVertical: 20,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#6b7280',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    color: '#9ca3af',
    textAlign: 'center',
    paddingHorizontal: 40,
  },
  messageContainer: {
    marginBottom: 16,
  },
  userMessage: {
    alignItems: 'flex-end',
  },
  aiMessage: {
    alignItems: 'flex-start',
  },
  messageBubble: {
    maxWidth: '80%',
    padding: 16,
    borderRadius: 16,
  },
  userBubble: {
    backgroundColor: '#6366f1',
    borderBottomRightRadius: 4,
  },
  aiBubble: {
    backgroundColor: 'white',
    borderBottomLeftRadius: 4,
    elevation: 1,
  },
  messageText: {
    fontSize: 16,
    lineHeight: 22,
    color: '#1f2937',
  },
  messageFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  messageTime: {
    fontSize: 12,
    color: '#6b7280',
  },
  providerChip: {
    marginLeft: 8,
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  loadingText: {
    marginTop: 8,
    color: '#6b7280',
  },
  inputSection: {
    padding: 20,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginBottom: 12,
  },
  textInput: {
    flex: 1,
    marginRight: 12,
    maxHeight: 100,
  },
  sendButton: {
    borderRadius: 8,
    paddingHorizontal: 16,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    flex: 1,
    marginHorizontal: 4,
  },
});

export default TutorScreen;
