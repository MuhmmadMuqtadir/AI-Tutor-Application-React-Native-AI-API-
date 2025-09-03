import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

class NotificationService {
  constructor() {
    this.expoPushToken = null;
    this.notificationsEnabled = true;
    this.loadSettings();
  }

  async loadSettings() {
    try {
      const notificationsEnabled = await SecureStore.getItemAsync('notifications_enabled');
      this.notificationsEnabled = notificationsEnabled !== 'false';
    } catch (error) {
      console.error('Error loading notification settings:', error);
    }
  }

  async setNotificationsEnabled(enabled) {
    try {
      this.notificationsEnabled = enabled;
      await SecureStore.setItemAsync('notifications_enabled', enabled.toString());
    } catch (error) {
      console.error('Error setting notifications enabled:', error);
    }
  }

  async registerForPushNotificationsAsync() {
    if (!this.notificationsEnabled) {
      return null;
    }

    let token;

    if (Device.isDevice) {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      
      if (finalStatus !== 'granted') {
        console.log('Failed to get push token for push notification!');
        return null;
      }
      
      token = (await Notifications.getExpoPushTokenAsync({
        projectId: 'your-project-id', // Replace with your Expo project ID
      })).data;
    } else {
      console.log('Must use physical device for Push Notifications');
    }

    if (Platform.OS === 'android') {
      Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#FF231F7C',
      });
    }

    this.expoPushToken = token;
    return token;
  }

  async scheduleLocalNotification(title, body, trigger = null) {
    if (!this.notificationsEnabled) {
      return;
    }

    try {
      const defaultTrigger = {
        hour: 9,
        minute: 0,
        repeats: true,
      };

      const notificationTrigger = trigger || defaultTrigger;

      await Notifications.scheduleNotificationAsync({
        content: {
          title: title,
          body: body,
          sound: true,
          priority: Notifications.AndroidNotificationPriority.HIGH,
        },
        trigger: notificationTrigger,
      });
    } catch (error) {
      console.error('Error scheduling notification:', error);
    }
  }

  async scheduleStudyReminder(hour = 9, minute = 0) {
    try {
      await this.scheduleLocalNotification(
        'Time to Study! 📚',
        'Your AI tutor is ready to help you learn. Start your daily study session now!',
        {
          hour: hour,
          minute: minute,
          repeats: true,
        }
      );
    } catch (error) {
      console.error('Error scheduling study reminder:', error);
    }
  }

  async scheduleFlashcardReminder() {
    try {
      await this.scheduleLocalNotification(
        'Review Your Flashcards! 🗂️',
        'Don\'t forget to review your saved flashcards to reinforce your learning.',
        {
          hour: 18,
          minute: 0,
          repeats: true,
        }
      );
    } catch (error) {
      console.error('Error scheduling flashcard reminder:', error);
    }
  }

  async scheduleStreakReminder() {
    try {
      await this.scheduleLocalNotification(
        'Keep Your Streak Alive! 🔥',
        'You\'re on a learning streak! Don\'t break it - study for just 10 minutes today.',
        {
          hour: 20,
          minute: 0,
          repeats: true,
        }
      );
    } catch (error) {
      console.error('Error scheduling streak reminder:', error);
    }
  }

  async sendImmediateNotification(title, body) {
    if (!this.notificationsEnabled) {
      return;
    }

    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: title,
          body: body,
          sound: true,
          priority: Notifications.AndroidNotificationPriority.HIGH,
        },
        trigger: null, // Send immediately
      });
    } catch (error) {
      console.error('Error sending immediate notification:', error);
    }
  }

  async cancelAllNotifications() {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
    } catch (error) {
      console.error('Error canceling notifications:', error);
    }
  }

  async getScheduledNotifications() {
    try {
      const notifications = await Notifications.getAllScheduledNotificationsAsync();
      return notifications;
    } catch (error) {
      console.error('Error getting scheduled notifications:', error);
      return [];
    }
  }

  // Study session completion notification
  async notifyStudySessionComplete(duration, subject) {
    await this.sendImmediateNotification(
      'Great Job! 🎉',
      `You completed a ${duration}-minute study session in ${subject}. Keep up the excellent work!`
    );
  }

  // Quiz completion notification
  async notifyQuizComplete(score, totalQuestions, subject) {
    const percentage = Math.round((score / totalQuestions) * 100);
    let message = '';
    
    if (percentage >= 80) {
      message = `Excellent! You scored ${score}/${totalQuestions} (${percentage}%) in ${subject}!`;
    } else if (percentage >= 60) {
      message = `Good work! You scored ${score}/${totalQuestions} (${percentage}%) in ${subject}. Keep practicing!`;
    } else {
      message = `You scored ${score}/${totalQuestions} (${percentage}%) in ${subject}. Don't give up, review the material and try again!`;
    }

    await this.sendImmediateNotification('Quiz Complete! 📝', message);
  }

  // Streak milestone notification
  async notifyStreakMilestone(streak) {
    let message = '';
    if (streak === 7) {
      message = 'Congratulations! You\'ve maintained a 7-day study streak! 🎉';
    } else if (streak === 30) {
      message = 'Amazing! You\'ve studied for 30 consecutive days! 🏆';
    } else if (streak === 100) {
      message = 'Incredible! You\'ve reached a 100-day study streak! 🚀';
    } else {
      message = `You're on a ${streak}-day study streak! Keep it up! 🔥`;
    }

    await this.sendImmediateNotification('Streak Milestone! 🔥', message);
  }

  // New flashcard set notification
  async notifyNewFlashcards(subject, count) {
    await this.sendImmediateNotification(
      'New Flashcards Available! 🗂️',
      `${count} new flashcards have been created for ${subject}. Review them to reinforce your learning!`
    );
  }

  // Learning goal achievement notification
  async notifyGoalAchievement(goal) {
    await this.sendImmediateNotification(
      'Goal Achieved! 🎯',
      `Congratulations! You've achieved your learning goal: ${goal}`
    );
  }

  // Setup default notification schedule
  async setupDefaultNotifications() {
    try {
      await this.scheduleStudyReminder(9, 0); // Daily at 9 AM
      await this.scheduleFlashcardReminder(); // Daily at 6 PM
      await this.scheduleStreakReminder(); // Daily at 8 PM
    } catch (error) {
      console.error('Error setting up default notifications:', error);
    }
  }

  // Get notification settings
  getNotificationSettings() {
    return {
      enabled: this.notificationsEnabled,
      expoPushToken: this.expoPushToken,
    };
  }
}

export default new NotificationService();
