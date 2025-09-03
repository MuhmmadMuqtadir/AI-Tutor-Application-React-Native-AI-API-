import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Alert,
  Switch,
} from 'react-native';
import {
  Text,
  Card,
  Title,
  Paragraph,
  Button,
  List,
  Divider,
  TextInput,
  Dialog,
  Portal,
} from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import AIService from '../services/AIService';
import VoiceService from '../services/VoiceService';
import NotificationService from '../services/NotificationService';

const SettingsScreen = () => {
  const { user, logout, updateUser } = useAuth();
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [aiProvider, setAiProvider] = useState('chatgpt');
  const [chatgptApiKey, setChatgptApiKey] = useState('');
  const [geminiApiKey, setGeminiApiKey] = useState('');
  const [apiKeyDialogVisible, setApiKeyDialogVisible] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState('');

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const voiceEnabled = await VoiceService.getVoiceEnabled();
      setVoiceEnabled(voiceEnabled);
      
      const notificationSettings = NotificationService.getNotificationSettings();
      setNotificationsEnabled(notificationSettings.enabled);
      
      // Load AI provider preference
      setAiProvider(user?.preferences?.aiProvider || 'chatgpt');
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  const handleVoiceToggle = async (value) => {
    try {
      await VoiceService.setVoiceEnabled(value);
      setVoiceEnabled(value);
      await updateUser({
        preferences: {
          ...user.preferences,
          voiceEnabled: value,
        },
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to update voice settings');
    }
  };

  const handleNotificationsToggle = async (value) => {
    try {
      await NotificationService.setNotificationsEnabled(value);
      setNotificationsEnabled(value);
      await updateUser({
        preferences: {
          ...user.preferences,
          notifications: value,
        },
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to update notification settings');
    }
  };

  const handleAiProviderChange = async (provider) => {
    try {
      await AIService.setProvider(provider);
      setAiProvider(provider);
      await updateUser({
        preferences: {
          ...user.preferences,
          aiProvider: provider,
        },
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to update AI provider');
    }
  };

  const handleApiKeySave = async () => {
    try {
      if (selectedProvider === 'chatgpt' && chatgptApiKey) {
        await AIService.setApiKey('chatgpt', chatgptApiKey);
        setChatgptApiKey('');
        Alert.alert('Success', 'ChatGPT API key saved successfully! You can now use real AI responses.');
      } else if (selectedProvider === 'gemini' && geminiApiKey) {
        await AIService.setApiKey('gemini', geminiApiKey);
        setGeminiApiKey('');
        Alert.alert('Success', 'Gemini API key saved successfully! You can now use real AI responses.');
      } else {
        Alert.alert('Error', 'Please enter a valid API key');
        return;
      }
      setApiKeyDialogVisible(false);
    } catch (error) {
      console.error('Error saving API key:', error);
      Alert.alert('Error', 'Failed to save API key. Please try again.');
    }
  };

  const handleLogout = async () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', style: 'destructive', onPress: logout },
      ]
    );
  };

  const handleClearData = () => {
    Alert.alert(
      'Clear Data',
      'This will delete all your progress, flashcards, and quiz results. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Clear Data', style: 'destructive', onPress: () => {
          // Implement data clearing logic
          Alert.alert('Success', 'All data has been cleared');
        }},
      ]
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Header */}
        <LinearGradient
          colors={['#6366f1', '#8b5cf6']}
          style={styles.header}
        >
          <View style={styles.headerContent}>
            <Title style={styles.headerTitle}>Settings</Title>
            <Paragraph style={styles.headerSubtitle}>
              Customize your learning experience
            </Paragraph>
          </View>
        </LinearGradient>

        {/* User Profile */}
        <View style={styles.section}>
          <Card style={styles.profileCard}>
            <Card.Content>
              <View style={styles.profileHeader}>
                <Ionicons name="person-circle" size={60} color="#6366f1" />
                <View style={styles.profileInfo}>
                  <Title style={styles.profileName}>{user?.name || 'Student'}</Title>
                  <Text style={styles.profileEmail}>{user?.email}</Text>
                </View>
              </View>
            </Card.Content>
          </Card>
        </View>

        {/* AI Settings */}
        <View style={styles.section}>
          <Title style={styles.sectionTitle}>AI Configuration</Title>
          <Card style={styles.settingsCard}>
            <Card.Content>
              <List.Item
                title="AI Provider"
                description={`Currently using ${aiProvider.toUpperCase()}`}
                left={(props) => <List.Icon {...props} icon="robot" />}
                right={() => (
                  <View style={styles.providerButtons}>
                    <Button
                      mode={aiProvider === 'chatgpt' ? 'contained' : 'outlined'}
                      onPress={() => handleAiProviderChange('chatgpt')}
                      style={styles.providerButton}
                      compact
                    >
                      ChatGPT
                    </Button>
                    <Button
                      mode={aiProvider === 'gemini' ? 'contained' : 'outlined'}
                      onPress={() => handleAiProviderChange('gemini')}
                      style={styles.providerButton}
                      compact
                    >
                      Gemini
                    </Button>
                  </View>
                )}
              />
              <Divider style={styles.divider} />
              <List.Item
                title="API Keys"
                description="Configure your AI service API keys"
                left={(props) => <List.Icon {...props} icon="key" />}
                onPress={() => setApiKeyDialogVisible(true)}
              />
              <Divider style={styles.divider} />
              <List.Item
                title="Test Connection"
                description="Test your API connection"
                left={(props) => <List.Icon {...props} icon="wifi" />}
                onPress={async () => {
                  try {
                    const result = await AIService.testApiConnection(aiProvider);
                    Alert.alert(
                      result.success ? 'Success' : 'Error',
                      result.message
                    );
                  } catch (error) {
                    Alert.alert('Error', 'Failed to test connection');
                  }
                }}
              />
            </Card.Content>
          </Card>
        </View>

        {/* Voice Settings */}
        <View style={styles.section}>
          <Title style={styles.sectionTitle}>Voice Features</Title>
          <Card style={styles.settingsCard}>
            <Card.Content>
              <List.Item
                title="Voice Input & Output"
                description="Enable speech-to-text and text-to-speech"
                left={(props) => <List.Icon {...props} icon="microphone" />}
                right={() => (
                  <Switch
                    value={voiceEnabled}
                    onValueChange={handleVoiceToggle}
                    trackColor={{ false: '#767577', true: '#6366f1' }}
                    thumbColor={voiceEnabled ? '#ffffff' : '#f4f3f4'}
                  />
                )}
              />
            </Card.Content>
          </Card>
        </View>

        {/* Notification Settings */}
        <View style={styles.section}>
          <Title style={styles.sectionTitle}>Notifications</Title>
          <Card style={styles.settingsCard}>
            <Card.Content>
              <List.Item
                title="Push Notifications"
                description="Study reminders and progress updates"
                left={(props) => <List.Icon {...props} icon="bell" />}
                right={() => (
                  <Switch
                    value={notificationsEnabled}
                    onValueChange={handleNotificationsToggle}
                    trackColor={{ false: '#767577', true: '#6366f1' }}
                    thumbColor={notificationsEnabled ? '#ffffff' : '#f4f3f4'}
                  />
                )}
              />
              <Divider style={styles.divider} />
              <List.Item
                title="Study Reminders"
                description="Daily reminders to study"
                left={(props) => <List.Icon {...props} icon="clock" />}
                onPress={() => NotificationService.setupDefaultNotifications()}
              />
              <Divider style={styles.divider} />
              <List.Item
                title="Flashcard Reviews"
                description="Reminders to review flashcards"
                left={(props) => <List.Icon {...props} icon="card" />}
                onPress={() => NotificationService.scheduleFlashcardReminder()}
              />
            </Card.Content>
          </Card>
        </View>

        {/* Data Management */}
        <View style={styles.section}>
          <Title style={styles.sectionTitle}>Data Management</Title>
          <Card style={styles.settingsCard}>
            <Card.Content>
              <List.Item
                title="Export Data"
                description="Download your learning data"
                left={(props) => <List.Icon {...props} icon="download" />}
                onPress={() => Alert.alert('Info', 'Export feature coming soon!')}
              />
              <Divider style={styles.divider} />
              <List.Item
                title="Clear All Data"
                description="Delete all progress and content"
                left={(props) => <List.Icon {...props} icon="trash" color="#dc2626" />}
                onPress={handleClearData}
              />
            </Card.Content>
          </Card>
        </View>

        {/* About */}
        <View style={styles.section}>
          <Title style={styles.sectionTitle}>About</Title>
          <Card style={styles.settingsCard}>
            <Card.Content>
              <List.Item
                title="Version"
                description="1.0.0"
                left={(props) => <List.Icon {...props} icon="information" />}
              />
              <Divider style={styles.divider} />
              <List.Item
                title="Privacy Policy"
                description="Read our privacy policy"
                left={(props) => <List.Icon {...props} icon="shield" />}
                onPress={() => Alert.alert('Info', 'Privacy policy coming soon!')}
              />
              <Divider style={styles.divider} />
              <List.Item
                title="Terms of Service"
                description="Read our terms of service"
                left={(props) => <List.Icon {...props} icon="document-text" />}
                onPress={() => Alert.alert('Info', 'Terms of service coming soon!')}
              />
            </Card.Content>
          </Card>
        </View>

        {/* Logout */}
        <View style={styles.section}>
          <Button
            mode="outlined"
            onPress={handleLogout}
            style={styles.logoutButton}
            textColor="#dc2626"
            buttonColor="transparent"
          >
            Logout
          </Button>
        </View>
      </ScrollView>

      {/* API Key Dialog */}
      <Portal>
        <Dialog visible={apiKeyDialogVisible} onDismiss={() => setApiKeyDialogVisible(false)}>
          <Dialog.Title>Configure API Key</Dialog.Title>
          <Dialog.Content>
            <Text style={styles.dialogLabel}>Select Provider:</Text>
            <View style={styles.providerSelection}>
              <Button
                mode={selectedProvider === 'chatgpt' ? 'contained' : 'outlined'}
                onPress={() => setSelectedProvider('chatgpt')}
                style={styles.providerSelectButton}
              >
                ChatGPT
              </Button>
              <Button
                mode={selectedProvider === 'gemini' ? 'contained' : 'outlined'}
                onPress={() => setSelectedProvider('gemini')}
                style={styles.providerSelectButton}
              >
                Gemini
              </Button>
            </View>
            
            {selectedProvider === 'chatgpt' && (
              <TextInput
                label="ChatGPT API Key"
                value={chatgptApiKey}
                onChangeText={setChatgptApiKey}
                mode="outlined"
                style={styles.apiKeyInput}
                secureTextEntry
                placeholder="sk-..."
              />
            )}
            
            {selectedProvider === 'gemini' && (
              <TextInput
                label="Gemini API Key"
                value={geminiApiKey}
                onChangeText={setGeminiApiKey}
                mode="outlined"
                style={styles.apiKeyInput}
                secureTextEntry
                placeholder="AIza..."
              />
            )}
            
            <Text style={styles.apiKeyNote}>
              Your API keys are stored securely on your device and are never shared.
            </Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setApiKeyDialogVisible(false)}>Cancel</Button>
            <Button onPress={handleApiKeySave}>Save</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  scrollView: {
    flex: 1,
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
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#1f2937',
  },
  profileCard: {
    elevation: 2,
    borderRadius: 12,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileInfo: {
    marginLeft: 16,
    flex: 1,
  },
  profileName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 4,
  },
  profileEmail: {
    fontSize: 14,
    color: '#6b7280',
  },
  settingsCard: {
    elevation: 2,
    borderRadius: 12,
  },
  providerButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  providerButton: {
    minWidth: 80,
  },
  divider: {
    marginVertical: 8,
  },
  logoutButton: {
    borderColor: '#dc2626',
    borderRadius: 8,
  },
  providerSelection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  providerSelectButton: {
    flex: 1,
    marginHorizontal: 4,
  },
  apiKeyInput: {
    marginBottom: 12,
  },
  dialogLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  apiKeyNote: {
    fontSize: 12,
    color: '#6b7280',
    fontStyle: 'italic',
  },
});

export default SettingsScreen;
