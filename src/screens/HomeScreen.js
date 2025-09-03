import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
} from 'react-native';
import {
  Text,
  Card,
  Title,
  Paragraph,
  Button,
  Chip,
  Surface,
  Avatar,
} from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useProgress } from '../context/ProgressContext';
import NotificationService from '../services/NotificationService';

const HomeScreen = ({ navigation }) => {
  const { user } = useAuth();
  const { progress, getRecommendations } = useProgress();
  const [recommendations, setRecommendations] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadRecommendations();
  }, [progress]);

  const loadRecommendations = () => {
    const recs = getRecommendations();
    setRecommendations(recs);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    loadRecommendations();
    setRefreshing(false);
  };

  const formatTime = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const getStreakEmoji = (streak) => {
    if (streak >= 7) return '🔥';
    if (streak >= 3) return '⚡';
    return '💪';
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Header */}
      <LinearGradient
        colors={['#6366f1', '#8b5cf6']}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <View style={styles.userInfo}>
            <Avatar.Text
              size={50}
              label={user?.name?.charAt(0)?.toUpperCase() || 'U'}
              style={styles.avatar}
            />
            <View style={styles.userText}>
              <Text style={styles.greeting}>{getGreeting()}, {user?.name || 'Student'}!</Text>
              <Text style={styles.subtitle}>Ready to learn something new?</Text>
            </View>
          </View>
          
          <View style={styles.statsRow}>
            <Surface style={styles.statCard}>
              <Ionicons name="time" size={20} color="#6366f1" />
              <Text style={styles.statNumber}>{formatTime(progress.totalTime)}</Text>
              <Text style={styles.statLabel}>Total Study Time</Text>
            </Surface>
            
            <Surface style={styles.statCard}>
              <Ionicons name="calendar" size={20} color="#6366f1" />
              <Text style={styles.statNumber}>{progress.totalSessions}</Text>
              <Text style={styles.statLabel}>Study Sessions</Text>
            </Surface>
            
            <Surface style={styles.statCard}>
              <Ionicons name="flame" size={20} color="#6366f1" />
              <Text style={styles.statNumber}>{progress.streak}</Text>
              <Text style={styles.statLabel}>Day Streak</Text>
            </Surface>
          </View>
        </View>
      </LinearGradient>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Title style={styles.sectionTitle}>Quick Actions</Title>
        <View style={styles.quickActions}>
          <Card style={styles.actionCard} onPress={() => navigation.navigate('Tutor')}>
            <Card.Content style={styles.actionContent}>
              <Ionicons name="chatbubbles" size={32} color="#6366f1" />
              <Text style={styles.actionText}>Ask AI Tutor</Text>
            </Card.Content>
          </Card>
          
          <Card style={styles.actionCard} onPress={() => navigation.navigate('Flashcards')}>
            <Card.Content style={styles.actionContent}>
              <Ionicons name="card" size={32} color="#6366f1" />
              <Text style={styles.actionText}>Review Cards</Text>
            </Card.Content>
          </Card>
          
          <Card style={styles.actionCard} onPress={() => navigation.navigate('Quiz')}>
            <Card.Content style={styles.actionContent}>
              <Ionicons name="help-circle" size={32} color="#6366f1" />
              <Text style={styles.actionText}>Take Quiz</Text>
            </Card.Content>
          </Card>
          
          <Card style={styles.actionCard} onPress={() => navigation.navigate('Progress')}>
            <Card.Content style={styles.actionContent}>
              <Ionicons name="analytics" size={32} color="#6366f1" />
              <Text style={styles.actionText}>View Progress</Text>
            </Card.Content>
          </Card>
        </View>
      </View>

      {/* Recommendations */}
      <View style={styles.section}>
        <Title style={styles.sectionTitle}>Recommended for You</Title>
        {recommendations.map((rec, index) => (
          <Card key={index} style={styles.recommendationCard}>
            <Card.Content>
              <View style={styles.recommendationHeader}>
                <View style={styles.recommendationIcon}>
                  <Ionicons
                    name={
                      rec.type === 'subject' ? 'book' :
                      rec.type === 'flashcards' ? 'card' :
                      rec.type === 'quiz' ? 'help-circle' : 'star'
                    }
                    size={24}
                    color="#6366f1"
                  />
                </View>
                <View style={styles.recommendationContent}>
                  <Text style={styles.recommendationTitle}>{rec.title}</Text>
                  <Text style={styles.recommendationDesc}>{rec.description}</Text>
                  <Chip
                    mode="outlined"
                    style={[
                      styles.priorityChip,
                      {
                        backgroundColor:
                          rec.priority === 'high' ? '#fef2f2' :
                          rec.priority === 'medium' ? '#f0f9ff' : '#f0fdf4',
                        borderColor:
                          rec.priority === 'high' ? '#fecaca' :
                          rec.priority === 'medium' ? '#bae6fd' : '#bbf7d0',
                      }
                    ]}
                    textStyle={{
                      color:
                        rec.priority === 'high' ? '#dc2626' :
                        rec.priority === 'medium' ? '#0369a1' : '#16a34a',
                    }}
                  >
                    {rec.priority} priority
                  </Chip>
                </View>
              </View>
            </Card.Content>
          </Card>
        ))}
      </View>

      {/* Recent Activity */}
      <View style={styles.section}>
        <Title style={styles.sectionTitle}>Recent Activity</Title>
        {Object.keys(progress.subjects).length > 0 ? (
          Object.entries(progress.subjects).slice(0, 3).map(([subject, data]) => (
            <Card key={subject} style={styles.activityCard}>
              <Card.Content>
                <View style={styles.activityContent}>
                  <Ionicons name="book" size={24} color="#6366f1" />
                  <View style={styles.activityText}>
                    <Text style={styles.activitySubject}>{subject}</Text>
                    <Text style={styles.activityDetails}>
                      {data.sessions} sessions • {formatTime(data.timeSpent)}
                    </Text>
                  </View>
                  <Button
                    mode="outlined"
                    onPress={() => navigation.navigate('Tutor', { subject })}
                    style={styles.continueButton}
                  >
                    Continue
                  </Button>
                </View>
              </Card.Content>
            </Card>
          ))
        ) : (
          <Card style={styles.emptyCard}>
            <Card.Content style={styles.emptyContent}>
              <Ionicons name="school" size={48} color="#9ca3af" />
              <Text style={styles.emptyText}>No study sessions yet</Text>
              <Text style={styles.emptySubtext}>Start your learning journey today!</Text>
              <Button
                mode="contained"
                onPress={() => navigation.navigate('Tutor')}
                style={styles.startButton}
              >
                Start Learning
              </Button>
            </Card.Content>
          </Card>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    paddingTop: 60,
    paddingBottom: 30,
    paddingHorizontal: 20,
  },
  headerContent: {
    marginTop: 20,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  avatar: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    marginRight: 16,
  },
  userText: {
    flex: 1,
  },
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statCard: {
    flex: 1,
    marginHorizontal: 4,
    padding: 16,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    textAlign: 'center',
    marginTop: 4,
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
  quickActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  actionCard: {
    width: '48%',
    marginBottom: 12,
    elevation: 2,
  },
  actionContent: {
    alignItems: 'center',
    padding: 16,
  },
  actionText: {
    marginTop: 8,
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  recommendationCard: {
    marginBottom: 12,
    elevation: 2,
  },
  recommendationHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  recommendationIcon: {
    marginRight: 12,
    marginTop: 2,
  },
  recommendationContent: {
    flex: 1,
  },
  recommendationTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 4,
  },
  recommendationDesc: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 8,
  },
  priorityChip: {
    alignSelf: 'flex-start',
  },
  activityCard: {
    marginBottom: 8,
    elevation: 1,
  },
  activityContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  activityText: {
    flex: 1,
    marginLeft: 12,
  },
  activitySubject: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  activityDetails: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  continueButton: {
    marginLeft: 8,
  },
  emptyCard: {
    elevation: 1,
  },
  emptyContent: {
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#6b7280',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9ca3af',
    marginTop: 4,
    marginBottom: 16,
  },
  startButton: {
    borderRadius: 8,
  },
});

export default HomeScreen;
