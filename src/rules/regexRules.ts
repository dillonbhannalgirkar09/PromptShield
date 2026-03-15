export interface SecretRule {
  id: string;
  name: string;
  pattern: RegExp;
  replacement: string;
  description: string;
}

export const SECRET_RULES: SecretRule[] = [
  {
    id: 'openai-key',
    name: 'AI API Key (OpenAI/Generic)',
    pattern: /sk-[a-zA-Z0-9\-_]{24,}/g, // More flexible for newer formats and OpenRouter
    replacement: 'sk-****REDACTED****',
    description: 'Detected a potential OpenAI or compatible AI API key.'
  },
  {
    id: 'aws-access-key',
    name: 'AWS Access Key ID',
    pattern: /(?<![A-Z0-9])[A-Z0-9]{20}(?![A-Z0-9])/g, // simplified for MVP, usually AKIA...
    replacement: '****REDACTED-AWS-KEY****',
    description: 'Detected a potential AWS Access Key ID.'
  },
  {
    id: 'aws-secret-key',
    name: 'AWS Secret Access Key',
    pattern: /(?<![A-Za-z0-9/+=])[A-Za-z0-9/+=]{40}(?![A-Za-z0-9/+=])/g,
    replacement: '****REDACTED-AWS-SECRET****',
    description: 'Detected a potential AWS Secret Access Key.'
  },
  {
    id: 'stripe-key',
    name: 'Stripe API Key',
    pattern: /(?:sk|pk)_(?:test|live)_[0-9a-zA-Z]{24}/g,
    replacement: 'sk_test_****REDACTED****',
    description: 'Detected a potential Stripe API key.'
  },
  {
    id: 'github-token',
    name: 'GitHub Personal Access Token',
    pattern: /gh[pousr]_[a-zA-Z0-9]{36,255}/g,
    replacement: 'ghp_****REDACTED****',
    description: 'Detected a potential GitHub token.'
  },
  {
    id: 'jwt-token',
    name: 'JSON Web Token (JWT)',
    pattern: /eyJ[A-Za-z0-9-_=]+\.[A-Za-z0-9-_=]+\.?[A-Za-z0-9-_.+/=]*/g,
    replacement: 'eyJ****.****.****REDACTED****',
    description: 'Detected a potential JWT token.'
  },
  {
    id: 'db-url',
    name: 'Database Connection String',
    pattern: /(?:mongodb(?:\+srv)?|postgres(?:ql)?|mysql|sqlserver|redis|sqlite):\/\/[^\s]+/g,
    replacement: 'protocol://****REDACTED-DB-URL****',
    description: 'Detected a potential database connection string.'
  },
  {
    id: 'private-key',
    name: 'Private SSH Key',
    pattern: /-----BEGIN [A-Z ]+ PRIVATE KEY-----[\s\S]+?-----END [A-Z ]+ PRIVATE KEY-----/g,
    replacement: '-----BEGIN REDACTED PRIVATE KEY-----',
    description: 'Detected a potential private SSH key.'
  },
  {
    id: 'generic-api-key',
    name: 'Generic API Key',
    pattern: /(?:api_key|apikey|secret|token|password|auth_token)(?:[\s=:]+)(?:['"]?)([a-zA-Z0-9\-_]{16,})(?:['"]?)/gi,
    replacement: '$1: ****REDACTED****', // This needs careful implementation in replacer
    description: 'Detected a potential generic secret or API key.'
  }
];
