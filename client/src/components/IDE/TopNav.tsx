import { useState } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AIModel, AISettings } from '@/types/ide';

interface TopNavProps {
  aiSettings: AISettings;
  onSettingsChange: (settings: AISettings) => void;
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

export function TopNav({ aiSettings, onSettingsChange }: TopNavProps) {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [tempSettings, setTempSettings] = useState(aiSettings);

  const handleSaveSettings = () => {
    onSettingsChange(tempSettings);
    setIsSettingsOpen(false);
  };

  return (
    <div className="h-8 bg-[var(--vscode-sidebar)] border-b border-[var(--vscode-border)] flex items-center justify-between px-4 relative z-50">
      <div className="flex items-center space-x-4">
        <span className="text-sm font-medium text-[var(--vscode-text)]">AI-Powered IDE</span>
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
        <Dialog open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="text-xs px-2 py-1 h-6 bg-[var(--vscode-blue)] hover:bg-blue-600 text-white">
              <i className="fas fa-key mr-1"></i> API Settings
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-[var(--vscode-panel)] border-[var(--vscode-border)] text-[var(--vscode-text)]">
            <DialogHeader>
              <DialogTitle className="text-[var(--vscode-text)]">AI API Settings</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="apiKey" className="text-[var(--vscode-text)]">API Key</Label>
                <Input
                  id="apiKey"
                  type="password"
                  value={tempSettings.apiKey}
                  onChange={(e) => setTempSettings({ ...tempSettings, apiKey: e.target.value })}
                  className="bg-[var(--vscode-hover)] border-[var(--vscode-border)] text-[var(--vscode-text)]"
                  placeholder="Enter your API key"
                />
              </div>
              <div>
                <Label htmlFor="temperature" className="text-[var(--vscode-text)]">Temperature</Label>
                <Input
                  id="temperature"
                  type="number"
                  min="0"
                  max="2"
                  step="0.1"
                  value={tempSettings.temperature}
                  onChange={(e) => setTempSettings({ ...tempSettings, temperature: parseFloat(e.target.value) })}
                  className="bg-[var(--vscode-hover)] border-[var(--vscode-border)] text-[var(--vscode-text)]"
                />
              </div>
              <div>
                <Label htmlFor="maxTokens" className="text-[var(--vscode-text)]">Max Tokens</Label>
                <Input
                  id="maxTokens"
                  type="number"
                  min="100"
                  max="4000"
                  step="100"
                  value={tempSettings.maxTokens}
                  onChange={(e) => setTempSettings({ ...tempSettings, maxTokens: parseInt(e.target.value) })}
                  className="bg-[var(--vscode-hover)] border-[var(--vscode-border)] text-[var(--vscode-text)]"
                />
              </div>
              <div className="flex justify-end space-x-2">
                <Button
                  variant="outline"
                  onClick={() => setIsSettingsOpen(false)}
                  className="bg-[var(--vscode-hover)] border-[var(--vscode-border)] text-[var(--vscode-text)] hover:bg-[var(--vscode-panel)]"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSaveSettings}
                  className="bg-[var(--vscode-blue)] hover:bg-blue-600 text-white"
                >
                  Save
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
        
        <div className="flex space-x-1">
          <button className="w-3 h-3 bg-red-500 rounded-full hover:bg-red-400 transition-colors"></button>
          <button className="w-3 h-3 bg-yellow-500 rounded-full hover:bg-yellow-400 transition-colors"></button>
          <button className="w-3 h-3 bg-green-500 rounded-full hover:bg-green-400 transition-colors"></button>
        </div>
      </div>
    </div>
  );
}
