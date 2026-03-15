export const logger = {
  info: (msg: string, ...args: any[]) => console.log(`[PromptShield] INFO: ${msg}`, ...args),
  warn: (msg: string, ...args: any[]) => console.warn(`[PromptShield] WARN: ${msg}`, ...args),
  error: (msg: string, ...args: any[]) => console.error(`[PromptShield] ERROR: ${msg}`, ...args),
};
