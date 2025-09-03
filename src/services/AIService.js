import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

class AIService {
  constructor() {
    this.chatgptApiKey = null;
    this.geminiApiKey = null;
    this.currentProvider = 'chatgpt';
    this.isInitialized = false;
    this.loadApiKeys();
  }

  async loadApiKeys() {
    try {
      this.chatgptApiKey = await SecureStore.getItemAsync('chatgpt_api_key');
      this.geminiApiKey = await SecureStore.getItemAsync('gemini_api_key');
      this.currentProvider = await SecureStore.getItemAsync('ai_provider') || 'chatgpt';
      this.isInitialized = true;
      console.log('API keys loaded successfully');
    } catch (error) {
      console.error('Error loading API keys:', error);
      this.isInitialized = true;
    }
  }

  async setApiKey(provider, apiKey) {
    try {
      if (provider === 'chatgpt') {
        this.chatgptApiKey = apiKey;
        await SecureStore.setItemAsync('chatgpt_api_key', apiKey);
        console.log('ChatGPT API key saved');
      } else if (provider === 'gemini') {
        this.geminiApiKey = apiKey;
        await SecureStore.setItemAsync('gemini_api_key', apiKey);
        console.log('Gemini API key saved');
      }
    } catch (error) {
      console.error('Error setting API key:', error);
      throw error;
    }
  }

  async setProvider(provider) {
    try {
      this.currentProvider = provider;
      await SecureStore.setItemAsync('ai_provider', provider);
      console.log(`AI provider changed to: ${provider}`);
    } catch (error) {
      console.error('Error setting provider:', error);
      throw error;
    }
  }

  async askQuestion(question, context = '', subject = '') {
    // Wait for initialization if needed
    if (!this.isInitialized) {
      await this.loadApiKeys();
    }

    // Check if API keys are configured
    if (this.currentProvider === 'chatgpt' && this.chatgptApiKey) {
      try {
        return await this.askChatGPT(question, context, subject);
      } catch (error) {
        console.error('ChatGPT API failed, falling back to demo mode:', error);
        return this.getDemoResponse(question, context, subject);
      }
    } else if (this.currentProvider === 'gemini' && this.geminiApiKey) {
      try {
        return await this.askGemini(question, context, subject);
      } catch (error) {
        console.error('Gemini API failed, falling back to demo mode:', error);
        return this.getDemoResponse(question, context, subject);
      }
    } else {
      // Fallback to demo mode when no API keys are configured
      console.log('No API keys configured, using demo mode');
      return this.getDemoResponse(question, context, subject);
    }
  }

  getDemoResponse(question, context = '', subject = '') {
    // Demo responses for when API keys are not configured
    const demoResponses = {
      'hello': 'Hello! I\'m your AI tutor. I can help you with various subjects. What would you like to learn today?',
      'help': 'I\'m here to help you learn! You can ask me questions about any subject, and I\'ll provide clear explanations with examples.',
      'math': 'Mathematics is fascinating! I can help you with algebra, calculus, geometry, and more. What specific math topic would you like to explore?',
      'science': 'Science is all around us! I can explain concepts in physics, chemistry, biology, and other sciences. What interests you?',
      'history': 'History helps us understand the present by studying the past. I can help you explore different historical periods and events.',
      'english': 'Language and literature are powerful tools for communication. I can help you with grammar, writing, and analyzing texts.',
      'default': `Great question about ${subject || 'learning'}! Here's what I can tell you:

1. **Key Concept**: This is a fundamental principle in ${subject || 'this subject'}
2. **Explanation**: Let me break this down step by step...
3. **Example**: Here's a practical example to illustrate this concept
4. **Practice**: Try thinking about how this applies to other situations

Would you like me to explain any part in more detail or help you with related topics?

*Note: This is a demo response. Configure your API keys in Settings for real AI-powered responses.*`
    };

    // Check for specific keywords in the question
    const lowerQuestion = question.toLowerCase();
    let response = demoResponses.default;

    if (lowerQuestion.includes('hello') || lowerQuestion.includes('hi')) {
      response = demoResponses.hello;
    } else if (lowerQuestion.includes('help')) {
      response = demoResponses.help;
    } else if (lowerQuestion.includes('math') || lowerQuestion.includes('algebra') || lowerQuestion.includes('calculus')) {
      response = demoResponses.math;
    } else if (lowerQuestion.includes('science') || lowerQuestion.includes('physics') || lowerQuestion.includes('chemistry')) {
      response = demoResponses.science;
    } else if (lowerQuestion.includes('history')) {
      response = demoResponses.history;
    } else if (lowerQuestion.includes('english') || lowerQuestion.includes('grammar') || lowerQuestion.includes('writing')) {
      response = demoResponses.english;
    }

    // Simulate API delay
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          answer: response,
          provider: 'demo',
          model: 'demo-mode',
        });
      }, 1000);
    });
  }

  async askChatGPT(question, context = '', subject = '') {
    if (!this.chatgptApiKey) {
      throw new Error('ChatGPT API key not configured');
    }

    try {
      const systemPrompt = `You are an expert personal tutor. Your role is to help students learn and understand concepts clearly and effectively. 

${subject ? `Current subject: ${subject}` : ''}
${context ? `Context: ${context}` : ''}

Please provide:
1. A clear, step-by-step explanation
2. Examples when helpful
3. Encourage critical thinking
4. Ask follow-up questions to ensure understanding
5. Keep responses concise but comprehensive

Remember to be encouraging and patient.`;

      const response = await axios.post(
        'https://api.openai.com/v1/chat/completions',
        {
          model: 'gpt-3.5-turbo',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: question }
          ],
          max_tokens: 1000,
          temperature: 0.7,
        },
        {
          headers: {
            'Authorization': `Bearer ${this.chatgptApiKey}`,
            'Content-Type': 'application/json',
          },
          timeout: 30000, // 30 second timeout
        }
      );

      if (!response.data.choices || !response.data.choices[0]) {
        throw new Error('Invalid response from ChatGPT API');
      }

      return {
        answer: response.data.choices[0].message.content,
        provider: 'chatgpt',
        model: 'gpt-3.5-turbo',
      };
    } catch (error) {
      console.error('ChatGPT API error:', error);
      if (error.response) {
        // API error response
        throw new Error(`ChatGPT API error: ${error.response.status} - ${error.response.data?.error?.message || 'Unknown error'}`);
      } else if (error.request) {
        // Network error
        throw new Error('Network error: Unable to connect to ChatGPT API');
      } else {
        // Other error
        throw new Error('Failed to get response from ChatGPT');
      }
    }
  }

  async askGemini(question, context = '', subject = '') {
    if (!this.geminiApiKey) {
      throw new Error('Gemini API key not configured');
    }

    try {
      const prompt = `You are an expert personal tutor. Your role is to help students learn and understand concepts clearly and effectively.

${subject ? `Current subject: ${subject}` : ''}
${context ? `Context: ${context}` : ''}

Student question: ${question}

Please provide:
1. A clear, step-by-step explanation
2. Examples when helpful
3. Encourage critical thinking
4. Ask follow-up questions to ensure understanding
5. Keep responses concise but comprehensive

Remember to be encouraging and patient.`;

      const response = await axios.post(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${this.geminiApiKey}`,
        {
          contents: [
            {
              parts: [
                {
                  text: prompt
                }
              ]
            }
          ],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 1000,
          },
        },
        {
          timeout: 30000, // 30 second timeout
        }
      );

      if (!response.data.candidates || !response.data.candidates[0] || !response.data.candidates[0].content) {
        throw new Error('Invalid response from Gemini API');
      }

      return {
        answer: response.data.candidates[0].content.parts[0].text,
        provider: 'gemini',
        model: 'gemini-pro',
      };
    } catch (error) {
      console.error('Gemini API error:', error);
      if (error.response) {
        // API error response
        throw new Error(`Gemini API error: ${error.response.status} - ${error.response.data?.error?.message || 'Unknown error'}`);
      } else if (error.request) {
        // Network error
        throw new Error('Network error: Unable to connect to Gemini API');
      } else {
        // Other error
        throw new Error('Failed to get response from Gemini');
      }
    }
  }

  async generateQuiz(subject, topic, difficulty = 'medium', numQuestions = 5) {
    const prompt = `Generate a ${difficulty} difficulty quiz about ${topic} in ${subject}. 
    Create ${numQuestions} multiple choice questions with 4 options each.
    Return the response in JSON format:
    {
      "title": "Quiz Title",
      "questions": [
        {
          "question": "Question text",
          "options": ["A", "B", "C", "D"],
          "correctAnswer": 0,
          "explanation": "Why this is correct"
        }
      ]
    }`;

    try {
      const response = await this.askQuestion(prompt, '', subject);
      
      // Try to parse JSON from the response
      const jsonMatch = response.answer.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      } else {
        // Fallback: create a simple quiz structure
        return {
          title: `${subject} Quiz - ${topic}`,
          questions: [
            {
              question: "Sample question about " + topic,
              options: ["Option A", "Option B", "Option C", "Option D"],
              correctAnswer: 0,
              explanation: "This is a sample explanation"
            }
          ]
        };
      }
    } catch (error) {
      console.error('Error generating quiz:', error);
      throw new Error('Failed to generate quiz');
    }
  }

  async generateFlashcards(subject, topic, numCards = 5) {
    const prompt = `Generate ${numCards} flashcards about ${topic} in ${subject}.
    Create question-answer pairs that are clear and educational.
    Return the response in JSON format:
    {
      "flashcards": [
        {
          "question": "Question text",
          "answer": "Answer text",
          "difficulty": "easy|medium|hard"
        }
      ]
    }`;

    try {
      const response = await this.askQuestion(prompt, '', subject);
      
      // Try to parse JSON from the response
      const jsonMatch = response.answer.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      } else {
        // Fallback: create simple flashcards
        return {
          flashcards: [
            {
              question: `What is ${topic}?`,
              answer: `A concept in ${subject}`,
              difficulty: "medium"
            }
          ]
        };
      }
    } catch (error) {
      console.error('Error generating flashcards:', error);
      throw new Error('Failed to generate flashcards');
    }
  }

  async testApiConnection(provider) {
    try {
      if (provider === 'chatgpt') {
        if (!this.chatgptApiKey) {
          return { success: false, message: 'ChatGPT API key not configured' };
        }
        
        const response = await axios.post(
          'https://api.openai.com/v1/chat/completions',
          {
            model: 'gpt-3.5-turbo',
            messages: [{ role: 'user', content: 'Hello' }],
            max_tokens: 10,
          },
          {
            headers: {
              'Authorization': `Bearer ${this.chatgptApiKey}`,
              'Content-Type': 'application/json',
            },
            timeout: 10000,
          }
        );
        
        return { success: true, message: 'ChatGPT API connection successful' };
      } else if (provider === 'gemini') {
        if (!this.geminiApiKey) {
          return { success: false, message: 'Gemini API key not configured' };
        }
        
        const response = await axios.post(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${this.geminiApiKey}`,
          {
            contents: [{ parts: [{ text: 'Hello' }] }],
            generationConfig: { maxOutputTokens: 10 },
          },
          { timeout: 10000 }
        );
        
        return { success: true, message: 'Gemini API connection successful' };
      }
    } catch (error) {
      console.error(`API test error for ${provider}:`, error);
      if (error.response) {
        return { 
          success: false, 
          message: `API error: ${error.response.status} - ${error.response.data?.error?.message || 'Unknown error'}` 
        };
      } else if (error.request) {
        return { success: false, message: 'Network error: Unable to connect to API' };
      } else {
        return { success: false, message: 'Connection test failed' };
      }
    }
  }

  async getLearningRecommendations(subject, currentLevel, goals) {
    const prompt = `Based on the following information, provide personalized learning recommendations:
    Subject: ${subject}
    Current Level: ${currentLevel}
    Learning Goals: ${goals}
    
    Provide recommendations in JSON format:
    {
      "recommendations": [
        {
          "type": "topic|resource|practice",
          "title": "Recommendation title",
          "description": "Detailed description",
          "priority": "high|medium|low",
          "estimatedTime": "time estimate"
        }
      ]
    }`;

    try {
      const response = await this.askQuestion(prompt, '', subject);
      
      const jsonMatch = response.answer.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      } else {
        return {
          recommendations: [
            {
              type: "topic",
              title: "Continue with current topics",
              description: "Focus on mastering current concepts before moving forward",
              priority: "medium",
              estimatedTime: "30 minutes"
            }
          ]
        };
      }
    } catch (error) {
      console.error('Error getting recommendations:', error);
      throw new Error('Failed to get recommendations');
    }
  }

  async testApiConnection(provider) {
    try {
      if (provider === 'chatgpt') {
        if (!this.chatgptApiKey) {
          return { success: false, message: 'ChatGPT API key not configured' };
        }
        
        const response = await axios.post(
          'https://api.openai.com/v1/chat/completions',
          {
            model: 'gpt-3.5-turbo',
            messages: [{ role: 'user', content: 'Hello' }],
            max_tokens: 10,
          },
          {
            headers: {
              'Authorization': `Bearer ${this.chatgptApiKey}`,
              'Content-Type': 'application/json',
            },
            timeout: 10000,
          }
        );
        
        return { success: true, message: 'ChatGPT API connection successful' };
      } else if (provider === 'gemini') {
        if (!this.geminiApiKey) {
          return { success: false, message: 'Gemini API key not configured' };
        }
        
        const response = await axios.post(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${this.geminiApiKey}`,
          {
            contents: [{ parts: [{ text: 'Hello' }] }],
            generationConfig: { maxOutputTokens: 10 },
          },
          { timeout: 10000 }
        );
        
        return { success: true, message: 'Gemini API connection successful' };
      }
    } catch (error) {
      console.error(`API test error for ${provider}:`, error);
      if (error.response) {
        return { 
          success: false, 
          message: `API error: ${error.response.status} - ${error.response.data?.error?.message || 'Unknown error'}` 
        };
      } else if (error.request) {
        return { success: false, message: 'Network error: Unable to connect to API' };
      } else {
        return { success: false, message: 'Connection test failed' };
      }
    }
  }
}

export default new AIService();
