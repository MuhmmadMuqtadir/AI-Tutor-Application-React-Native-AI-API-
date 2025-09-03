# API Setup Guide

## Getting Started with AI APIs

This app supports two AI providers: **ChatGPT (OpenAI)** and **Google Gemini**. To use real AI responses instead of demo mode, you'll need to configure API keys.

## ChatGPT (OpenAI) Setup

1. **Get an API Key:**
   - Go to [OpenAI Platform](https://platform.openai.com/)
   - Sign up or log in to your account
   - Navigate to "API Keys" in your dashboard
   - Click "Create new secret key"
   - Copy the API key (starts with `sk-`)

2. **Configure in App:**
   - Open the app and go to **Settings**
   - Tap "API Keys"
   - Select "ChatGPT"
   - Paste your API key
   - Tap "Save"

## Google Gemini Setup

1. **Get an API Key:**
   - Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
   - Sign in with your Google account
   - Click "Create API Key"
   - Copy the API key (starts with `AIza`)

2. **Configure in App:**
   - Open the app and go to **Settings**
   - Tap "API Keys"
   - Select "Gemini"
   - Paste your API key
   - Tap "Save"

## Testing Your Setup

1. **Test Connection:**
   - In Settings, tap "Test Connection"
   - The app will verify your API key and connection
   - You'll see a success or error message

2. **Try the Chat:**
   - Go to the **Tutor** tab
   - Ask a question
   - If configured correctly, you'll get real AI responses
   - If not configured, you'll see demo responses

## Troubleshooting

### Common Issues:

1. **"API key not configured"**
   - Make sure you've saved your API key in Settings
   - Check that you selected the correct provider

2. **"Network error"**
   - Check your internet connection
   - Try again in a few moments

3. **"API error: 401"**
   - Your API key is invalid or expired
   - Generate a new API key and update it

4. **"API error: 429"**
   - You've exceeded your API usage limits
   - Wait a while or upgrade your API plan

### Demo Mode

If you don't want to use real APIs, the app will automatically use demo mode, which provides sample responses for testing purposes.

## Security Notes

- API keys are stored securely on your device
- Keys are never shared or transmitted to our servers
- You can delete your API keys anytime in Settings
- Each API call uses your own API quota

## Cost Information

- **ChatGPT**: Pay per use, typically $0.002 per 1K tokens
- **Gemini**: Free tier available, then pay per use
- Check your provider's pricing for current rates

## Support

If you're having trouble:
1. Test your connection in Settings
2. Check your API provider's status page
3. Verify your API key is correct
4. Ensure you have sufficient API credits
