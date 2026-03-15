import { SecretScanner } from '../logic/secretScanner';
import { Replacer } from '../logic/replacer';
import { logger } from '../utils/logger';

interface SiteConfig {
  name: string;
  inputSelector: string;
  submitButtonSelector: string;
}

const SITE_CONFIGS: Record<string, SiteConfig> = {
  'chatgpt.com': {
    name: 'ChatGPT',
    inputSelector: '#prompt-textarea, [data-testid="rich-textarea"]',
    submitButtonSelector: 'button[data-testid="send-button"], button[aria-label="Send prompt"]',
  },
  'openai.com': {
    name: 'ChatGPT (Legacy)',
    inputSelector: '#prompt-textarea, [data-testid="rich-textarea"]',
    submitButtonSelector: 'button[data-testid="send-button"], button[aria-label="Send prompt"]',
  },
  'claude.ai': {
    name: 'Claude',
    inputSelector: 'div[contenteditable="true"], [role="textbox"]',
    submitButtonSelector: 'button[aria-label="Send Message"], [data-testid="send-button"]',
  },
  'gemini.google.com': {
    name: 'Gemini',
    inputSelector: 'div[role="textbox"], .textarea',
    submitButtonSelector: 'button[aria-label="Send message"], .send-button',
  },
  'perplexity.ai': {
    name: 'Perplexity',
    inputSelector: 'textarea[placeholder*="Ask any question"], [placeholder*="Anything"]',
    submitButtonSelector: 'button[aria-label="Submit"], [aria-label*="send"]',
  }
};

class PromptInterceptor {
  private currentConfig: SiteConfig | null = null;
  private isModalOpen = false;
  private isBypassing = false;

  constructor() {
    this.detectSite();
    this.init();
  }

  private detectSite() {
    const hostname = window.location.hostname;
    console.log('[PromptShield] Checking hostname:', hostname);
    for (const [domain, config] of Object.entries(SITE_CONFIGS)) {
      if (hostname.includes(domain)) {
        this.currentConfig = config;
        logger.info(`Detected site: ${config.name}`);
        break;
      }
    }
  }

  private init() {
    if (!this.currentConfig) {
      console.warn('[PromptShield] No configuration found for this site.');
      return;
    }

    // Listen for click and keydown events
    document.addEventListener('click', this.handleGlobalClick.bind(this), true);
    document.addEventListener('keydown', this.handleGlobalKeydown.bind(this), true);
    
    console.log(`%c[PromptShield] Security Layer Active on ${this.currentConfig.name}`, 'color: #0ea5e9; font-weight: bold; font-size: 14px;');
  }

  private handleGlobalClick(event: MouseEvent) {
    if (this.isModalOpen) return;

    const target = event.target as HTMLElement;
    const submitBtn = target.closest(this.currentConfig!.submitButtonSelector);

    if (submitBtn) {
      this.interceptSubmission(event);
    }
  }

  private handleGlobalKeydown(event: KeyboardEvent) {
    if (this.isModalOpen) return;

    if (event.key === 'Enter' && !event.shiftKey) {
      const target = event.target as HTMLElement;
      if (target.matches(this.currentConfig!.inputSelector)) {
        this.interceptSubmission(event);
      }
    }
  }

  private interceptSubmission(event: Event) {
    if (this.isBypassing) {
      this.isBypassing = false;
      return;
    }

    const inputEl = document.querySelector(this.currentConfig!.inputSelector) as HTMLTextAreaElement | HTMLDivElement;
    if (!inputEl) return;

    const text = inputEl.tagName === 'DIV' ? inputEl.innerText : (inputEl as HTMLTextAreaElement).value;
    if (!text.trim()) return;

    const detections = SecretScanner.scan(text);

    // Track scanned count
    chrome.storage.local.get(['scannedCount'], (res: { [key: string]: any }) => {
      chrome.storage.local.set({ scannedCount: (Number(res.scannedCount) || 0) + 1 });
    });

    if (detections.length > 0) {
      // Track blocked count
      chrome.storage.local.get(['blockedCount'], (res: { [key: string]: any }) => {
        chrome.storage.local.set({ blockedCount: (Number(res.blockedCount) || 0) + 1 });
      });

      logger.warn('Sensitive data detected!', detections);
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
      
      this.showWarningModal(text, detections);
    }
  }

  private async showWarningModal(originalText: string, detections: any[]) {
    this.isModalOpen = true;
    
    // Dynamically inject the UI
    const { ModalUI } = await import('../ui/modal');
    const modal = new ModalUI({
      detections,
      onEdit: () => {
        this.isModalOpen = false;
        // User just closes modal to edit manually
      },
      onReplace: () => {
        const redacted = Replacer.redact(originalText);
        this.updateInputValue(redacted);
        this.isModalOpen = false;
        // After replacement, we might want to let the user review or send immediately.
        // For security, let them review.
      },
      onSendAnyway: () => {
        this.isModalOpen = false;
        this.isBypassing = true;
        this.triggerSubmit();
      }
    });

    modal.mount();
  }

  private updateInputValue(value: string) {
    const inputEl = document.querySelector(this.currentConfig!.inputSelector) as HTMLElement;
    if (!inputEl) return;

    if (inputEl.tagName === 'DIV') {
      inputEl.innerText = value;
    } else {
      (inputEl as HTMLTextAreaElement).value = value;
    }
    
    // Trigger input event for React/Vue to detect changes
    inputEl.dispatchEvent(new Event('input', { bubbles: true }));
  }

  private triggerSubmit() {
    const submitBtn = document.querySelector(this.currentConfig!.submitButtonSelector) as HTMLButtonElement;
    if (submitBtn) {
      submitBtn.click();
    }
  }
}

new PromptInterceptor();
