export interface FileItem {
  id: number;
  projectId: number;
  name: string;
  path: string;
  content: string;
  language: string;
  isDirectory: boolean;
  parentId: number | null;
}

export interface Project {
  id: number;
  name: string;
  description: string | null;
  userId: number;
  createdAt: Date;
}

export interface AIMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  model?: string;
}

export interface AIConversation {
  id: number;
  projectId: number;
  messages: AIMessage[];
  model: string;
  apiKey?: string;
  createdAt: Date;
}

export interface AIResponse {
  message: string;
  model: string;
  usage?: {
    promptTokens?: number;
    completionTokens?: number;
    totalTokens?: number;
  };
  citations?: string[];
}

export interface TabFile {
  id: number;
  name: string;
  path: string;
  content: string;
  language: string;
  isModified: boolean;
}

export interface TerminalCommand {
  command: string;
  output: string;
  timestamp: string;
  exitCode?: number;
}

export interface EditorPosition {
  lineNumber: number;
  column: number;
}

export interface CodeSuggestion {
  id: string;
  code: string;
  description: string;
  position: EditorPosition;
  language: string;
}

export type AIModel = 
  | 'gpt-4o'
  | 'gpt-4o-mini'
  | 'gpt-4'
  | 'gpt-3.5-turbo'
  | 'o1-preview'
  | 'o1-mini'
  | 'gemini-2.5-pro'
  | 'gemini-2.5-flash'
  | 'gemini-1.5-pro'
  | 'gemini-1.5-flash'
  | 'llama-3.1-sonar-small-128k-online'
  | 'llama-3.1-sonar-large-128k-online'
  | 'llama-3.1-sonar-huge-128k-online'
  | 'claude-3-5-sonnet'
  | 'claude-3-5-haiku'
  | 'claude-3-opus'
  | 'claude-3-sonnet'
  | 'claude-3-haiku'
  | 'mistral-large'
  | 'mistral-medium'
  | 'mixtral-8x7b'
  | 'codestral-latest';

export interface AISettings {
  selectedModel: AIModel;
  apiKey: string;
  temperature: number;
  maxTokens: number;
}

export interface IDEState {
  currentProject: Project | null;
  files: FileItem[];
  openTabs: TabFile[];
  activeTabId: number | null;
  selectedFileId: number | null;
  isLeftSidebarOpen: boolean;
  isRightSidebarOpen: boolean;
  isTerminalOpen: boolean;
  aiSettings: AISettings;
  conversations: AIConversation[];
  activeConversationId: number | null;
  terminalHistory: TerminalCommand[];
  codeSuggestions: CodeSuggestion[];
}
