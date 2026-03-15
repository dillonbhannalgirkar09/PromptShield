import { SECRET_RULES, SecretRule } from '../rules/regexRules';

export interface DetectionResult {
  rule: SecretRule;
  matches: string[];
}

export class SecretScanner {
  /**
   * Scans the provided text for any sensitive data based on the defined rules.
   * @param text The prompt text to scan.
   * @returns An array of detection results.
   */
  static scan(text: string): DetectionResult[] {
    const results: DetectionResult[] = [];

    for (const rule of SECRET_RULES) {
      // Create a fresh copy of the regex to avoid state issues with 'g' flag
      const regex = new RegExp(rule.pattern.source, rule.pattern.flags);
      const matches: string[] = [];
      let match;

      while ((match = regex.exec(text)) !== null) {
        matches.push(match[0]);
      }

      if (matches.length > 0) {
        results.push({
          rule,
          matches: Array.from(new Set(matches)) // Unique matches
        });
      }
    }

    return results;
  }
}
