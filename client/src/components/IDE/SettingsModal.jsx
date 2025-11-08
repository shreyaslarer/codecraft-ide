import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Switch } from '../ui/switch';
import { Slider } from '../ui/slider';
import { Settings, Key, Code, Palette } from 'lucide-react';

const AI_PROVIDERS = [
  { id: 'openai', name: 'OpenAI', keyLabel: 'OpenAI API Key' },
  { id: 'google', name: 'Google Gemini', keyLabel: 'Google AI API Key' },
  { id: 'anthropic', name: 'Anthropic Claude', keyLabel: 'Anthropic API Key' },
  { id: 'perplexity', name: 'Perplexity', keyLabel: 'Perplexity API Key' },
  { id: 'mistral', name: 'Mistral', keyLabel: 'Mistral API Key' },
];

export function SettingsModal({ 
  isOpen, 
  onClose, 
  apiKeys, 
  onApiKeysChange, 
  editorSettings, 
  onEditorSettingsChange 
}) {
  const [localApiKeys, setLocalApiKeys] = useState(apiKeys || {});
  const [localEditorSettings, setLocalEditorSettings] = useState(editorSettings || {
    fontSize: 14,
    tabSize: 2,
    wordWrap: true,
    minimap: true,
    autoSave: true,
    formatOnSave: true,
  });

  const handleSave = () => {
    onApiKeysChange(localApiKeys);
    onEditorSettingsChange(localEditorSettings);
    onClose();
  };

  const handleApiKeyChange = (provider, value) => {
    setLocalApiKeys(prev => ({
      ...prev,
      [provider]: value
    }));
  };

  const handleEditorSettingChange = (setting, value) => {
    setLocalEditorSettings(prev => ({
      ...prev,
      [setting]: value
    }));
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-[var(--vscode-panel)] border-[var(--vscode-border)] text-[var(--vscode-text)] max-w-4xl max-h-[80vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="text-[var(--vscode-text)] flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Settings
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="api-keys" className="flex-1 flex flex-col min-h-0">
          <TabsList className="bg-[var(--vscode-hover)] border-[var(--vscode-border)]">
            <TabsTrigger value="api-keys" className="data-[state=active]:bg-[var(--vscode-blue)] data-[state=active]:text-white">
              <Key className="h-4 w-4 mr-2" />
              API Keys
            </TabsTrigger>
            <TabsTrigger value="editor" className="data-[state=active]:bg-[var(--vscode-blue)] data-[state=active]:text-white">
              <Code className="h-4 w-4 mr-2" />
              Editor
            </TabsTrigger>
            <TabsTrigger value="appearance" className="data-[state=active]:bg-[var(--vscode-blue)] data-[state=active]:text-white">
              <Palette className="h-4 w-4 mr-2" />
              Appearance
            </TabsTrigger>
          </TabsList>

          <div className="flex-1 overflow-y-auto">
            <TabsContent value="api-keys" className="p-4 space-y-6">
              <div>
                <h3 className="text-lg font-medium mb-4">AI Provider API Keys</h3>
                <p className="text-sm text-[var(--vscode-muted)] mb-6">
                  Configure your API keys for different AI providers. Keys are stored locally in your browser.
                </p>
                
                <div className="space-y-4">
                  {AI_PROVIDERS.map((provider) => (
                    <div key={provider.id} className="space-y-2">
                      <Label htmlFor={provider.id} className="text-[var(--vscode-text)]">
                        {provider.keyLabel}
                      </Label>
                      <Input
                        id={provider.id}
                        type="password"
                        value={localApiKeys[provider.id] || ''}
                        onChange={(e) => handleApiKeyChange(provider.id, e.target.value)}
                        placeholder={`Enter your ${provider.name} API key`}
                        className="bg-[var(--vscode-hover)] border-[var(--vscode-border)] text-[var(--vscode-text)]"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="editor" className="p-4 space-y-6">
              <div>
                <h3 className="text-lg font-medium mb-4">Editor Settings</h3>
                
                <div className="space-y-6">
                  <div className="space-y-2">
                    <Label className="text-[var(--vscode-text)]">
                      Font Size: {localEditorSettings.fontSize}px
                    </Label>
                    <Slider
                      value={[localEditorSettings.fontSize]}
                      onValueChange={([value]) => handleEditorSettingChange('fontSize', value)}
                      min={10}
                      max={24}
                      step={1}
                      className="w-full"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[var(--vscode-text)]">
                      Tab Size: {localEditorSettings.tabSize}
                    </Label>
                    <Slider
                      value={[localEditorSettings.tabSize]}
                      onValueChange={([value]) => handleEditorSettingChange('tabSize', value)}
                      min={2}
                      max={8}
                      step={1}
                      className="w-full"
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label className="text-[var(--vscode-text)]">Word Wrap</Label>
                    <Switch
                      checked={localEditorSettings.wordWrap}
                      onCheckedChange={(checked) => handleEditorSettingChange('wordWrap', checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label className="text-[var(--vscode-text)]">Show Minimap</Label>
                    <Switch
                      checked={localEditorSettings.minimap}
                      onCheckedChange={(checked) => handleEditorSettingChange('minimap', checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label className="text-[var(--vscode-text)]">Auto Save</Label>
                    <Switch
                      checked={localEditorSettings.autoSave}
                      onCheckedChange={(checked) => handleEditorSettingChange('autoSave', checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label className="text-[var(--vscode-text)]">Format on Save</Label>
                    <Switch
                      checked={localEditorSettings.formatOnSave}
                      onCheckedChange={(checked) => handleEditorSettingChange('formatOnSave', checked)}
                    />
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="appearance" className="p-4 space-y-6">
              <div>
                <h3 className="text-lg font-medium mb-4">Appearance Settings</h3>
                <p className="text-sm text-[var(--vscode-muted)] mb-6">
                  Customize the look and feel of the IDE.
                </p>
                
                <div className="space-y-4">
                  <div className="p-4 border border-[var(--vscode-border)] rounded">
                    <h4 className="font-medium mb-2">Theme</h4>
                    <p className="text-sm text-[var(--vscode-muted)] mb-4">
                      Currently using VS Code Dark theme. More themes coming soon.
                    </p>
                    <Button
                      variant="outline"
                      className="bg-[var(--vscode-hover)] border-[var(--vscode-border)] text-[var(--vscode-text)]"
                      disabled
                    >
                      VS Code Dark (Active)
                    </Button>
                  </div>
                </div>
              </div>
            </TabsContent>
          </div>

          <div className="flex justify-end space-x-2 p-4 border-t border-[var(--vscode-border)]">
            <Button
              variant="outline"
              onClick={onClose}
              className="bg-[var(--vscode-hover)] border-[var(--vscode-border)] text-[var(--vscode-text)]"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              className="bg-[var(--vscode-blue)] hover:bg-blue-600 text-white"
            >
              Save Settings
            </Button>
          </div>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}