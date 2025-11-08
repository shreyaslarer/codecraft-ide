// AI Models supported by the application
export const AI_MODELS = [
  // OpenAI Models
  { value: 'gpt-4o', label: 'GPT-4o', category: 'OpenAI' },
  { value: 'gpt-4o-mini', label: 'GPT-4o Mini', category: 'OpenAI' },
  { value: 'gpt-4', label: 'GPT-4', category: 'OpenAI' },
  { value: 'gpt-3.5-turbo', label: 'GPT-3.5 Turbo', category: 'OpenAI' },
  { value: 'o1-preview', label: 'o1 Preview', category: 'OpenAI' },
  { value: 'o1-mini', label: 'o1 Mini', category: 'OpenAI' },

  // Google Gemini Models
  { value: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro', category: 'Google' },
  { value: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash', category: 'Google' },
  { value: 'gemini-1.5-pro', label: 'Gemini 1.5 Pro', category: 'Google' },
  { value: 'gemini-1.5-flash', label: 'Gemini 1.5 Flash', category: 'Google' },

  // Perplexity Models
  { value: 'llama-3.1-sonar-small-128k-online', label: 'Llama 3.1 Sonar Small', category: 'Perplexity' },
  { value: 'llama-3.1-sonar-large-128k-online', label: 'Llama 3.1 Sonar Large', category: 'Perplexity' },
  { value: 'llama-3.1-sonar-huge-128k-online', label: 'Llama 3.1 Sonar Huge', category: 'Perplexity' },

  // Anthropic Claude Models
  { value: 'claude-3-5-sonnet', label: 'Claude 3.5 Sonnet', category: 'Anthropic' },
  { value: 'claude-3-5-haiku', label: 'Claude 3.5 Haiku', category: 'Anthropic' },
  { value: 'claude-3-opus', label: 'Claude 3 Opus', category: 'Anthropic' },
  { value: 'claude-3-sonnet', label: 'Claude 3 Sonnet', category: 'Anthropic' },
  { value: 'claude-3-haiku', label: 'Claude 3 Haiku', category: 'Anthropic' },

  // Mistral Models
  { value: 'mistral-large', label: 'Mistral Large', category: 'Mistral' },
  { value: 'mistral-medium', label: 'Mistral Medium', category: 'Mistral' },
  { value: 'mixtral-8x7b', label: 'Mixtral 8x7B', category: 'Mistral' },
  { value: 'codestral-latest', label: 'Codestral Latest', category: 'Mistral' },
];

// Default AI settings
export const DEFAULT_AI_SETTINGS = {
  selectedModel: 'gpt-4o',
  apiKey: '',
  temperature: 0.7,
  maxTokens: 2000,
};

// Default editor settings
export const DEFAULT_EDITOR_SETTINGS = {
  fontSize: 14,
  tabSize: 2,
  wordWrap: true,
  minimap: true,
  autoSave: true,
  formatOnSave: true,
};

// Activity bar items are now defined in ActivityBar component

// File type configurations
export const FILE_TYPES = {
  js: { icon: 'fab fa-js-square', color: 'text-yellow-400', language: 'javascript' },
  jsx: { icon: 'fab fa-js-square', color: 'text-yellow-400', language: 'javascript' },
  ts: { icon: 'fab fa-js-square', color: 'text-blue-400', language: 'typescript' },
  tsx: { icon: 'fab fa-js-square', color: 'text-blue-400', language: 'typescript' },
  css: { icon: 'fab fa-css3', color: 'text-blue-400', language: 'css' },
  scss: { icon: 'fab fa-css3', color: 'text-blue-400', language: 'scss' },
  sass: { icon: 'fab fa-css3', color: 'text-blue-400', language: 'sass' },
  html: { icon: 'fab fa-html5', color: 'text-orange-400', language: 'html' },
  json: { icon: 'fas fa-file-code', color: 'text-green-400', language: 'json' },
  md: { icon: 'fab fa-markdown', color: 'text-blue-300', language: 'markdown' },
  py: { icon: 'fab fa-python', color: 'text-green-400', language: 'python' },
  java: { icon: 'fab fa-java', color: 'text-orange-600', language: 'java' },
  xml: { icon: 'fas fa-file-code', color: 'text-gray-400', language: 'xml' },
  svg: { icon: 'fas fa-vector-square', color: 'text-gray-400', language: 'xml' },
  png: { icon: 'fas fa-image', color: 'text-gray-400', language: 'plaintext' },
  jpg: { icon: 'fas fa-image', color: 'text-gray-400', language: 'plaintext' },
  jpeg: { icon: 'fas fa-image', color: 'text-gray-400', language: 'plaintext' },
  gif: { icon: 'fas fa-image', color: 'text-gray-400', language: 'plaintext' },
  default: { icon: 'fas fa-file', color: 'text-gray-400', language: 'plaintext' },
  folder: { icon: 'fas fa-folder', color: 'text-yellow-500', language: 'folder' }
};