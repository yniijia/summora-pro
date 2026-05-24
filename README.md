# Summora Pro ✨

![Summora Pro Logo](assets/icons/icon128.png)

Version 2.7.2

📋 Overview

Summora Pro is a powerful Chrome extension that automatically summarizes web articles using AI. With support for both OpenAI and Anthropic models, Summora Pro helps you save time by providing concise, well-formatted summaries of any article on the web.

✨ Features

- AI-powered summaries with one click
- Multiple AI providers: OpenAI (GPT-5.5, GPT-5.4, GPT-5.4 Mini) and Anthropic (Claude Opus 4.7, Claude Sonnet 4.6, Claude Haiku 4.5)
- Time saved estimate based on article vs summary word count (200 words per minute)
- Favorites system for summaries you want to keep
- History of recently summarized articles
- Smart onboarding to connect your API in about 30 seconds
- Premium 2026 UI with liquid-glass design, dark mode, and SaaS-grade contrast in Summora blue
- Customizable summary length and output type
- Clean summary output with styled section titles, never raw markdown headers

🚀 Installation

Manual Installation (Developer Mode)

1. Download or clone this repository to your local machine
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" using the toggle in the top-right corner
4. Click "Load unpacked" and select the folder containing the extension files
5. The extension should now be installed and visible in your browser toolbar

⚙️ Setup

Before using Summora Pro, you'll need to set up your API credentials:

1. Click on the Summora Pro icon in your browser toolbar
2. Go to the Settings tab
3. Choose your preferred AI provider (OpenAI or Anthropic)
4. Enter your API key for the selected provider
   - For OpenAI: Get your API key from [OpenAI Platform](https://platform.openai.com/account/api-keys)
   - For Anthropic: Get your API key from [Anthropic Console](https://console.anthropic.com/)
5. Select your preferred model and summary length
6. Click Save Settings

📝 Usage

1. Navigate to any article or blog post you want to summarize
2. Click the Summora Pro icon in your browser toolbar to open the popup
3. The summary generates automatically and appears when ready
4. Read the summary, which will include:
   - The article title
   - A well-formatted summary with styled section titles and bullet points
   - An honest time saved estimate with article and summary read times
5. Optionally, add the summary to your favorites by clicking the heart icon
6. Access your favorite summaries or history at any time through the respective tabs

🔒 Privacy & Data Usage

- Summora Pro only processes the content of the current webpage when you explicitly click to summarize it
- Your API keys are stored locally in your browser and are never sent to our servers
- Summaries are generated using your own API accounts (OpenAI or Anthropic)
- History and favorites are stored locally in your browser

🔧 Troubleshooting

If you encounter any issues:

- Make sure your API key is entered correctly in the settings
- Check that you have sufficient credits/quota on your OpenAI or Anthropic account
- Try refreshing the page before summarizing
- For pages with complex layouts, the content extraction might not be perfect

📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

👏 Credits

Developed by Tony Fiston (2025)

Icons and design elements created with care for a premium experience.

---

For support or feedback, please [create an issue](https://github.com/yniijia/summora-pro/issues) on the GitHub repository.
