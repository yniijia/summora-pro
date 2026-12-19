document.addEventListener('DOMContentLoaded', () => {
  const EXTENSION_VERSION = '2.8.0';
  const DEFAULT_OPENROUTER_MODEL = 'openrouter/auto';
  const FALLBACK_OPENROUTER_MODELS = [
    { id: 'openrouter/auto', name: 'Auto Router' }
  ];

  const ICONS = {
    heart: (filled) => filled
      ? '<svg class="icon" viewBox="0 0 24 24" fill="currentColor" stroke="none" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>'
      : '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
    copy: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    check: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>',
    list: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>',
    alignLeft: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="17" y1="10" x2="3" y2="10"/><line x1="21" y1="6" x2="3" y2="6"/><line x1="21" y1="14" x2="3" y2="14"/><line x1="17" y1="18" x2="3" y2="18"/></svg>',
    trash: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
    eye: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>',
    eyeOff: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>'
  };

  const navSegments = document.querySelectorAll('.nav-segment');
  const tabContents = document.querySelectorAll('.tab-content');
  const openrouterApiKeyInput = document.getElementById('openrouter-api-key');
  const openrouterModelSelect = document.getElementById('openrouter-model');
  const openrouterModelSearch = document.getElementById('openrouter-model-search');
  const openrouterModelStatus = document.getElementById('openrouter-model-status');
  const saveSettingsBtn = document.querySelector('.save-settings-btn');
  const settingsStatus = document.querySelector('.settings-status');
  const settingsTab = document.getElementById('settings-tab');
  const toast = document.getElementById('toast');
  const onboardingCard = document.getElementById('onboarding-card');
  const onboardingSubtitle = document.getElementById('onboarding-subtitle');
  const onboardingFootnote = document.getElementById('onboarding-footnote');
  const onboardingCta = document.getElementById('onboarding-cta');
  const loadingContainer = document.querySelector('.loading-container');
  const summaryContainer = document.querySelector('.summary-container');
  const articleTitle = document.querySelector('.article-title');
  const summaryContent = document.querySelector('.summary-content');
  const timeSaved = document.querySelector('.time-saved strong');
  const timeSavedBreakdown = document.getElementById('time-saved-breakdown');
  const favoriteBtn = document.querySelector('.favorite-btn');
  const copyBtn = document.querySelector('.copy-btn');
  const clearHistoryBtn = document.querySelector('.clear-history-btn');
  const favoritesListEl = document.querySelector('.favorites-list');
  const historyListEl = document.querySelector('.history-list');
  const favoritesEmptyState = document.querySelector('#favorites-tab .empty-state');
  const historyEmptyState = document.querySelector('#history-tab .empty-state');
  const summaryTypeToggle = document.getElementById('summary-type');
  const toggleViewBtn = document.querySelector('.toggle-view-btn');

  let currentTab = 'summary';
  let currentSummary = null;
  let favorites = [];
  let history = [];
  let toastTimeout = null;
  let streamPort = null;
  let summarizeTimer = null;
  let streamGeneration = 0;
  let isSummarizing = false;
  let openRouterModels = [...FALLBACK_OPENROUTER_MODELS];
  let selectedOpenRouterModel = DEFAULT_OPENROUTER_MODEL;

  init();

  function requestSummarize() {
    clearTimeout(summarizeTimer);
    summarizeTimer = setTimeout(() => {
      switchTab('summary');
      summarizeCurrentPage();
    }, 150);
  }

  function init() {
    initActionButtons();
    loadSettings();
    loadFavorites();
    loadHistory();
    setupEventListeners();
    setupScrollIndicators();

    const activeSegment = document.querySelector('.nav-segment.active');
    if (activeSegment) currentTab = activeSegment.dataset.tab;

    ensureOpenRouterWorker().then((isCurrentWorker) => {
      if (!isCurrentWorker) {
        showError('Reload Summora Pro on the extensions page of your Chromium browser so the OpenRouter update can take effect. In Chrome, that page is chrome://extensions.');
        return;
      }

      chrome.storage.sync.get(['openrouterApiKey', 'openaiApiKey', 'anthropicApiKey'], (result) => {
        if (!hasApiKey(result)) {
          showOnboarding(result);
          return;
        }
        hideOnboarding();
        if (currentTab === 'summary') {
          requestSummarize();
        }
      });
    });
  }

  function hasApiKey(settings) {
    return Boolean(settings.openrouterApiKey && settings.openrouterApiKey.trim());
  }

  function isOpenRouterApiKey(apiKey) {
    return (apiKey || '').trim().startsWith('sk-or-');
  }

  function ensureOpenRouterWorker() {
    return new Promise((resolve) => {
      try {
        chrome.runtime.sendMessage({ action: 'ping' }, (response) => {
          if (chrome.runtime.lastError || !response?.ok || response.provider !== 'openrouter' || response.version !== EXTENSION_VERSION) {
            resolve(false);
            return;
          }
          resolve(true);
        });
      } catch {
        resolve(false);
      }
    });
  }

  function showOnboarding(settings = {}) {
    const upgradingFromLegacyProvider = Boolean(
      (settings.openaiApiKey && settings.openaiApiKey.trim()) ||
      (settings.anthropicApiKey && settings.anthropicApiKey.trim())
    );

    if (onboardingSubtitle) {
      onboardingSubtitle.textContent = upgradingFromLegacyProvider
        ? 'This version uses OpenRouter. Your previous OpenAI or Anthropic key is no longer used.'
        : 'Summarize any article in seconds with OpenRouter. Your key stays on your device.';
    }

    if (onboardingFootnote) {
      onboardingFootnote.textContent = upgradingFromLegacyProvider
        ? 'Reload the extension if you just updated, then add an OpenRouter key'
        : 'Takes about 30 seconds to set up';
    }

    onboardingCard?.classList.remove('hidden');
    loadingContainer.classList.add('hidden');
    summaryContainer.classList.add('hidden');
  }

  function hideOnboarding() {
    onboardingCard?.classList.add('hidden');
  }

  function initActionButtons() {
    favoriteBtn.innerHTML = ICONS.heart(false);
    copyBtn.innerHTML = ICONS.copy;
    toggleViewBtn.innerHTML = ICONS.list;
  }

  function formatLegacyTimeSaved(summary) {
    if (summary.timeSavedLabel) return summary.timeSavedLabel;
    if (typeof summary.timeSaved === 'number') {
      return ReadingTime.formatSavedTime(summary.timeSaved);
    }
    return summary.timeSaved || '< 1 min';
  }

  function updateTimeSavedDisplay(summary) {
    if (!summary) return;

    timeSaved.textContent = formatLegacyTimeSaved(summary);

    if (!timeSavedBreakdown) return;

    if (summary.articleReadLabel && summary.summaryReadLabel) {
      timeSavedBreakdown.textContent = `Article ~${summary.articleReadLabel} · Summary ~${summary.summaryReadLabel}`;
      timeSavedBreakdown.classList.remove('hidden');
      return;
    }

    timeSavedBreakdown.textContent = '';
    timeSavedBreakdown.classList.add('hidden');
  }

  function showToast(message, type = 'success') {
    toast.textContent = message;
    toast.className = `toast visible ${type}`;
    if (toastTimeout) clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => toast.classList.remove('visible'), 2800);
  }

  function setupEventListeners() {
    navSegments.forEach(segment => {
      segment.addEventListener('click', () => switchTab(segment.dataset.tab));
    });

    saveSettingsBtn.addEventListener('click', saveSettings);
    openrouterModelSearch?.addEventListener('input', () => {
      renderOpenRouterModels(openrouterModelSearch.value, selectedOpenRouterModel);
    });
    openrouterModelSelect?.addEventListener('change', () => {
      selectedOpenRouterModel = openrouterModelSelect.value || DEFAULT_OPENROUTER_MODEL;
    });
    favoriteBtn.addEventListener('click', toggleFavorite);
    copyBtn.addEventListener('click', copyToClipboard);
    clearHistoryBtn.addEventListener('click', clearHistory);

    onboardingCta?.addEventListener('click', () => {
      switchTab('settings');
      settingsTab?.classList.add('highlight-settings');
      setTimeout(() => settingsTab?.classList.remove('highlight-settings'), 3000);
    });

    document.querySelectorAll('.toggle-key-btn').forEach(btn => {
      btn.addEventListener('click', () => toggleApiKeyVisibility(btn));
    });

    if (summaryTypeToggle) {
      summaryTypeToggle.addEventListener('change', function() {
        chrome.storage.sync.set({ summaryType: this.value });
      });
    }

    if (toggleViewBtn) {
      toggleViewBtn.addEventListener('click', toggleSummaryView);
    }
  }

  function toggleApiKeyVisibility(btn) {
    const input = document.getElementById(btn.dataset.target);
    const isPassword = input.type === 'password';
    input.type = isPassword ? 'text' : 'password';
    btn.innerHTML = isPassword ? ICONS.eyeOff : ICONS.eye;
    btn.setAttribute('aria-label', isPassword ? 'Hide API key' : 'Show API key');
  }

  function setupScrollIndicators() {
    document.querySelectorAll('.tab-content').forEach(tabContent => {
      tabContent.addEventListener('scroll', function() {
        this.classList.toggle('scrolled', this.scrollTop > 20);
      });
    });
  }

  function switchTab(tabName) {
    currentTab = tabName;

    navSegments.forEach(segment => {
      const isActive = segment.dataset.tab === tabName;
      segment.classList.toggle('active', isActive);
      segment.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });

    tabContents.forEach(content => {
      if (content.id === `${tabName}-tab`) {
        content.classList.add('active');
        if (tabName === 'summary' && currentSummary) {
          articleTitle.textContent = currentSummary.title;
          updateTimeSavedDisplay(currentSummary);
          updateFavoriteButtonState();
        }
      } else {
        content.classList.remove('active');
      }
    });

    if (tabName === 'favorites') renderFavorites();
    else if (tabName === 'history') renderHistory();
  }

  function isTextChatModel(model) {
    const outputModalities = model?.architecture?.output_modalities;
    if (Array.isArray(outputModalities) && outputModalities.length > 0) {
      return outputModalities.includes('text');
    }

    const modality = model?.architecture?.modality || '';
    return !modality || modality.includes('text');
  }

  function normalizeOpenRouterModels(models) {
    const uniqueModels = new Map();

    (models || []).forEach((model) => {
      if (!model?.id || !isTextChatModel(model)) return;
      uniqueModels.set(model.id, {
        id: model.id,
        name: model.name || model.id
      });
    });

    if (!uniqueModels.has(DEFAULT_OPENROUTER_MODEL)) {
      uniqueModels.set(DEFAULT_OPENROUTER_MODEL, { id: DEFAULT_OPENROUTER_MODEL, name: 'Auto Router' });
    }

    return [...uniqueModels.values()].sort((a, b) => {
      if (a.id === DEFAULT_OPENROUTER_MODEL) return -1;
      if (b.id === DEFAULT_OPENROUTER_MODEL) return 1;
      return a.name.localeCompare(b.name);
    });
  }

  function renderOpenRouterModels(query, selectedId) {
    if (!openrouterModelSelect) return;

    const normalizedQuery = (query || '').trim().toLowerCase();
    const filteredModels = openRouterModels.filter((model) => {
      if (!normalizedQuery) return true;
      return model.id.toLowerCase().includes(normalizedQuery) || model.name.toLowerCase().includes(normalizedQuery);
    });

    const modelsToRender = [...filteredModels];
    if (selectedId && !modelsToRender.some((model) => model.id === selectedId)) {
      const selectedModel = openRouterModels.find((model) => model.id === selectedId);
      modelsToRender.unshift(selectedModel || { id: selectedId, name: selectedId });
    }

    openrouterModelSelect.innerHTML = '';

    if (modelsToRender.length === 0) {
      const emptyOption = document.createElement('option');
      emptyOption.value = selectedId || DEFAULT_OPENROUTER_MODEL;
      emptyOption.textContent = 'No matching models';
      openrouterModelSelect.appendChild(emptyOption);
      return;
    }

    modelsToRender.forEach((model) => {
      const option = document.createElement('option');
      option.value = model.id;
      option.textContent = model.name === model.id ? model.id : `${model.name} (${model.id})`;
      openrouterModelSelect.appendChild(option);
    });

    openrouterModelSelect.value = selectedId && modelsToRender.some((model) => model.id === selectedId)
      ? selectedId
      : modelsToRender[0].id;
    selectedOpenRouterModel = openrouterModelSelect.value;
  }

  async function loadOpenRouterModels(selectedId) {
    selectedOpenRouterModel = selectedId || DEFAULT_OPENROUTER_MODEL;
    renderOpenRouterModels(openrouterModelSearch?.value || '', selectedOpenRouterModel);

    if (openrouterModelStatus) {
      openrouterModelStatus.textContent = 'Loading OpenRouter models…';
    }

    try {
      const response = await fetch('https://openrouter.ai/api/v1/models?output_modalities=text');
      if (!response.ok) {
        throw new Error('Could not load OpenRouter models.');
      }

      const payload = await response.json();
      openRouterModels = normalizeOpenRouterModels(payload.data);
      renderOpenRouterModels(openrouterModelSearch?.value || '', selectedOpenRouterModel);

      if (openrouterModelStatus) {
        openrouterModelStatus.textContent = `${openRouterModels.length} OpenRouter models available`;
      }
    } catch {
      openRouterModels = [...FALLBACK_OPENROUTER_MODELS];
      renderOpenRouterModels(openrouterModelSearch?.value || '', selectedOpenRouterModel);
      if (openrouterModelStatus) {
        openrouterModelStatus.textContent = 'Could not load the full catalog. Auto Router is still available.';
      }
    }
  }

  function loadSettings() {
    chrome.storage.sync.get([
      'openrouterApiKey',
      'openrouterModel',
      'summaryLength',
      'summaryType'
    ], (result) => {
      if (result.openrouterApiKey && openrouterApiKeyInput) {
        openrouterApiKeyInput.value = result.openrouterApiKey;
      }

      selectedOpenRouterModel = (result.openrouterModel || DEFAULT_OPENROUTER_MODEL).trim() || DEFAULT_OPENROUTER_MODEL;
      loadOpenRouterModels(selectedOpenRouterModel);

      if (result.summaryLength) {
        document.getElementById('summary-length').value = result.summaryLength;
      }

      if (summaryTypeToggle && result.summaryType) {
        summaryTypeToggle.value = result.summaryType;
      }
    });
  }

  function saveSettings() {
    const settings = {
      openrouterApiKey: (openrouterApiKeyInput?.value || '').trim(),
      openrouterModel: (openrouterModelSelect?.value || selectedOpenRouterModel || DEFAULT_OPENROUTER_MODEL).trim(),
      summaryLength: document.getElementById('summary-length').value
    };

    if (summaryTypeToggle) {
      settings.summaryType = summaryTypeToggle.value;
    }

    if (settings.openrouterApiKey && !isOpenRouterApiKey(settings.openrouterApiKey)) {
      settingsStatus.textContent = 'Use an OpenRouter key that starts with sk-or-';
      settingsStatus.classList.add('error');
      showToast('That key is not an OpenRouter key', 'error');
      return;
    }

    chrome.storage.sync.set(settings, () => {
      chrome.storage.sync.remove(['apiProvider', 'openaiApiKey', 'openaiModel', 'anthropicApiKey', 'anthropicModel']);
      settingsStatus.textContent = 'Saved';
      settingsStatus.classList.add('success');
      settingsStatus.classList.remove('error');
      showToast('Settings saved');

      if (hasApiKey(settings)) {
        hideOnboarding();
        if (currentTab === 'summary') {
          requestSummarize();
        }
      }

      setTimeout(() => {
        settingsStatus.textContent = '';
        settingsStatus.classList.remove('success');
      }, 2000);
    });
  }

  function disconnectStream() {
    if (streamPort) {
      try {
        streamPort.disconnect();
      } catch {
        // Port may already be closed
      }
      streamPort = null;
    }
    isSummarizing = false;
  }

  function closeStreamPort(port) {
    if (streamPort === port) {
      try {
        port.disconnect();
      } catch {
        // Port may already be closed
      }
      streamPort = null;
    }
    isSummarizing = false;
  }

  function startStreamingSummarize(payload) {
    streamGeneration += 1;
    const generation = streamGeneration;

    disconnectStream();
    isSummarizing = true;

    let port;
    try {
      port = chrome.runtime.connect({ name: 'summarize-stream' });
    } catch {
      isSummarizing = false;
      showError('Could not connect to Summora. Reload the extension and try again.');
      return;
    }

    streamPort = port;

    port.onMessage.addListener((message) => {
      if (generation !== streamGeneration) return;

      if (message.type === 'start') {
        hideOnboarding();
        loadingContainer.classList.remove('hidden');
        summaryContainer.classList.add('hidden');
      } else if (message.type === 'done') {
        finishSummary(message);
        closeStreamPort(port);
      } else if (message.type === 'error') {
        closeStreamPort(port);
        showError(message.error);
      }
    });

    port.onDisconnect.addListener(() => {
      if (streamPort === port) {
        streamPort = null;
      }
      if (generation === streamGeneration) {
        isSummarizing = false;
      }
    });

    try {
      port.postMessage({ action: 'summarize', ...payload });
    } catch {
      closeStreamPort(port);
      showError('Connection lost. Click the Summora icon to try again.');
    }
  }

  function finishSummary(response) {
    loadingContainer.classList.add('hidden');
    summaryContainer.classList.remove('hidden');
    isSummarizing = false;

    currentSummary = response;
    articleTitle.textContent = response.title;
    summaryContent.innerHTML = formatSummary(response.summary);
    updateTimeSavedDisplay(response);

    summaryContent.classList.remove('short', 'medium', 'long', 'takeaways', 'full');
    summaryContent.classList.add(response.summaryType || 'full');
    chrome.storage.sync.get(['summaryLength'], (result) => {
      summaryContent.classList.add(result.summaryLength || 'medium');
    });

    updateFavoriteButtonState();
    addToHistory(response);
  }

  function summarizeCurrentPage() {
    chrome.storage.sync.get(['openrouterApiKey', 'openaiApiKey', 'anthropicApiKey'], (result) => {
      if (!hasApiKey(result)) {
        showOnboarding(result);
        return;
      }

      if (!isOpenRouterApiKey(result.openrouterApiKey)) {
        showError('This does not look like an OpenRouter key. Paste a key that starts with sk-or- in Settings.');
        return;
      }

      hideOnboarding();
      loadingContainer.classList.remove('hidden');
      summaryContainer.classList.add('hidden');

      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        const activeTab = tabs[0];
        const url = activeTab.url;

        if (url.startsWith('chrome://') ||
            url.startsWith('chrome-extension://') ||
            url.startsWith('about:') ||
            url.startsWith('file://')) {
          loadingContainer.classList.add('hidden');
          showError('Cannot summarize this page type.');
          return;
        }

        chrome.tabs.sendMessage(
          activeTab.id,
          { action: 'extractContent' },
          (response) => {
            if (chrome.runtime.lastError) {
              chrome.scripting.executeScript({
                target: { tabId: activeTab.id },
                files: ['content/content.js']
              }, () => {
                setTimeout(() => summarizeCurrentPage(), 500);
              });
              return;
            }

            if (response && response.content) {
              startStreamingSummarize({
                url: activeTab.url,
                title: activeTab.title,
                content: response.content,
                wordCount: response.wordCount
              });
            } else {
              loadingContainer.classList.add('hidden');
              showError('Could not extract content from this page.');
            }
          }
        );
      });
    });
  }

  function stripMarkdownSyntax(text) {
    if (!text) return '';

    return text
      .replace(/^\s*#{1,6}\s*/gm, '')
      .replace(/\*\*(.*?)\*\*/g, '$1')
      .trim();
  }

  function formatSummary(summary) {
    if (!summary) return '';

    let formatted = summary;
    const lines = formatted.split('\n');
    if (lines.length > 1 && !lines[0].match(/[.,:;?!]$/)) {
      formatted = lines.slice(1).join('\n');
    }

    formatted = formatted
      .split('\n')
      .map((line) => {
        const trimmed = line.trim();
        const headerMatch = trimmed.match(/^#{1,6}\s*(.+)$/);
        if (headerMatch) {
          return `<strong>${headerMatch[1].replace(/\*\*(.*?)\*\*/g, '$1')}</strong>`;
        }

        return line
          .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
          .replace(/^\s*#{1,6}\s*/g, '')
          .replace(/^[•]\s+(.*?)$/, '<li>$1</li>')
          .replace(/^-\s+(.*?)$/, '<li>$1</li>');
      })
      .join('\n');

    formatted = formatted
      .replace(/<li>(.*?)<\/li>/g, (match) => '<ul>' + match + '</ul>')
      .replace(/<\/ul>\s*<ul>/g, '');

    const paragraphs = formatted.split('\n\n');
    formatted = paragraphs.map(p => {
      if (!p.trim()) return '';
      const cleaned = p.replace(/^\s*#{1,6}\s*/gm, '').trim();
      if (!cleaned) return '';
      if (cleaned.includes('<strong>') || cleaned.includes('<ul>')) return cleaned;
      return `<p>${cleaned}</p>`;
    }).join('');

    formatted = formatted
      .replace(/<\/strong><p>/g, '</strong>\n<p>')
      .replace(/<\/p><strong>/g, '</p>\n<strong>')
      .replace(/<\/p><ul>/g, '</p>\n<ul>')
      .replace(/<\/ul><p>/g, '</ul>\n<p>')
      .replace(/<p>\s*#{1,6}\s*(.*?)<\/p>/gi, '<p><strong>$1</strong></p>')
      .replace(/(^|[>\n])\s*#{1,6}\s+/gm, '$1');

    formatted = formatted.replace(/<li>/g, '<li class="enhanced-bullet">');

    chrome.storage.sync.get('summaryType', (result) => {
      summaryContent.classList.toggle('takeaways', result.summaryType === 'takeaways');
    });

    return formatted;
  }

  function showError(message) {
    loadingContainer.classList.add('hidden');
    isSummarizing = false;
    summaryContent.innerHTML = `<p class="error">${escapeHtml(message)}</p>`;
    summaryContainer.classList.remove('hidden');
  }

  function toggleFavorite() {
    if (!currentSummary) return;

    const isFavorite = isSummaryInFavorites(currentSummary.url);

    if (isFavorite) {
      favorites = favorites.filter(fav => fav.url !== currentSummary.url);
      favoriteBtn.innerHTML = ICONS.heart(false);
      favoriteBtn.classList.remove('favorited');
    } else {
      favorites.push({ ...currentSummary, dateAdded: new Date().toISOString() });
      favoriteBtn.innerHTML = ICONS.heart(true);
      favoriteBtn.classList.add('favorited');
    }

    chrome.storage.sync.set({ favorites });
    if (currentTab === 'favorites') renderFavorites();
  }

  function updateFavoriteButtonState() {
    if (!currentSummary) return;

    const isFavorite = isSummaryInFavorites(currentSummary.url);
    favoriteBtn.innerHTML = ICONS.heart(isFavorite);
    favoriteBtn.classList.toggle('favorited', isFavorite);
  }

  function isSummaryInFavorites(url) {
    return favorites.some(fav => fav.url === url);
  }

  function copyToClipboard() {
    if (!currentSummary) return;

    const textToCopy = `${currentSummary.title}\n\n${stripMarkdownSyntax(currentSummary.summary)}`;

    navigator.clipboard.writeText(textToCopy).then(() => {
      copyBtn.innerHTML = ICONS.check;
      copyBtn.classList.add('copied');
      showToast('Copied to clipboard');

      setTimeout(() => {
        copyBtn.innerHTML = ICONS.copy;
        copyBtn.classList.remove('copied');
      }, 2000);
    });
  }

  function loadFavorites() {
    chrome.storage.sync.get('favorites', (result) => {
      favorites = result.favorites || [];
      renderFavorites();
    });
  }

  function renderFavorites() {
    if (favorites.length === 0) {
      favoritesEmptyState.classList.remove('hidden');
      favoritesListEl.classList.add('hidden');
      return;
    }

    favoritesEmptyState.classList.add('hidden');
    favoritesListEl.classList.remove('hidden');

    const sortedFavorites = [...favorites].sort((a, b) =>
      new Date(b.dateAdded) - new Date(a.dateAdded)
    );

    favoritesListEl.innerHTML = '';

    sortedFavorites.forEach(favorite => {
      const li = document.createElement('li');
      li.className = 'summary-item';
      li.dataset.url = favorite.url;

      const formattedDate = new Date(favorite.dateAdded).toLocaleDateString();

      li.innerHTML = `
        <div class="summary-item-title">${escapeHtml(favorite.title)}</div>
        <div class="summary-item-url">${escapeHtml(favorite.url)}</div>
        <div class="summary-item-date">Added ${formattedDate}</div>
        <div class="summary-item-actions">
          <button class="action-btn remove-favorite-btn" title="Remove from favorites" aria-label="Remove from favorites">${ICONS.trash}</button>
        </div>
      `;

      li.addEventListener('click', (e) => {
        if (!e.target.closest('.action-btn')) loadSummary(favorite);
      });

      li.querySelector('.remove-favorite-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        removeFavorite(favorite.url);
      });

      favoritesListEl.appendChild(li);
    });
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  function removeFavorite(url) {
    favorites = favorites.filter(fav => fav.url !== url);
    chrome.storage.sync.set({ favorites });
    renderFavorites();
    if (currentSummary && currentSummary.url === url) updateFavoriteButtonState();
  }

  function loadSummary(summary) {
    currentSummary = summary;
    articleTitle.textContent = summary.title;
    summaryContent.innerHTML = formatSummary(summary.summary);
    updateTimeSavedDisplay(summary);
    updateFavoriteButtonState();
    hideOnboarding();
    summaryContainer.classList.remove('hidden');
    switchTab('summary');
  }

  function loadHistory() {
    chrome.storage.sync.get('history', (result) => {
      history = result.history || [];
      renderHistory();
    });
  }

  function addToHistory(summary) {
    history = history.filter(item => item.url !== summary.url);
    history.unshift({ ...summary, dateAdded: new Date().toISOString() });
    if (history.length > 50) history = history.slice(0, 50);
    chrome.storage.sync.set({ history });
    if (currentTab === 'history') renderHistory();
  }

  function renderHistory() {
    if (history.length === 0) {
      historyEmptyState.classList.remove('hidden');
      historyListEl.classList.add('hidden');
      return;
    }

    historyEmptyState.classList.add('hidden');
    historyListEl.classList.remove('hidden');
    historyListEl.innerHTML = '';

    history.forEach(item => {
      const li = document.createElement('li');
      li.className = 'summary-item';
      li.dataset.url = item.url;

      const formattedDate = new Date(item.dateAdded).toLocaleDateString();

      li.innerHTML = `
        <div class="summary-item-title">${escapeHtml(item.title)}</div>
        <div class="summary-item-url">${escapeHtml(item.url)}</div>
        <div class="summary-item-date">Summarized ${formattedDate}</div>
      `;

      li.addEventListener('click', () => loadSummary(item));
      historyListEl.appendChild(li);
    });
  }

  function clearHistory() {
    if (confirm('Clear all history?')) {
      history = [];
      chrome.storage.sync.set({ history });
      renderHistory();
      showToast('History cleared');
    }
  }

  function toggleSummaryView() {
    if (!currentSummary) return;

    chrome.storage.sync.get('summaryType', (result) => {
      const newType = (result.summaryType || 'full') === 'full' ? 'takeaways' : 'full';

      chrome.storage.sync.set({ summaryType: newType }, () => {
        if (summaryTypeToggle) summaryTypeToggle.value = newType;
        toggleViewBtn.innerHTML = newType === 'takeaways' ? ICONS.list : ICONS.alignLeft;

        loadingContainer.classList.remove('hidden');
        summaryContainer.classList.add('hidden');

        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
          chrome.tabs.sendMessage(
            tabs[0].id,
            { action: 'extractContent' },
            (response) => {
              if (response && response.content) {
                startStreamingSummarize({
                  url: tabs[0].url,
                  title: tabs[0].title,
                  content: response.content,
                  wordCount: response.wordCount
                });
              } else {
                loadingContainer.classList.add('hidden');
                showError('Could not extract content from this page.');
              }
            }
          );
        });
      });
    });
  }
});
