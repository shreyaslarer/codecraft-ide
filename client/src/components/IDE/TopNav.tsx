import { Settings, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AIModel, AISettings } from '@/types/ide';

interface TopNavProps {
  aiSettings: AISettings;
  onSettingsChange: (settings: AISettings) => void;
  onSettingsOpen?: () => void;
  onUploadOpen?: () => void;
}

const AI_MODELS: { value: AIModel; label: string; category: string }[] = [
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

const groupedModels = AI_MODELS.reduce((acc, model) => {
  if (!acc[model.category]) {
    acc[model.category] = [];
  }
  acc[model.category].push(model);
  return acc;
}, {} as Record<string, typeof AI_MODELS>);

export function TopNav({ aiSettings, onSettingsChange, onSettingsOpen, onUploadOpen }: TopNavProps) {
  return (
    <div className="h-8 bg-[var(--vscode-sidebar)] border-b border-[var(--vscode-border)] flex items-center justify-between px-4 relative z-50">
      <div className="flex items-center space-x-4">
        <div className="text-xs text-[var(--vscode-text)] font-medium">
          AI-Powered IDE
        </div>
        
        <div className="flex items-center space-x-2">
          <i className="fas fa-robot text-[var(--vscode-blue)]"></i>
          <Select
            value={aiSettings.selectedModel}
            onValueChange={(value: AIModel) => 
              onSettingsChange({ ...aiSettings, selectedModel: value })
            }
          >
            <SelectTrigger className="w-40 h-6 text-xs bg-[var(--vscode-hover)] border-[var(--vscode-border)] text-[var(--vscode-text)]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-[var(--vscode-panel)] border-[var(--vscode-border)] max-h-80 overflow-y-auto">
              {Object.entries(groupedModels).map(([category, models]) => (
                <div key={category}>
                  <div className="px-2 py-1 text-xs font-semibold text-[var(--vscode-muted)] bg-[var(--vscode-hover)]">
                    {category}
                  </div>
                  {models.map((model) => (
                    <SelectItem key={model.value} value={model.value} className="text-[var(--vscode-text)] hover:bg-[var(--vscode-hover)] pl-4">
                      {model.label}
                    </SelectItem>
                  ))}
                </div>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      
      <div className="flex items-center space-x-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={onUploadOpen}
          className="text-[var(--vscode-text)] hover:bg-[var(--vscode-hover)]"
          title="Upload Files (Drag & Drop)"
        >
          <Upload className="h-4 w-4 mr-1" />
          Upload
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={onSettingsOpen}
          className="text-[var(--vscode-text)] hover:bg-[var(--vscode-hover)]"
          title="Settings (Ctrl+,)"
        >
          <Settings className="h-4 w-4 mr-1" />
          Settings
        </Button>
      </div>
    </div>
  );
}