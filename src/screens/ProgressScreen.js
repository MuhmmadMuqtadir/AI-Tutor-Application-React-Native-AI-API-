import React, { useState, useEffect } from 'react';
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
  ProgressBar,
} from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { LineChart, BarChart } from 'react-native-chart-kit';
import { Dimensions } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useProgress } from '../context/ProgressContext';

const { width } = Dimensions.get('window');

const ProgressScreen = () => {
  const { user } = useAuth();
  const { progress, quizzes } = useProgress();
  const [refreshing, setRefreshing] = useState(false);
  const [selectedTimeframe, setSelectedTimeframe] = useState('week');

  const timeframes = [
    { key: 'week', label: 'This Week' },
    { key: 'month', label: 'This Month' },
    { key: 'year', label: 'This Year' },
  ];

  const onRefresh = async () => {
    setRefreshing(true);
    // Refresh data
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

  const getChartData = () => {
    const subjects = Object.keys(progress.subjects);
    return {
      labels: subjects.slice(0, 5),
      datasets: [
        {
          data: subjects.slice(0, 5).map(subject => progress.subjects[subject].timeSpent / 60),
        },
      ],
    };
  };

  const getQuizData = () => {
    const recentQuizzes = quizzes.slice(0, 7);
    return {
      labels: recentQuizzes.map((_, index) => `Q${index + 1}`),
      datasets: [
        {
          data: recentQuizzes.map(quiz => (quiz.score / quiz.total_questions) * 100),
        },
      ],
    };
  };

  const getOverallProgress = () => {
    const totalSubjects = Object.keys(progress.subjects).length;
    const totalTime = progress.totalTime;
    const totalSessions = progress.totalSessions;
    
    // Calculate progress based on study time and sessions
    const timeProgress = Math.min(totalTime / 600, 1); // 10 hours = 100%
    const sessionProgress = Math.min(totalSessions / 50, 1); // 50 sessions = 100%
    
    return (timeProgress + sessionProgress) / 2;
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
          <Title style={styles.headerTitle}>Your Progress</Title>
          <Paragraph style={styles.headerSubtitle}>
            Track your learning journey
          </Paragraph>
        </View>
      </LinearGradient>

      {/* Timeframe Selector */}
      <View style={styles.timeframeSection}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {timeframes.map((timeframe) => (
            <Chip
              key={timeframe.key}
              selected={selectedTimeframe === timeframe.key}
              onPress={() => setSelectedTimeframe(timeframe.key)}
              style={styles.timeframeChip}
              mode={selectedTimeframe === timeframe.key ? 'flat' : 'outlined'}
            >
              {timeframe.label}
            </Chip>
          ))}
        </ScrollView>
      </View>

      {/* Overall Progress */}
      <View style={styles.section}>
        <Title style={styles.sectionTitle}>Overall Progress</Title>
        <Card style={styles.progressCard}>
          <Card.Content>
            <View style={styles.progressHeader}>
              <Text style={styles.progressLabel}>Learning Progress</Text>
              <Text style={styles.progressPercentage}>
                {Math.round(getOverallProgress() * 100)}%
              </Text>
            </View>
            <ProgressBar
              progress={getOverallProgress()}
              color="#6366f1"
              style={styles.progressBar}
            />
            <View style={styles.progressStats}>
              <View style={styles.progressStat}>
                <Ionicons name="time" size={20} color="#6366f1" />
                <Text style={styles.progressStatText}>
                  {formatTime(progress.totalTime)}
                </Text>
                <Text style={styles.progressStatLabel}>Total Time</Text>
              </View>
              <View style={styles.progressStat}>
                <Ionicons name="calendar" size={20} color="#6366f1" />
                <Text style={styles.progressStatText}>
                  {progress.totalSessions}
                </Text>
                <Text style={styles.progressStatLabel}>Sessions</Text>
              </View>
              <View style={styles.progressStat}>
                <Ionicons name="flame" size={20} color="#6366f1" />
                <Text style={styles.progressStatText}>
                  {progress.streak}
                </Text>
                <Text style={styles.progressStatLabel}>Day Streak</Text>
              </View>
            </View>
          </Card.Content>
        </Card>
      </View>

      {/* Subject Progress */}
      <View style={styles.section}>
        <Title style={styles.sectionTitle}>Subject Progress</Title>
        {Object.keys(progress.subjects).length > 0 ? (
          Object.entries(progress.subjects).map(([subject, data]) => (
            <Card key={subject} style={styles.subjectCard}>
              <Card.Content>
                <View style={styles.subjectHeader}>
                  <Ionicons name="book" size={24} color="#6366f1" />
                  <View style={styles.subjectInfo}>
                    <Text style={styles.subjectName}>{subject}</Text>
                    <Text style={styles.subjectDetails}>
                      {data.sessions} sessions • {formatTime(data.timeSpent)}
                    </Text>
                  </View>
                  <Text style={styles.subjectProgress}>
                    {Math.round((data.timeSpent / 300) * 100)}%
                  </Text>
                </View>
                <ProgressBar
                  progress={Math.min(data.timeSpent / 300, 1)}
                  color="#6366f1"
                  style={styles.subjectProgressBar}
                />
              </Card.Content>
            </Card>
          ))
        ) : (
          <Card style={styles.emptyCard}>
            <Card.Content style={styles.emptyContent}>
              <Ionicons name="analytics" size={48} color="#9ca3af" />
              <Text style={styles.emptyText}>No study data yet</Text>
              <Text style={styles.emptySubtext}>Start studying to see your progress!</Text>
            </Card.Content>
          </Card>
        )}
      </View>

      {/* Study Time Chart */}
      <View style={styles.section}>
        <Title style={styles.sectionTitle}>Study Time by Subject</Title>
        <Card style={styles.chartCard}>
          <Card.Content>
            <BarChart
              data={getChartData()}
              width={width - 60}
              height={220}
              yAxisLabel=""
              chartConfig={{
                backgroundColor: '#ffffff',
                backgroundGradientFrom: '#ffffff',
                backgroundGradientTo: '#ffffff',
                decimalPlaces: 0,
                color: (opacity = 1) => `rgba(99, 102, 241, ${opacity})`,
                labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                style: {
                  borderRadius: 16,
                },
                barPercentage: 0.7,
              }}
              style={{
                marginVertical: 8,
                borderRadius: 16,
              }}
            />
          </Card.Content>
        </Card>
      </View>

      {/* Quiz Performance */}
      {quizzes.length > 0 && (
        <View style={styles.section}>
          <Title style={styles.sectionTitle}>Quiz Performance</Title>
          <Card style={styles.chartCard}>
            <Card.Content>
              <LineChart
                data={getQuizData()}
                width={width - 60}
                height={220}
                yAxisLabel=""
                yAxisSuffix="%"
                chartConfig={{
                  backgroundColor: '#ffffff',
                  backgroundGradientFrom: '#ffffff',
                  backgroundGradientTo: '#ffffff',
                  decimalPlaces: 0,
                  color: (opacity = 1) => `rgba(139, 92, 246, ${opacity})`,
                  labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                  style: {
                    borderRadius: 16,
                  },
                  propsForDots: {
                    r: '6',
                    strokeWidth: '2',
                    stroke: '#8b5cf6',
                  },
                }}
                bezier
                style={{
                  marginVertical: 8,
                  borderRadius: 16,
                }}
              />
            </Card.Content>
          </Card>
        </View>
      )}

      {/* Recent Quizzes */}
      {quizzes.length > 0 && (
        <View style={styles.section}>
          <Title style={styles.sectionTitle}>Recent Quizzes</Title>
          {quizzes.slice(0, 5).map((quiz, index) => (
            <Card key={quiz.id} style={styles.quizCard}>
              <Card.Content>
                <View style={styles.quizHeader}>
                  <Text style={styles.quizTitle}>{quiz.title}</Text>
                  <Text style={styles.quizDate}>
                    {new Date(quiz.completed_at).toLocaleDateString()}
                  </Text>
                </View>
                <View style={styles.quizStats}>
                  <Text style={styles.quizScore}>
                    {quiz.score}/{quiz.total_questions} ({Math.round((quiz.score / quiz.total_questions) * 100)}%)
                  </Text>
                  <Chip
                    mode="outlined"
                    style={[
                      styles.quizChip,
                      {
                        backgroundColor:
                          (quiz.score / quiz.total_questions) >= 0.8 ? '#f0fdf4' :
                          (quiz.score / quiz.total_questions) >= 0.6 ? '#f0f9ff' : '#fef2f2',
                        borderColor:
                          (quiz.score / quiz.total_questions) >= 0.8 ? '#bbf7d0' :
                          (quiz.score / quiz.total_questions) >= 0.6 ? '#bae6fd' : '#fecaca',
                      }
                    ]}
                    textStyle={{
                      color:
                        (quiz.score / quiz.total_questions) >= 0.8 ? '#16a34a' :
                        (quiz.score / quiz.total_questions) >= 0.6 ? '#0369a1' : '#dc2626',
                    }}
                  >
                    {quiz.subject}
                  </Chip>
                </View>
              </Card.Content>
            </Card>
          ))}
        </View>
      )}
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
  timeframeSection: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  timeframeChip: {
    marginRight: 8,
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
  progressCard: {
    elevation: 2,
    borderRadius: 12,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  progressLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },
  progressPercentage: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#6366f1',
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    marginBottom: 16,
  },
  progressStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  progressStat: {
    alignItems: 'center',
    flex: 1,
  },
  progressStatText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
    marginTop: 4,
  },
  progressStatLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  subjectCard: {
    marginBottom: 12,
    elevation: 1,
  },
  subjectHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  subjectInfo: {
    flex: 1,
    marginLeft: 12,
  },
  subjectName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  subjectDetails: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  subjectProgress: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#6366f1',
  },
  subjectProgressBar: {
    height: 6,
    borderRadius: 3,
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
  },
  chartCard: {
    elevation: 2,
    borderRadius: 12,
  },
  quizCard: {
    marginBottom: 8,
    elevation: 1,
  },
  quizHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  quizTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  quizDate: {
    fontSize: 12,
    color: '#6b7280',
  },
  quizStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  quizScore: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  quizChip: {
    alignSelf: 'flex-start',
  },
});

export default ProgressScreen;
