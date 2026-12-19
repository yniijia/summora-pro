# Summora Pro

Chromium extension that summarizes the current article with OpenRouter. Works in Chrome, Edge, Brave, and similar browsers.

Current version: `2.8.0`

## Features

- Summarize the active tab from the extension popup
- Choose any text model from the live OpenRouter catalog, including Auto Router
- Switch between a full summary and key takeaways
- Set short, medium, or long output
- Estimate time saved from article and summary word counts
- Keep favorites and a local history of recent summaries
- Store the API key in the browser, not on a Summora server

## Requirements

- A Chromium browser with Manifest V3 extension support, such as Chrome, Edge, Brave, Opera, Vivaldi, or similar. The extension uses the `chrome.*` APIs.
- An [OpenRouter API key](https://openrouter.ai/keys)
- Credits on the [OpenRouter account](https://openrouter.ai/settings/credits)

## Install

1. Clone or download this repository.
2. Open the extensions page in your Chromium browser. In Chrome, go to `chrome://extensions/`. Edge, Brave, and similar browsers have their own extensions page.
3. Enable **Developer mode**.
4. Click **Load unpacked**.
5. Select the repository folder.

## Setup

1. Open the Summora Pro popup.
2. Go to **Settings**.
3. Paste an OpenRouter key that starts with `sk-or-`.
4. Search and select a model.
5. Choose summary length and output type.
6. Click **Save Settings**.

## Upgrade from 2.7.2 or earlier

1. Pull the latest files.
2. Open the extensions page in your Chromium browser. In Chrome, go to `chrome://extensions/`.
3. Click **Reload** on Summora Pro.
4. Add an OpenRouter key in Settings and save.

Version 2.8.0 uses OpenRouter only. Existing OpenAI and Anthropic keys are ignored.

## Usage

1. Open an article.
2. Click the Summora Pro icon.
3. Read the summary in the popup.
4. Copy the summary, save it to favorites, or switch between full summary and takeaways.

Favorites and history are available from the popup tabs.

## Privacy

- The extension reads the current page only when you open it to summarize that page.
- The API key stays in the browser's extension storage.
- Article text is sent to OpenRouter, then to the model selected for that request.
- Favorites and history stay in the browser.

## Troubleshooting

- After updating files, reload the extension on the extensions page of your Chromium browser. In Chrome, that page is `chrome://extensions/`.
- Confirm the saved key starts with `sk-or-`.
- Confirm the OpenRouter account has credits.
- If a billing error mentions OpenAI, check whether an OpenAI key is saved in [OpenRouter integrations](https://openrouter.ai/settings/integrations).
- Refresh the page and try again if content extraction fails.
- Some internal pages such as `chrome://`, `edge://`, and `brave://` cannot be summarized.

## Project layout

```text
background/background.js   OpenRouter requests
content/content.js         Page text extraction
popup/                     Popup UI
utils/reading-time.js      Time saved estimates
manifest.json              Extension manifest
```

## License

MIT. See [LICENSE](LICENSE).

## Issues

Report bugs and requests on [GitHub Issues](https://github.com/yniijia/summora-pro/issues).
