# PromptShield 🛡️

**PromptShield** is a lightweight developer security tool that prevents accidental leaks of sensitive data (API keys, tokens, secrets) to public AI platforms like ChatGPT, Claude, and Gemini.

## Features
- **Real-time Scanning:** Intercepts prompts before they are sent.
- **Secret Detection:** Modular regex-based engine for OpenAI, AWS, Stripe, GitHub, JWT, and more.
- **Local-first:** All scanning happens in your browser. No data is sent to external servers.
- **Smart Actions:** 
  - **Edit Prompt:** Stop submission and fix the sensitive data manually.
  - **Auto-Redact:** Automatically replace secrets with dummy values like `****REDACTED****`.
  - **Safety Override:** Submit anyway if you're certain it's safe.

## Supported Websites
- ChatGPT (`chat.openai.com` / `chatgpt.com`)
- Claude (`claude.ai`)
- Gemini (`gemini.google.com`)
- Perplexity (`perplexity.ai`)

## Tech Stack
- **Framework:** Vite + TypeScript + CRXJS (Manifest V3)
- **Styling:** TailwindCSS (Shadow DOM for non-intrusive UI)
- **Logic:** Vanilla TypeScript for performance

## Installation for Developers

### 1. Clone & Install Dependencies
```bash
npm install
```

### 2. Build the Extension
```bash
npm run build
```
This will create a `dist` folder in the project root.

### 3. Load in Chrome
1. Open Chrome and navigate to `chrome://extensions/`.
2. Enable **Developer mode** (toggle in the top right).
3. Click **Load unpacked**.
4. Select the `dist` folder generated in step 2.

## Project Structure
- `src/content/`: Interception logic and DOM observers.
- `src/logic/`: Secret scanning and redaction engines.
- `src/rules/`: Regex patterns for various secret types.
- `src/ui/`: Shadow DOM-based modal components.
- `manifest.json`: Extension configuration.

## Adding New Rules
To add a new secret type, simply update `src/rules/regexRules.ts`:
```typescript
{
  id: 'my-secret',
  name: 'My Custom Secret',
  pattern: /ABC-[0-9]{10}/g,
  replacement: 'ABC-****',
  description: 'Detected my custom secret format.'
}
```

## Security & Privacy
PromptShield is designed with privacy as the top priority.
- No data leaves the browser.
- No analytics are sent to external backends.
- No remote code execution.

---
Built by developers for developers. Stay safe.
