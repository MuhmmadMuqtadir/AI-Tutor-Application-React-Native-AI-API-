import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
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
  RadioButton,
  ProgressBar,
} from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useProgress } from '../context/ProgressContext';
import AIService from '../services/AIService';
import NotificationService from '../services/NotificationService';

const QuizScreen = ({ route }) => {
  const { user } = useAuth();
  const { saveQuizResult } = useProgress();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [score, setScore] = useState(0);
  const [showResults, setShowResults] = useState(false);
  const [quiz, setQuiz] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [answers, setAnswers] = useState([]);

  const subjects = [
    'Mathematics', 'Physics', 'Chemistry', 'Biology', 'History',
    'Geography', 'Literature', 'Computer Science', 'Economics', 'Psychology'
  ];

  const difficulties = [
    { key: 'easy', label: 'Easy' },
    { key: 'medium', label: 'Medium' },
    { key: 'hard', label: 'Hard' },
  ];

  useEffect(() => {
    if (route.params?.quiz) {
      setQuiz(route.params.quiz);
    }
  }, [route.params]);

  const generateQuiz = async (subject, difficulty) => {
    setIsLoading(true);
    try {
      const quizData = await AIService.generateQuiz(subject, 'General Topics', difficulty, 5);
      setQuiz(quizData);
      setCurrentQuestion(0);
      setSelectedAnswer(null);
      setScore(0);
      setShowResults(false);
      setAnswers([]);
    } catch (error) {
      Alert.alert('Error', 'Failed to generate quiz');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnswerSelect = (answerIndex) => {
    setSelectedAnswer(answerIndex);
  };

  const handleNextQuestion = () => {
    if (selectedAnswer === null) return;

    const isCorrect = selectedAnswer === quiz.questions[currentQuestion].correctAnswer;
    if (isCorrect) {
      setScore(score + 1);
    }

    setAnswers([...answers, { 
      questionIndex: currentQuestion, 
      selectedAnswer, 
      isCorrect 
    }]);

    if (currentQuestion + 1 < quiz.questions.length) {
      setCurrentQuestion(currentQuestion + 1);
      setSelectedAnswer(null);
    } else {
      handleFinishQuiz();
    }
  };

  const handleFinishQuiz = async () => {
    const finalScore = selectedAnswer === quiz.questions[currentQuestion].correctAnswer ? score + 1 : score;
    
    try {
      await saveQuizResult(
        quiz.title,
        'General',
        quiz.questions,
        finalScore,
        quiz.questions.length
      );

      await NotificationService.notifyQuizComplete(
        finalScore,
        quiz.questions.length,
        'General'
      );

      setScore(finalScore);
      setShowResults(true);
    } catch (error) {
      console.error('Error saving quiz result:', error);
    }
  };

  const handleRestartQuiz = () => {
    setCurrentQuestion(0);
    setSelectedAnswer(null);
    setScore(0);
    setShowResults(false);
    setAnswers([]);
  };

  const getScoreColor = () => {
    const percentage = (score / quiz?.questions?.length) * 100;
    if (percentage >= 80) return '#16a34a';
    if (percentage >= 60) return '#ca8a04';
    return '#dc2626';
  };

  const getScoreMessage = () => {
    const percentage = (score / quiz?.questions?.length) * 100;
    if (percentage >= 80) return 'Excellent! Great job!';
    if (percentage >= 60) return 'Good work! Keep practicing!';
    return 'Keep studying! You\'ll improve!';
  };

  if (!quiz) {
    return (
      <View style={styles.container}>
        <LinearGradient
          colors={['#6366f1', '#8b5cf6']}
          style={styles.header}
        >
          <View style={styles.headerContent}>
            <Title style={styles.headerTitle}>Quiz</Title>
            <Paragraph style={styles.headerSubtitle}>
              Test your knowledge
            </Paragraph>
          </View>
        </LinearGradient>

        <ScrollView style={styles.content}>
          <View style={styles.selectionSection}>
            <Title style={styles.sectionTitle}>Create a Quiz</Title>
            <Card style={styles.selectionCard}>
              <Card.Content>
                <Text style={styles.selectionLabel}>Select Subject:</Text>
                <View style={styles.subjectGrid}>
                  {subjects.map((subject) => (
                    <Chip
                      key={subject}
                      mode="outlined"
                      style={styles.subjectChip}
                      onPress={() => generateQuiz(subject, 'medium')}
                    >
                      {subject}
                    </Chip>
                  ))}
                </View>
              </Card.Content>
            </Card>
          </View>
        </ScrollView>
      </View>
    );
  }

  if (showResults) {
    return (
      <View style={styles.container}>
        <LinearGradient
          colors={['#6366f1', '#8b5cf6']}
          style={styles.header}
        >
          <View style={styles.headerContent}>
            <Title style={styles.headerTitle}>Quiz Results</Title>
            <Paragraph style={styles.headerSubtitle}>
              {getScoreMessage()}
            </Paragraph>
          </View>
        </LinearGradient>

        <ScrollView style={styles.content}>
          <View style={styles.resultsSection}>
            <Card style={styles.resultsCard}>
              <Card.Content>
                <View style={styles.scoreDisplay}>
                  <Text style={styles.scoreText}>
                    {score} / {quiz.questions.length}
                  </Text>
                  <Text style={[styles.scorePercentage, { color: getScoreColor() }]}>
                    {Math.round((score / quiz.questions.length) * 100)}%
                  </Text>
                </View>
                
                <ProgressBar
                  progress={score / quiz.questions.length}
                  color={getScoreColor()}
                  style={styles.scoreProgress}
                />

                <View style={styles.resultsActions}>
                  <Button
                    mode="contained"
                    onPress={handleRestartQuiz}
                    style={styles.resultButton}
                  >
                    Try Again
                  </Button>
                  <Button
                    mode="outlined"
                    onPress={() => setQuiz(null)}
                    style={styles.resultButton}
                  >
                    New Quiz
                  </Button>
                </View>
              </Card.Content>
            </Card>

            <Title style={styles.reviewTitle}>Question Review</Title>
            {quiz.questions.map((question, index) => (
              <Card key={index} style={styles.reviewCard}>
                <Card.Content>
                  <Text style={styles.reviewQuestion}>
                    {index + 1}. {question.question}
                  </Text>
                  
                  {question.options.map((option, optionIndex) => (
                    <View
                      key={optionIndex}
                      style={[
                        styles.reviewOption,
                        optionIndex === question.correctAnswer && styles.correctAnswer,
                        answers[index]?.selectedAnswer === optionIndex && 
                        optionIndex !== question.correctAnswer && styles.wrongAnswer,
                      ]}
                    >
                      <Text style={styles.reviewOptionText}>{option}</Text>
                      {optionIndex === question.correctAnswer && (
                        <Ionicons name="checkmark-circle" size={20} color="#16a34a" />
                      )}
                      {answers[index]?.selectedAnswer === optionIndex && 
                       optionIndex !== question.correctAnswer && (
                        <Ionicons name="close-circle" size={20} color="#dc2626" />
                      )}
                    </View>
                  ))}
                  
                  {answers[index]?.selectedAnswer !== question.correctAnswer && (
                    <Text style={styles.explanation}>
                      Explanation: {question.explanation}
                    </Text>
                  )}
                </Card.Content>
              </Card>
            ))}
          </View>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#6366f1', '#8b5cf6']}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <Title style={styles.headerTitle}>{quiz.title}</Title>
          <Paragraph style={styles.headerSubtitle}>
            Question {currentQuestion + 1} of {quiz.questions.length}
          </Paragraph>
        </View>
      </LinearGradient>

      <View style={styles.content}>
        <View style={styles.progressSection}>
          <ProgressBar
            progress={(currentQuestion + 1) / quiz.questions.length}
            color="#6366f1"
            style={styles.progressBar}
          />
          <Text style={styles.progressText}>
            {currentQuestion + 1} / {quiz.questions.length}
          </Text>
        </View>

        <Card style={styles.questionCard}>
          <Card.Content>
            <Text style={styles.questionText}>
              {quiz.questions[currentQuestion].question}
            </Text>

            <RadioButton.Group
              onValueChange={(value) => handleAnswerSelect(parseInt(value))}
              value={selectedAnswer?.toString()}
            >
              {quiz.questions[currentQuestion].options.map((option, index) => (
                <View key={index} style={styles.optionContainer}>
                  <RadioButton.Item
                    label={option}
                    value={index.toString()}
                    style={styles.radioItem}
                    labelStyle={styles.radioLabel}
                  />
                </View>
              ))}
            </RadioButton.Group>
          </Card.Content>
        </Card>

        <View style={styles.navigationSection}>
          <Button
            mode="contained"
            onPress={handleNextQuestion}
            disabled={selectedAnswer === null}
            style={styles.nextButton}
          >
            {currentQuestion + 1 === quiz.questions.length ? 'Finish Quiz' : 'Next Question'}
          </Button>
        </View>
      </View>
    </View>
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
  content: {
    flex: 1,
    padding: 20,
  },
  selectionSection: {
    marginTop: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#1f2937',
  },
  selectionCard: {
    elevation: 2,
    borderRadius: 12,
  },
  selectionLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
  },
  subjectGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  subjectChip: {
    marginBottom: 8,
  },
  progressSection: {
    marginBottom: 20,
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    marginBottom: 8,
  },
  progressText: {
    textAlign: 'center',
    color: '#6b7280',
    fontSize: 14,
  },
  questionCard: {
    elevation: 2,
    borderRadius: 12,
    marginBottom: 20,
  },
  questionText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    lineHeight: 26,
    marginBottom: 20,
  },
  optionContainer: {
    marginBottom: 12,
  },
  radioItem: {
    paddingVertical: 8,
  },
  radioLabel: {
    fontSize: 16,
    color: '#374151',
  },
  navigationSection: {
    alignItems: 'center',
  },
  nextButton: {
    borderRadius: 8,
    paddingHorizontal: 32,
  },
  resultsSection: {
    marginTop: 20,
  },
  resultsCard: {
    elevation: 2,
    borderRadius: 12,
    marginBottom: 24,
  },
  scoreDisplay: {
    alignItems: 'center',
    marginBottom: 16,
  },
  scoreText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  scorePercentage: {
    fontSize: 24,
    fontWeight: '600',
    marginTop: 4,
  },
  scoreProgress: {
    height: 8,
    borderRadius: 4,
    marginBottom: 20,
  },
  resultsActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  resultButton: {
    flex: 1,
    marginHorizontal: 4,
  },
  reviewTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#1f2937',
  },
  reviewCard: {
    marginBottom: 12,
    elevation: 1,
  },
  reviewQuestion: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 12,
  },
  reviewOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    marginBottom: 8,
    borderRadius: 8,
    backgroundColor: '#f9fafb',
  },
  correctAnswer: {
    backgroundColor: '#f0fdf4',
    borderColor: '#bbf7d0',
    borderWidth: 1,
  },
  wrongAnswer: {
    backgroundColor: '#fef2f2',
    borderColor: '#fecaca',
    borderWidth: 1,
  },
  reviewOptionText: {
    fontSize: 14,
    color: '#374151',
    flex: 1,
  },
  explanation: {
    fontSize: 14,
    color: '#6366f1',
    fontStyle: 'italic',
    marginTop: 8,
    padding: 12,
    backgroundColor: '#f0f9ff',
    borderRadius: 8,
  },
});

export default QuizScreen;
