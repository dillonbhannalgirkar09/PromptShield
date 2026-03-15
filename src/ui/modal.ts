import { DetectionResult } from '../logic/secretScanner';

interface ModalOptions {
  detections: DetectionResult[];
  onEdit: () => void;
  onReplace: () => void;
  onSendAnyway: () => void;
}

export class ModalUI {
  private container: HTMLDivElement | null = null;
  private shadow: ShadowRoot | null = null;

  constructor(private options: ModalOptions) {}

  mount() {
    this.container = document.createElement('div');
    this.container.id = 'promptshield-modal-root';
    this.container.style.position = 'fixed';
    this.container.style.zIndex = '999999';
    this.container.style.top = '0';
    this.container.style.left = '0';
    this.container.style.width = '100%';
    this.container.style.height = '100%';
    
    this.shadow = this.container.attachShadow({ mode: 'open' });
    
    // Inject Tailwind styles (we'll need to bundle this or inject a link)
    // For simplicity in MVP, we use a <style> tag with modern CSS
    const style = document.createElement('style');
    style.textContent = `
      .overlay {
        position: fixed; top: 0; left: 0; width: 100%; height: 100%;
        background: rgba(0, 0, 0, 0.7); backdrop-filter: blur(8px);
        display: flex; align-items: center; justify-content: center;
        animation: fadeIn 0.2s ease-out;
      }
      .modal {
        background: #18181b; color: #f4f4f5;
        width: 100%; max-width: 480px; padding: 28px;
        border-radius: 20px; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
        border: 1px solid #27272a;
        font-family: 'Inter', system-ui, -apple-system, sans-serif;
        animation: slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1);
      }
      .header { display: flex; align-items: center; gap: 12px; margin-bottom: 20px; }
      .icon { font-size: 24px; }
      .title { font-size: 20px; font-weight: 700; margin: 0; color: #fb7185; }
      .description { font-size: 15px; color: #a1a1aa; margin-bottom: 24px; line-height: 1.6; }
      .detection-list { 
        background: rgba(251, 113, 133, 0.1); border: 1px solid rgba(251, 113, 133, 0.2);
        border-radius: 12px; padding: 16px; margin-bottom: 28px;
      }
      .detection-item { display: flex; align-items: center; gap: 10px; font-size: 14px; color: #fda4af; font-weight: 600; margin-bottom: 8px; }
      .detection-item:last-child { margin-bottom: 0; }
      .actions { display: flex; flex-direction: column; gap: 12px; }
      button {
        padding: 14px; border-radius: 10px; font-size: 14px; font-weight: 600; cursor: pointer;
        transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1); border: none; width: 100%;
      }
      .btn-edit { background: #27272a; color: #e4e4e7; }
      .btn-edit:hover { background: #3f3f46; transform: translateY(-1px); }
      .btn-replace { background: #0ea5e9; color: white; }
      .btn-replace:hover { background: #0284c7; transform: translateY(-1px); box-shadow: 0 4px 12px rgba(14, 165, 233, 0.3); }
      .btn-send { background: transparent; color: #71717a; font-weight: 400; text-decoration: underline; margin-top: 12px; font-size: 13px; }
      .btn-send:hover { color: #a1a1aa; }
      
      @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
      @keyframes slideUp { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
    `;
    
    this.shadow.appendChild(style);

    const detectionsHtml = this.options.detections
      .map(d => `<div class="detection-item"><span>⚠️</span> ${d.rule.name}</div>`)
      .join('');

    const content = document.createElement('div');
    content.className = 'overlay';
    content.innerHTML = `
      <div class="modal">
        <div class="header">
          <span class="icon">🛡️</span>
          <h2 class="title">Security Warning</h2>
        </div>
        <p class="description">
          PromptShield detected sensitive information in your prompt. Sending this data to a public AI might expose your secrets.
        </p>
        <div class="detection-list">
          ${detectionsHtml}
        </div>
        <div class="actions">
          <button class="btn-replace" id="replace-btn">Replace Sensitive Data</button>
          <button class="btn-edit" id="edit-btn">Edit Prompt Manually</button>
          <button class="btn-send" id="send-btn">Send Anyway (Not Recommended)</button>
        </div>
      </div>
    `;

    this.shadow.appendChild(content);

    // Add event listeners
    this.shadow.getElementById('edit-btn')?.addEventListener('click', () => {
      this.unmount();
      this.options.onEdit();
    });

    this.shadow.getElementById('replace-btn')?.addEventListener('click', () => {
      this.unmount();
      this.options.onReplace();
    });

    this.shadow.getElementById('send-btn')?.addEventListener('click', () => {
      if (confirm('Are you sure you want to send this sensitive data?')) {
        this.unmount();
        this.options.onSendAnyway();
      }
    });

    document.body.appendChild(this.container);
  }

  unmount() {
    if (this.container && document.body.contains(this.container)) {
      document.body.removeChild(this.container);
    }
  }
}
