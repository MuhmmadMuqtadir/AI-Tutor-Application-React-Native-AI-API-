import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Alert,
} from 'react-native';
import {
  Text,
  Card,
  Title,
  Paragraph,
  Button,
  Chip,
  Surface,
  FAB,
  Dialog,
  TextInput,
  Portal,
} from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useProgress } from '../context/ProgressContext';
import AIService from '../services/AIService';

const FlashcardsScreen = () => {
  const { user } = useAuth();
  const { flashcards, addFlashcard, updateFlashcard } = useProgress();
  const [refreshing, setRefreshing] = useState(false);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [dialogVisible, setDialogVisible] = useState(false);
  const [newCard, setNewCard] = useState({ question: '', answer: '', subject: '', difficulty: 'medium' });

  const subjects = [
    'Mathematics', 'Physics', 'Chemistry', 'Biology', 'History',
    'Geography', 'Literature', 'Computer Science', 'Economics', 'Psychology'
  ];

  const difficulties = [
    { key: 'easy', label: 'Easy', color: '#16a34a' },
    { key: 'medium', label: 'Medium', color: '#ca8a04' },
    { key: 'hard', label: 'Hard', color: '#dc2626' },
  ];

  const filteredCards = selectedSubject 
    ? flashcards.filter(card => card.subject === selectedSubject)
    : flashcards;

  const onRefresh = async () => {
    setRefreshing(true);
    // Refresh data
    setRefreshing(false);
  };

  const handleCreateCard = async () => {
    if (!newCard.question || !newCard.answer || !newCard.subject) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    try {
      await addFlashcard(newCard.question, newCard.answer, newCard.subject, newCard.difficulty);
      setNewCard({ question: '', answer: '', subject: '', difficulty: 'medium' });
      setDialogVisible(false);
      Alert.alert('Success', 'Flashcard created successfully!');
    } catch (error) {
      Alert.alert('Error', 'Failed to create flashcard');
    }
  };

  const handleGenerateCards = async () => {
    if (!selectedSubject) {
      Alert.alert('Error', 'Please select a subject first');
      return;
    }

    try {
      const flashcardData = await AIService.generateFlashcards(selectedSubject, 'General Topics', 5);
      if (flashcardData.flashcards) {
        for (const card of flashcardData.flashcards) {
          await addFlashcard(card.question, card.answer, selectedSubject, card.difficulty);
        }
        Alert.alert('Success', 'Generated 5 new flashcards!');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to generate flashcards');
    }
  };

  const handleCardReview = async (cardId, difficulty) => {
    try {
      await updateFlashcard(cardId, { difficulty });
      Alert.alert('Success', 'Card review updated!');
    } catch (error) {
      Alert.alert('Error', 'Failed to update card review');
    }
  };

  const getDifficultyColor = (difficulty) => {
    const diff = difficulties.find(d => d.key === difficulty);
    return diff ? diff.color : '#6b7280';
  };

  const getDifficultyLabel = (difficulty) => {
    const diff = difficulties.find(d => d.key === difficulty);
    return diff ? diff.label : 'Unknown';
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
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
            <Title style={styles.headerTitle}>Flashcards</Title>
            <Paragraph style={styles.headerSubtitle}>
              Review and create flashcards
            </Paragraph>
          </View>
        </LinearGradient>

        {/* Subject Filter */}
        <View style={styles.subjectSection}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <Chip
              selected={selectedSubject === ''}
              onPress={() => setSelectedSubject('')}
              style={styles.subjectChip}
              mode={selectedSubject === '' ? 'flat' : 'outlined'}
            >
              All Subjects
            </Chip>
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

        {/* Flashcard Display */}
        {filteredCards.length > 0 ? (
          <View style={styles.cardSection}>
            <Card style={styles.flashcard}>
              <Card.Content>
                <View style={styles.cardHeader}>
                  <Chip
                    mode="outlined"
                    style={[styles.difficultyChip, { borderColor: getDifficultyColor(filteredCards[currentCardIndex]?.difficulty) }]}
                    textStyle={{ color: getDifficultyColor(filteredCards[currentCardIndex]?.difficulty) }}
                  >
                    {getDifficultyLabel(filteredCards[currentCardIndex]?.difficulty)}
                  </Chip>
                  <Text style={styles.cardCounter}>
                    {currentCardIndex + 1} / {filteredCards.length}
                  </Text>
                </View>
                
                <View style={styles.cardContent}>
                  <Text style={styles.cardQuestion}>
                    {filteredCards[currentCardIndex]?.question}
                  </Text>
                  
                  {showAnswer && (
                    <View style={styles.answerSection}>
                      <Text style={styles.answerLabel}>Answer:</Text>
                      <Text style={styles.cardAnswer}>
                        {filteredCards[currentCardIndex]?.answer}
                      </Text>
                    </View>
                  )}
                </View>

                <View style={styles.cardActions}>
                  <Button
                    mode="outlined"
                    onPress={() => setShowAnswer(!showAnswer)}
                    style={styles.actionButton}
                  >
                    {showAnswer ? 'Hide Answer' : 'Show Answer'}
                  </Button>
                  
                  {showAnswer && (
                    <View style={styles.reviewButtons}>
                      <Button
                        mode="outlined"
                        onPress={() => handleCardReview(filteredCards[currentCardIndex]?.id, 'easy')}
                        style={[styles.reviewButton, { borderColor: '#16a34a' }]}
                        textColor="#16a34a"
                      >
                        Easy
                      </Button>
                      <Button
                        mode="outlined"
                        onPress={() => handleCardReview(filteredCards[currentCardIndex]?.id, 'medium')}
                        style={[styles.reviewButton, { borderColor: '#ca8a04' }]}
                        textColor="#ca8a04"
                      >
                        Medium
                      </Button>
                      <Button
                        mode="outlined"
                        onPress={() => handleCardReview(filteredCards[currentCardIndex]?.id, 'hard')}
                        style={[styles.reviewButton, { borderColor: '#dc2626' }]}
                        textColor="#dc2626"
                      >
                        Hard
                      </Button>
                    </View>
                  )}
                </View>
              </Card.Content>
            </Card>

            {/* Navigation */}
            <View style={styles.navigation}>
              <Button
                mode="outlined"
                onPress={() => {
                  setCurrentCardIndex(Math.max(0, currentCardIndex - 1));
                  setShowAnswer(false);
                }}
                disabled={currentCardIndex === 0}
                icon="chevron-left"
              >
                Previous
              </Button>
              <Button
                mode="outlined"
                onPress={() => {
                  setCurrentCardIndex(Math.min(filteredCards.length - 1, currentCardIndex + 1));
                  setShowAnswer(false);
                }}
                disabled={currentCardIndex === filteredCards.length - 1}
                icon="chevron-right"
                iconPosition="right"
              >
                Next
              </Button>
            </View>
          </View>
        ) : (
          <View style={styles.emptySection}>
            <Card style={styles.emptyCard}>
              <Card.Content style={styles.emptyContent}>
                <Ionicons name="card" size={64} color="#9ca3af" />
                <Title style={styles.emptyTitle}>No flashcards yet</Title>
                <Paragraph style={styles.emptySubtitle}>
                  Create your first flashcard or generate some with AI
                </Paragraph>
                <View style={styles.emptyActions}>
                  <Button
                    mode="contained"
                    onPress={() => setDialogVisible(true)}
                    style={styles.emptyButton}
                  >
                    Create Flashcard
                  </Button>
                  <Button
                    mode="outlined"
                    onPress={handleGenerateCards}
                    style={styles.emptyButton}
                  >
                    Generate with AI
                  </Button>
                </View>
              </Card.Content>
            </Card>
          </View>
        )}

        {/* Flashcard List */}
        {filteredCards.length > 0 && (
          <View style={styles.listSection}>
            <Title style={styles.listTitle}>All Flashcards ({filteredCards.length})</Title>
            {filteredCards.map((card, index) => (
              <Card key={card.id} style={styles.listCard}>
                <Card.Content>
                  <View style={styles.listCardHeader}>
                    <Text style={styles.listCardQuestion}>{card.question}</Text>
                    <Chip
                      size="small"
                      style={[styles.listDifficultyChip, { borderColor: getDifficultyColor(card.difficulty) }]}
                      textStyle={{ color: getDifficultyColor(card.difficulty) }}
                    >
                      {getDifficultyLabel(card.difficulty)}
                    </Chip>
                  </View>
                  <Text style={styles.listCardSubject}>{card.subject}</Text>
                  <Text style={styles.listCardReview}>
                    Reviewed {card.review_count} times
                  </Text>
                </Card.Content>
              </Card>
            ))}
          </View>
        )}
      </ScrollView>

      {/* FAB */}
      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => setDialogVisible(true)}
      />

      {/* Create Card Dialog */}
      <Portal>
        <Dialog visible={dialogVisible} onDismiss={() => setDialogVisible(false)}>
          <Dialog.Title>Create New Flashcard</Dialog.Title>
          <Dialog.Content>
            <TextInput
              label="Question"
              value={newCard.question}
              onChangeText={(text) => setNewCard({ ...newCard, question: text })}
              mode="outlined"
              style={styles.dialogInput}
              multiline
            />
            <TextInput
              label="Answer"
              value={newCard.answer}
              onChangeText={(text) => setNewCard({ ...newCard, answer: text })}
              mode="outlined"
              style={styles.dialogInput}
              multiline
            />
            <View style={styles.difficultySection}>
              <Text style={styles.difficultyLabel}>Difficulty:</Text>
              <View style={styles.difficultyButtons}>
                {difficulties.map((diff) => (
                  <Chip
                    key={diff.key}
                    selected={newCard.difficulty === diff.key}
                    onPress={() => setNewCard({ ...newCard, difficulty: diff.key })}
                    style={styles.difficultyChip}
                    mode={newCard.difficulty === diff.key ? 'flat' : 'outlined'}
                  >
                    {diff.label}
                  </Chip>
                ))}
              </View>
            </View>
            <View style={styles.subjectButtons}>
              {subjects.slice(0, 6).map((subject) => (
                <Chip
                  key={subject}
                  selected={newCard.subject === subject}
                  onPress={() => setNewCard({ ...newCard, subject })}
                  style={styles.subjectChip}
                  mode={newCard.subject === subject ? 'flat' : 'outlined'}
                >
                  {subject}
                </Chip>
              ))}
            </View>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setDialogVisible(false)}>Cancel</Button>
            <Button onPress={handleCreateCard}>Create</Button>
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
  cardSection: {
    padding: 20,
  },
  flashcard: {
    elevation: 4,
    borderRadius: 16,
    marginBottom: 20,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  difficultyChip: {
    alignSelf: 'flex-start',
  },
  cardCounter: {
    fontSize: 14,
    color: '#6b7280',
  },
  cardContent: {
    marginBottom: 20,
  },
  cardQuestion: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    lineHeight: 26,
    marginBottom: 16,
  },
  answerSection: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  answerLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6366f1',
    marginBottom: 8,
  },
  cardAnswer: {
    fontSize: 16,
    color: '#374151',
    lineHeight: 24,
  },
  cardActions: {
    alignItems: 'center',
  },
  actionButton: {
    marginBottom: 12,
    borderRadius: 8,
  },
  reviewButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  reviewButton: {
    flex: 1,
    marginHorizontal: 4,
  },
  navigation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  emptySection: {
    padding: 20,
  },
  emptyCard: {
    elevation: 2,
  },
  emptyContent: {
    alignItems: 'center',
    padding: 32,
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
    marginBottom: 24,
  },
  emptyActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  emptyButton: {
    flex: 1,
    marginHorizontal: 4,
  },
  listSection: {
    padding: 20,
  },
  listTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#1f2937',
  },
  listCard: {
    marginBottom: 8,
    elevation: 1,
  },
  listCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  listCardQuestion: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    flex: 1,
    marginRight: 8,
  },
  listDifficultyChip: {
    alignSelf: 'flex-start',
  },
  listCardSubject: {
    fontSize: 14,
    color: '#6366f1',
    marginBottom: 4,
  },
  listCardReview: {
    fontSize: 12,
    color: '#6b7280',
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: '#6366f1',
  },
  dialogInput: {
    marginBottom: 16,
  },
  difficultySection: {
    marginBottom: 16,
  },
  difficultyLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  difficultyButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  subjectButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
});

export default FlashcardsScreen;
