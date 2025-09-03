import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import {
  Text,
  TextInput,
  Button,
  Card,
  Title,
  Paragraph,
  Surface,
} from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';

const LoginScreen = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();

  const handleLogin = async () => {
    if (!email || !password) {
      setError('Please enter both email and password');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const result = await login(email, password);
      if (!result.success) {
        setError(result.error || 'Login failed');
      }
    } catch (error) {
      setError('An error occurred during login');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setEmail('demo@example.com');
    setPassword('demo123');
    await handleLogin();
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <LinearGradient
          colors={['#6366f1', '#8b5cf6', '#a855f7']}
          style={styles.gradient}
        >
          <View style={styles.header}>
            <Ionicons name="school" size={80} color="white" />
            <Title style={styles.title}>AI Personal Tutor</Title>
            <Paragraph style={styles.subtitle}>
              Your intelligent learning companion
            </Paragraph>
          </View>
        </LinearGradient>

        <View style={styles.content}>
          <Card style={styles.card}>
            <Card.Content>
              <Title style={styles.cardTitle}>Welcome Back</Title>
              <Paragraph style={styles.cardSubtitle}>
                Sign in to continue your learning journey
              </Paragraph>

              {error ? (
                <Surface style={styles.errorContainer}>
                  <Text style={styles.errorText}>{error}</Text>
                </Surface>
              ) : null}

              <TextInput
                label="Email"
                value={email}
                onChangeText={setEmail}
                mode="outlined"
                style={styles.input}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />

              <TextInput
                label="Password"
                value={password}
                onChangeText={setPassword}
                mode="outlined"
                style={styles.input}
                secureTextEntry
                autoCapitalize="none"
              />

              <Button
                mode="contained"
                onPress={handleLogin}
                style={styles.loginButton}
                loading={isLoading}
                disabled={isLoading}
              >
                Sign In
              </Button>

              <Button
                mode="outlined"
                onPress={handleDemoLogin}
                style={styles.demoButton}
                disabled={isLoading}
              >
                Try Demo Mode
              </Button>
            </Card.Content>
          </Card>

          <View style={styles.features}>
            <Title style={styles.featuresTitle}>What you'll get:</Title>
            
            <View style={styles.featureItem}>
              <Ionicons name="chatbubbles" size={24} color="#6366f1" />
              <Text style={styles.featureText}>AI-powered tutoring with ChatGPT & Gemini</Text>
            </View>
            
            <View style={styles.featureItem}>
              <Ionicons name="mic" size={24} color="#6366f1" />
              <Text style={styles.featureText}>Voice input & text-to-speech output</Text>
            </View>
            
            <View style={styles.featureItem}>
              <Ionicons name="analytics" size={24} color="#6366f1" />
              <Text style={styles.featureText}>Track progress & personalized learning paths</Text>
            </View>
            
            <View style={styles.featureItem}>
              <Ionicons name="card" size={24} color="#6366f1" />
              <Text style={styles.featureText}>Create flashcards & quizzes</Text>
            </View>
            
            <View style={styles.featureItem}>
              <Ionicons name="notifications" size={24} color="#6366f1" />
              <Text style={styles.featureText}>Smart notifications & study reminders</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  scrollContainer: {
    flexGrow: 1,
  },
  gradient: {
    paddingTop: 60,
    paddingBottom: 40,
    paddingHorizontal: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    marginTop: 16,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    marginTop: 8,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  card: {
    elevation: 4,
    borderRadius: 16,
    marginBottom: 24,
  },
  cardTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  cardSubtitle: {
    textAlign: 'center',
    marginBottom: 24,
    color: '#64748b',
  },
  input: {
    marginBottom: 16,
  },
  loginButton: {
    marginTop: 8,
    marginBottom: 16,
    borderRadius: 8,
    paddingVertical: 8,
  },
  demoButton: {
    borderRadius: 8,
    paddingVertical: 8,
  },
  errorContainer: {
    backgroundColor: '#fef2f2',
    borderColor: '#fecaca',
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  errorText: {
    color: '#dc2626',
    textAlign: 'center',
  },
  features: {
    marginTop: 20,
  },
  featuresTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    paddingHorizontal: 8,
  },
  featureText: {
    marginLeft: 12,
    fontSize: 16,
    color: '#374151',
    flex: 1,
  },
});

export default LoginScreen;
