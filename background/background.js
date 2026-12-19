// Background script for Summora Pro
// Handles API calls to OpenRouter

importScripts('../utils/reading-time.js');

const EXTENSION_VERSION = '2.8.0';
const DEFAULT_OPENROUTER_MODEL = 'openrouter/auto';
const OPENROUTER_CHAT_URL = 'https://openrouter.ai/api/v1/chat/completions';
const OPENROUTER_REFERER = 'https://github.com/yniijia/summora-pro';

chrome.runtime.onMessage.addListener((request, _sender, sendResponse) => {
  if (request?.action === 'ping') {
    sendResponse({ ok: true, version: EXTENSION_VERSION, provider: 'openrouter' });
  }
});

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
    'openrouterApiKey',
    'openrouterModel',
    'summaryLength',
    'summaryType'
  ]);

  const summaryLength = settings.summaryLength || 'medium';
  const summaryType = settings.summaryType || 'full';
  const apiKey = (settings.openrouterApiKey || '').trim();
  const model = (settings.openrouterModel || DEFAULT_OPENROUTER_MODEL).trim() || DEFAULT_OPENROUTER_MODEL;

  if (!apiKey) {
    throw new Error('OpenRouter API key not found. Please set it in Settings.');
  }

  if (!isOpenRouterApiKey(apiKey)) {
    throw new Error('This does not look like an OpenRouter key. Paste a key that starts with sk-or- from https://openrouter.ai/keys.');
  }

  const { title, content, url, wordCount } = data;
  const articleWordCount = wordCount || ReadingTime.countWords(content);

  if (!messenger.post({ type: 'start', title, url, provider: 'openrouter', summaryType, model })) {
    return;
  }

  const summary = await summarizeWithOpenRouter(title, content, apiKey, model, summaryLength, summaryType);

  if (!messenger.isConnected()) return;

  const timeMetrics = ReadingTime.calculateSaved(articleWordCount, ReadingTime.countWords(summary));

  messenger.post({
    type: 'done',
    title,
    url,
    summary,
    provider: 'openrouter',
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

function extractOpenRouterText(data) {
  const content = data?.choices?.[0]?.message?.content;

  if (typeof content === 'string') {
    return content.trim();
  }

  if (Array.isArray(content)) {
    return content
      .map((part) => {
        if (typeof part === 'string') return part;
        if (part && typeof part.text === 'string') return part.text;
        return '';
      })
      .join('')
      .trim();
  }

  return '';
}

function isOpenRouterApiKey(apiKey) {
  return apiKey.startsWith('sk-or-');
}

function formatOpenRouterError(message) {
  const text = message || 'Unknown OpenRouter error';

  if (/platform\.openai\.com\/settings\/organization\/billing/i.test(text) || /no credits remaining/i.test(text)) {
    return 'OpenRouter routed this request to OpenAI, and that OpenAI account has no credits remaining. Add OpenRouter credits at https://openrouter.ai/settings/credits, or disable the OpenAI BYOK key at https://openrouter.ai/settings/integrations if you do not want OpenRouter to bill OpenAI directly.';
  }

  return text;
}

async function readOpenRouterError(response) {
  try {
    const errorData = await response.json();
    return formatOpenRouterError(errorData.error?.message || errorData.message || response.statusText);
  } catch {
    return response.statusText;
  }
}

async function summarizeWithOpenRouter(title, content, apiKey, model, summaryLength, summaryType) {
  const promptTemplate = buildPrompt(title, content, summaryLength, summaryType);

  const response = await fetch(OPENROUTER_CHAT_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
      'HTTP-Referer': OPENROUTER_REFERER,
      'X-OpenRouter-Title': 'Summora Pro'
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
      max_tokens: 1500,
      temperature: 0.3
    })
  });

  if (!response.ok) {
    const message = await readOpenRouterError(response);
    throw new Error(`OpenRouter API error: ${message}`);
  }

  const data = await response.json();
  const summary = extractOpenRouterText(data);

  if (!summary) {
    throw new Error('OpenRouter returned an empty summary.');
  }

  return summary;
}
