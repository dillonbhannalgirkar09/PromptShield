import { SECRET_RULES } from '../rules/regexRules';

export class Replacer {
  /**
   * Replaces detected sensitive data in the text with redaction strings.
   * @param text The original text.
   * @returns The redacted text.
   */
  static redact(text: string): string {
    let redactedText = text;

    for (const rule of SECRET_RULES) {
      const regex = new RegExp(rule.pattern.source, rule.pattern.flags);
      
      // For more complex replacements (like generic-api-key), we might need logic here
      // But for the MVP, we use the simple replacement string provided in the rule
      redactedText = redactedText.replace(regex, (_match) => {
        // If the rule has a specific replacement logic, we can extend it
        // For now, simple replacement
        return rule.replacement;
      });
    }

    return redactedText;
  }
}
