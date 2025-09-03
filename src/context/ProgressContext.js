import React, { createContext, useContext, useState, useEffect } from 'react';
import * as SQLite from 'expo-sqlite';
import * as SecureStore from 'expo-secure-store';

const ProgressContext = createContext();

export const useProgress = () => {
  const context = useContext(ProgressContext);
  if (!context) {
    throw new Error('useProgress must be used within a ProgressProvider');
  }
  return context;
};

export const ProgressProvider = ({ children }) => {
  const [progress, setProgress] = useState({
    totalSessions: 0,
    totalTime: 0,
    subjects: {},
    streak: 0,
    lastStudyDate: null,
  });
  const [flashcards, setFlashcards] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [db, setDb] = useState(null);

  useEffect(() => {
    initializeDatabase();
    loadProgress();
  }, []);

  const initializeDatabase = async () => {
    try {
      const database = SQLite.openDatabase('tutor_progress.db');
      setDb(database);

      // Create tables
      database.transaction(tx => {
        // Progress table
        tx.executeSql(
          `CREATE TABLE IF NOT EXISTS progress (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            subject TEXT,
            time_spent INTEGER,
            sessions INTEGER,
            last_study_date TEXT,
            created_at TEXT
          )`
        );

        // Flashcards table
        tx.executeSql(
          `CREATE TABLE IF NOT EXISTS flashcards (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            question TEXT,
            answer TEXT,
            subject TEXT,
            difficulty TEXT,
            last_reviewed TEXT,
            review_count INTEGER DEFAULT 0,
            created_at TEXT
          )`
        );

        // Quizzes table
        tx.executeSql(
          `CREATE TABLE IF NOT EXISTS quizzes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT,
            subject TEXT,
            questions TEXT,
            score INTEGER,
            total_questions INTEGER,
            completed_at TEXT
          )`
        );

        // Study sessions table
        tx.executeSql(
          `CREATE TABLE IF NOT EXISTS study_sessions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            subject TEXT,
            duration INTEGER,
            topics_covered TEXT,
            ai_interactions INTEGER,
            created_at TEXT
          )`
        );
      });
    } catch (error) {
      console.error('Database initialization error:', error);
    }
  };

  const loadProgress = async () => {
    if (!db) return;

    try {
      db.transaction(tx => {
        // Load progress data
        tx.executeSql(
          'SELECT * FROM progress',
          [],
          (_, { rows }) => {
            const subjects = {};
            let totalSessions = 0;
            let totalTime = 0;

            for (let i = 0; i < rows.length; i++) {
              const row = rows.item(i);
              subjects[row.subject] = {
                timeSpent: row.time_spent,
                sessions: row.sessions,
                lastStudyDate: row.last_study_date,
              };
              totalSessions += row.sessions;
              totalTime += row.time_spent;
            }

            setProgress(prev => ({
              ...prev,
              totalSessions,
              totalTime,
              subjects,
            }));
          }
        );

        // Load flashcards
        tx.executeSql(
          'SELECT * FROM flashcards ORDER BY created_at DESC',
          [],
          (_, { rows }) => {
            const cards = [];
            for (let i = 0; i < rows.length; i++) {
              cards.push(rows.item(i));
            }
            setFlashcards(cards);
          }
        );

        // Load quizzes
        tx.executeSql(
          'SELECT * FROM quizzes ORDER BY completed_at DESC',
          [],
          (_, { rows }) => {
            const quizData = [];
            for (let i = 0; i < rows.length; i++) {
              quizData.push(rows.item(i));
            }
            setQuizzes(quizData);
          }
        );
      });
    } catch (error) {
      console.error('Error loading progress:', error);
    }
  };

  const updateProgress = async (subject, timeSpent, topics = []) => {
    if (!db) return;

    try {
      const now = new Date().toISOString();
      
      db.transaction(tx => {
        // Update or insert progress
        tx.executeSql(
          `INSERT OR REPLACE INTO progress (subject, time_spent, sessions, last_study_date, created_at)
           VALUES (?, ?, 1, ?, ?)`,
          [subject, timeSpent, now, now],
          (_, result) => {
            // Update local state
            setProgress(prev => {
              const currentSubject = prev.subjects[subject] || { timeSpent: 0, sessions: 0 };
              return {
                ...prev,
                totalSessions: prev.totalSessions + 1,
                totalTime: prev.totalTime + timeSpent,
                subjects: {
                  ...prev.subjects,
                  [subject]: {
                    timeSpent: currentSubject.timeSpent + timeSpent,
                    sessions: currentSubject.sessions + 1,
                    lastStudyDate: now,
                  },
                },
              };
            });
          }
        );

        // Record study session
        tx.executeSql(
          `INSERT INTO study_sessions (subject, duration, topics_covered, ai_interactions, created_at)
           VALUES (?, ?, ?, ?, ?)`,
          [subject, timeSpent, JSON.stringify(topics), 0, now]
        );
      });
    } catch (error) {
      console.error('Error updating progress:', error);
    }
  };

  const addFlashcard = async (question, answer, subject, difficulty = 'medium') => {
    if (!db) return;

    try {
      const now = new Date().toISOString();
      
      db.transaction(tx => {
        tx.executeSql(
          `INSERT INTO flashcards (question, answer, subject, difficulty, created_at)
           VALUES (?, ?, ?, ?, ?)`,
          [question, answer, subject, difficulty, now],
          (_, result) => {
            const newCard = {
              id: result.insertId,
              question,
              answer,
              subject,
              difficulty,
              created_at: now,
              review_count: 0,
            };
            setFlashcards(prev => [newCard, ...prev]);
          }
        );
      });
    } catch (error) {
      console.error('Error adding flashcard:', error);
    }
  };

  const updateFlashcard = async (id, updates) => {
    if (!db) return;

    try {
      const now = new Date().toISOString();
      
      db.transaction(tx => {
        tx.executeSql(
          `UPDATE flashcards SET review_count = review_count + 1, last_reviewed = ? WHERE id = ?`,
          [now, id],
          () => {
            setFlashcards(prev => 
              prev.map(card => 
                card.id === id 
                  ? { ...card, ...updates, last_reviewed: now, review_count: card.review_count + 1 }
                  : card
              )
            );
          }
        );
      });
    } catch (error) {
      console.error('Error updating flashcard:', error);
    }
  };

  const saveQuizResult = async (title, subject, questions, score, totalQuestions) => {
    if (!db) return;

    try {
      const now = new Date().toISOString();
      
      db.transaction(tx => {
        tx.executeSql(
          `INSERT INTO quizzes (title, subject, questions, score, total_questions, completed_at)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [title, subject, JSON.stringify(questions), score, totalQuestions, now],
          (_, result) => {
            const newQuiz = {
              id: result.insertId,
              title,
              subject,
              questions,
              score,
              total_questions: totalQuestions,
              completed_at: now,
            };
            setQuizzes(prev => [newQuiz, ...prev]);
          }
        );
      });
    } catch (error) {
      console.error('Error saving quiz result:', error);
    }
  };

  const getRecommendations = () => {
    // Simple recommendation algorithm based on progress
    const subjects = Object.keys(progress.subjects);
    const recommendations = [];

    if (subjects.length === 0) {
      recommendations.push({
        type: 'subject',
        title: 'Start with Mathematics',
        description: 'Begin your learning journey with basic math concepts',
        priority: 'high',
      });
    } else {
      // Find subject with least recent study
      const leastRecent = subjects.reduce((prev, current) => {
        const prevDate = progress.subjects[prev].lastStudyDate;
        const currentDate = progress.subjects[current].lastStudyDate;
        return prevDate < currentDate ? prev : current;
      });

      recommendations.push({
        type: 'subject',
        title: `Continue with ${leastRecent}`,
        description: `You haven't studied ${leastRecent} recently`,
        priority: 'medium',
      });
    }

    // Add flashcard review recommendations
    const cardsToReview = flashcards.filter(card => {
      const lastReviewed = card.last_reviewed;
      if (!lastReviewed) return true;
      
      const daysSinceReview = (Date.now() - new Date(lastReviewed).getTime()) / (1000 * 60 * 60 * 24);
      return daysSinceReview > 1; // Review cards older than 1 day
    });

    if (cardsToReview.length > 0) {
      recommendations.push({
        type: 'flashcards',
        title: `Review ${cardsToReview.length} flashcards`,
        description: 'Time to review your saved flashcards',
        priority: 'high',
      });
    }

    return recommendations;
  };

  const value = {
    progress,
    flashcards,
    quizzes,
    updateProgress,
    addFlashcard,
    updateFlashcard,
    saveQuizResult,
    getRecommendations,
    loadProgress,
  };

  return (
    <ProgressContext.Provider value={value}>
      {children}
    </ProgressContext.Provider>
  );
};
