// Background script for Summora Pro
// Handles API calls to OpenAI and Anthropic

importScripts('../utils/reading-time.js');
const DEFAULT_OPENAI_MODEL = 'gpt-5.5';
const DEFAULT_ANTHROPIC_MODEL = 'claude-sonnet-4-6';

chrome.runtime.onConnect.addListener((port) => {
  if (port.name !== 'summarize-stream') return;

  const messenger = createPortMessenger(port);

  port.onMessage.addListener((request) => {
    if (request.action === 'summarize') {
      summarizeContent(request, messenger).catch((error) => {
        messenger.post({ type: 'error', error: error.message });
      });
    }
  });
});

function createPortMessenger(port) {
  let connected = true;

  port.onDisconnect.addListener(() => {
    connected = false;
  });

  return {
    post(message) {
      if (!connected) return false;
      try {
        port.postMessage(message);
        return true;
      } catch {
        connected = false;
        return false;
      }
    },
    isConnected() {
      return connected;
    }
  };
}

async function summarizeContent(data, messenger) {
  const settings = await chrome.storage.sync.get([
    'apiProvider',
    'openaiApiKey',
    'openaiModel',
    'anthropicApiKey',
    'anthropicModel',
    'summaryLength',
    'summaryType'
  ]);

  const provider = settings.apiProvider || 'anthropic';
  const summaryLength = settings.summaryLength || 'medium';
  const summaryType = settings.summaryType || 'full';
  const apiKey = provider === 'openai' ? settings.openaiApiKey : settings.anthropicApiKey;

  if (!apiKey) {
    throw new Error('API key not found. Please set it in Settings.');
  }

  const { title, content, url, wordCount } = data;
  const articleWordCount = wordCount || ReadingTime.countWords(content);
  const model = provider === 'openai'
    ? (settings.openaiModel || DEFAULT_OPENAI_MODEL)
    : (settings.anthropicModel || DEFAULT_ANTHROPIC_MODEL);

  if (!messenger.post({ type: 'start', title, url, provider, summaryType, model })) {
    return;
  }

  let summary;
  if (provider === 'openai') {
    summary = await summarizeWithOpenAI(title, content, apiKey, model, summaryLength, summaryType);
  } else {
    summary = await summarizeWithAnthropic(title, content, apiKey, model, summaryLength, summaryType);
  }

  if (!messenger.isConnected()) return;

  const timeMetrics = ReadingTime.calculateSaved(articleWordCount, ReadingTime.countWords(summary));

  messenger.post({
    type: 'done',
    title,
    url,
    summary,
    provider,
    summaryType,
    model,
    articleWordCount: timeMetrics.articleWordCount,
    summaryWordCount: timeMetrics.summaryWordCount,
    articleReadLabel: timeMetrics.articleReadLabel,
    summaryReadLabel: timeMetrics.summaryReadLabel,
    timeSavedLabel: timeMetrics.timeSavedLabel,
    timeSavedMinutes: timeMetrics.savedMinutes,
    timeSaved: Math.floor(timeMetrics.savedMinutes)
  });
}

function buildPrompt(title, content, summaryLength, summaryType) {
  const lengthMap = {
    short: 'Provide a concise summary with 5-7 key takeaways (around 150 words total).',
    medium: 'Provide a comprehensive summary with 8-10 key takeaways (around 250 words total).',
    long: 'Provide a detailed summary with 12-15 key takeaways (around 400 words total).'
  };

  const lengthInstruction = lengthMap[summaryLength] || lengthMap.medium;

  if (summaryType === 'takeaways') {
    return `
      You are Summora Pro, an AI assistant specialized in creating high-quality, actionable key takeaways from web articles.

      Please extract the most important key takeaways from the following article titled "${title}".

      ${lengthInstruction}

      Format your response as follows:
      - Present ONLY a list of bullet points (•) with the most important, actionable insights
      - Each bullet point should be concise (1-2 sentences) but informative
      - Focus on actionable insights, key statistics, main conclusions, and practical information
      - Use bold text for any critical numbers, names, or terms within each bullet point
      - Ensure each bullet point can stand alone as a valuable piece of information

      Important formatting requirements:
      - Use the bullet point symbol (•) not dashes (-)
      - Make the bullet points visually distinct with proper spacing
      - Bold important terms using markdown bold notation
      - Do NOT include any title, introductory text or paragraphs - ONLY bullet points
      - Never use #, ##, ###, or any hash-prefixed markdown headings

      Focus on information that a busy professional would find most valuable - insights they can immediately understand and potentially act upon.

      Here's the article content:

      ${content}
    `;
  }

  return `
    You are Summora Pro, an AI assistant specialized in creating high-quality summaries of web articles.

    Please summarize the following article titled "${title}".

    ${lengthInstruction}

    Format the summary with:
    - Do NOT include the article title at the beginning
    - Use plain text section titles in bold using **double asterisks**, never hash headings
    - Bullet points (•) for key takeaways (not dashes)
    - Well-structured paragraphs with appropriate spacing

    Important:
    - Do NOT include the article title in your summary
    - Never use #, ##, ###, or any hash-prefixed markdown headings
    - Strictly adhere to the length requirements specified above. This is critical.
    - Ensure the summary is visually appealing with good spacing between sections.
    - Use the bullet point symbol (•) not dashes (-)

    Focus on the most important information, main arguments, key points, and conclusions.
    Maintain a neutral tone and ensure the summary is self-contained and understandable without the original article.

    Here's the article content:

    ${content}
  `;
}

async function summarizeWithOpenAI(title, content, apiKey, model, summaryLength, summaryType) {
  const promptTemplate = buildPrompt(title, content, summaryLength, summaryType);

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      messages: [
        {
          role: 'system',
          content: 'You are Summora Pro, an AI assistant specialized in creating high-quality summaries and key takeaways from web articles.'
        },
        {
          role: 'user',
          content: promptTemplate
        }
      ],
      max_completion_tokens: 1500
    })
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(`OpenAI API error: ${errorData.error?.message || response.statusText}`);
  }

  const data = await response.json();
  const summary = data.choices?.[0]?.message?.content?.trim();

  if (!summary) {
    throw new Error('OpenAI returned an empty summary.');
  }

  return summary;
}

async function summarizeWithAnthropic(title, content, apiKey, model, summaryLength, summaryType) {
  const promptTemplate = buildPrompt(title, content, summaryLength, summaryType);

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true'
    },
    body: JSON.stringify({
      model,
      max_tokens: 1500,
      temperature: 0.3,
      messages: [{ role: 'user', content: promptTemplate }]
    })
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(`Anthropic API error: ${errorData.error?.message || response.statusText}`);
  }

  const data = await response.json();
  const summary = data.content?.[0]?.text?.trim();

  if (!summary) {
    throw new Error('Anthropic returned an empty summary.');
  }

  return summary;
}
