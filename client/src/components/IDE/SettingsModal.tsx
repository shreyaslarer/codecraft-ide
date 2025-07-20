import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { useTheme } from './ThemeProvider';
import { Eye, EyeOff, AlertTriangle, Key, Palette, Code, Zap } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  apiKeys: Record<string, string>;
  onApiKeysChange: (keys: Record<string, string>) => void;
  editorSettings: {
    fontSize: number;
    tabSize: number;
    wordWrap: boolean;
    minimap: boolean;
    autoSave: boolean;
    formatOnSave: boolean;
  };
  onEditorSettingsChange: (settings: any) => void;
}

const API_PROVIDERS = [
  {
    id: 'openai',
    name: 'OpenAI',
    key: 'OPENAI_API_KEY',
    description: 'Access GPT-4, GPT-3.5, and other OpenAI models',
    models: ['GPT-4o', 'GPT-4', 'GPT-3.5 Turbo', 'o1 Preview', 'o1 Mini'],
    website: 'https://platform.openai.com/api-keys',
  },
  {
    id: 'gemini',
    name: 'Google Gemini',
    key: 'GEMINI_API_KEY',
    description: 'Access Gemini Pro and Flash models',
    models: ['Gemini 2.5 Pro', 'Gemini 2.5 Flash', 'Gemini 1.5 Pro'],
    website: 'https://aistudio.google.com/app/apikey',
  },
  {
    id: 'anthropic',
    name: 'Anthropic',
    key: 'ANTHROPIC_API_KEY',
    description: 'Access Claude 3.5 Sonnet, Haiku, and Opus models',
    models: ['Claude 3.5 Sonnet', 'Claude 3.5 Haiku', 'Claude 3 Opus'],
    website: 'https://console.anthropic.com/account/keys',
  },
  {
    id: 'perplexity',
    name: 'Perplexity',
    key: 'PERPLEXITY_API_KEY',
    description: 'Access search-augmented AI responses',
    models: ['Llama 3.1 Sonar Small', 'Llama 3.1 Sonar Large'],
    website: 'https://www.perplexity.ai/settings/api',
  },
  {
    id: 'mistral',
    name: 'Mistral',
    key: 'MISTRAL_API_KEY',
    description: 'Access Mistral Large, Medium, and Codestral models',
    models: ['Mistral Large', 'Mistral Medium', 'Codestral Latest'],
    website: 'https://console.mistral.ai/api-keys/',
  },
];

export function SettingsModal({
  isOpen,
  onClose,
  apiKeys,
  onApiKeysChange,
  editorSettings,
  onEditorSettingsChange,
}: SettingsModalProps) {
  const [showKeys, setShowKeys] = useState<Record<string, boolean>>({});
  const [localApiKeys, setLocalApiKeys] = useState(apiKeys);
  const [localEditorSettings, setLocalEditorSettings] = useState(editorSettings);
  const { theme, toggleTheme } = useTheme();

  const toggleKeyVisibility = (keyId: string) => {
    setShowKeys(prev => ({ ...prev, [keyId]: !prev[keyId] }));
  };

  const handleApiKeyChange = (key: string, value: string) => {
    setLocalApiKeys(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    onApiKeysChange(localApiKeys);
    onEditorSettingsChange(localEditorSettings);
    onClose();
  };

  const handleCancel = () => {
    setLocalApiKeys(apiKeys);
    setLocalEditorSettings(editorSettings);
    onClose();
  };

  const handleEditorSettingChange = (key: string, value: any) => {
    setLocalEditorSettings(prev => ({ ...prev, [key]: value }));
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-[var(--vscode-panel)] border-[var(--vscode-border)] text-[var(--vscode-text)] max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-[var(--vscode-text)] flex items-center gap-2">
            <Code className="h-5 w-5" />
            IDE Settings
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="api" className="w-full">
          <TabsList className="grid w-full grid-cols-4 bg-[var(--vscode-hover)]">
            <TabsTrigger value="api" className="flex items-center gap-2">
              <Key className="h-4 w-4" />
              API Keys
            </TabsTrigger>
            <TabsTrigger value="editor" className="flex items-center gap-2">
              <Code className="h-4 w-4" />
              Editor
            </TabsTrigger>
            <TabsTrigger value="theme" className="flex items-center gap-2">
              <Palette className="h-4 w-4" />
              Appearance
            </TabsTrigger>
            <TabsTrigger value="performance" className="flex items-center gap-2">
              <Zap className="h-4 w-4" />
              Performance
            </TabsTrigger>
          </TabsList>

          <TabsContent value="api" className="space-y-6 mt-6">
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-amber-500">
                <AlertTriangle className="h-4 w-4" />
                <span className="text-sm">
                  API keys are stored locally in your browser and never transmitted to our servers
                </span>
              </div>

              {API_PROVIDERS.map((provider) => (
                <Card key={provider.id} className="bg-[var(--vscode-hover)] border-[var(--vscode-border)]">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-[var(--vscode-text)] text-lg">{provider.name}</CardTitle>
                        <CardDescription className="text-[var(--vscode-muted)]">
                          {provider.description}
                        </CardDescription>
                      </div>
                      <Badge variant={localApiKeys[provider.key] ? "default" : "secondary"}>
                        {localApiKeys[provider.key] ? "Configured" : "Not Set"}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid gap-2">
                      <Label htmlFor={provider.key} className="text-[var(--vscode-text)]">
                        API Key
                      </Label>
                      <div className="flex gap-2">
                        <Input
                          id={provider.key}
                          type={showKeys[provider.key] ? "text" : "password"}
                          value={localApiKeys[provider.key] || ''}
                          onChange={(e) => handleApiKeyChange(provider.key, e.target.value)}
                          placeholder={`Enter your ${provider.name} API key`}
                          className="bg-[var(--vscode-bg)] border-[var(--vscode-border)] text-[var(--vscode-text)]"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => toggleKeyVisibility(provider.key)}
                          className="bg-[var(--vscode-hover)] border-[var(--vscode-border)]"
                        >
                          {showKeys[provider.key] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </Button>
                      </div>
                      <div className="text-xs text-[var(--vscode-muted)]">
                        Get your API key from{' '}
                        <a
                          href={provider.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-400 hover:underline"
                        >
                          {provider.website}
                        </a>
                      </div>
                    </div>
                    <div>
                      <Label className="text-[var(--vscode-text)] text-sm">Available Models:</Label>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {provider.models.map((model) => (
                          <Badge key={model} variant="outline" className="text-xs">
                            {model}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="editor" className="space-y-6 mt-6">
            <div className="grid gap-6">
              <Card className="bg-[var(--vscode-hover)] border-[var(--vscode-border)]">
                <CardHeader>
                  <CardTitle className="text-[var(--vscode-text)]">Editor Configuration</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="fontSize" className="text-[var(--vscode-text)]">Font Size</Label>
                      <Select
                        value={localEditorSettings.fontSize.toString()}
                        onValueChange={(value) => handleEditorSettingChange('fontSize', parseInt(value))}
                      >
                        <SelectTrigger className="bg-[var(--vscode-bg)] border-[var(--vscode-border)]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-[var(--vscode-panel)] border-[var(--vscode-border)]">
                          {[10, 11, 12, 13, 14, 15, 16, 18, 20, 22, 24].map((size) => (
                            <SelectItem key={size} value={size.toString()}>
                              {size}px
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="tabSize" className="text-[var(--vscode-text)]">Tab Size</Label>
                      <Select
                        value={localEditorSettings.tabSize.toString()}
                        onValueChange={(value) => handleEditorSettingChange('tabSize', parseInt(value))}
                      >
                        <SelectTrigger className="bg-[var(--vscode-bg)] border-[var(--vscode-border)]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-[var(--vscode-panel)] border-[var(--vscode-border)]">
                          {[2, 4, 8].map((size) => (
                            <SelectItem key={size} value={size.toString()}>
                              {size} spaces
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <Separator className="bg-[var(--vscode-border)]" />

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <Label className="text-[var(--vscode-text)]">Word Wrap</Label>
                        <p className="text-sm text-[var(--vscode-muted)]">Wrap long lines to fit in the editor</p>
                      </div>
                      <Switch
                        checked={localEditorSettings.wordWrap}
                        onCheckedChange={(checked) => handleEditorSettingChange('wordWrap', checked)}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label className="text-[var(--vscode-text)]">Minimap</Label>
                        <p className="text-sm text-[var(--vscode-muted)]">Show code overview on the right side</p>
                      </div>
                      <Switch
                        checked={localEditorSettings.minimap}
                        onCheckedChange={(checked) => handleEditorSettingChange('minimap', checked)}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label className="text-[var(--vscode-text)]">Auto Save</Label>
                        <p className="text-sm text-[var(--vscode-muted)]">Automatically save files when editing</p>
                      </div>
                      <Switch
                        checked={localEditorSettings.autoSave}
                        onCheckedChange={(checked) => handleEditorSettingChange('autoSave', checked)}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label className="text-[var(--vscode-text)]">Format on Save</Label>
                        <p className="text-sm text-[var(--vscode-muted)]">Automatically format code when saving</p>
                      </div>
                      <Switch
                        checked={localEditorSettings.formatOnSave}
                        onCheckedChange={(checked) => handleEditorSettingChange('formatOnSave', checked)}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="theme" className="space-y-6 mt-6">
            <Card className="bg-[var(--vscode-hover)] border-[var(--vscode-border)]">
              <CardHeader>
                <CardTitle className="text-[var(--vscode-text)]">Theme Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-[var(--vscode-text)]">Dark Mode</Label>
                    <p className="text-sm text-[var(--vscode-muted)]">Use dark theme for better eye comfort</p>
                  </div>
                  <Switch
                    checked={theme === 'dark'}
                    onCheckedChange={toggleTheme}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="performance" className="space-y-6 mt-6">
            <Card className="bg-[var(--vscode-hover)] border-[var(--vscode-border)]">
              <CardHeader>
                <CardTitle className="text-[var(--vscode-text)]">Performance Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-sm text-[var(--vscode-muted)]">
                  Performance optimizations are automatically enabled:
                </div>
                <ul className="text-sm text-[var(--vscode-text)] space-y-2 ml-4">
                  <li>• Lazy loading for large files</li>
                  <li>• Debounced API calls for autocomplete</li>
                  <li>• Optimized rendering for large codebases</li>
                  <li>• Efficient state management with React Query</li>
                </ul>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="flex justify-end gap-2 pt-4 border-t border-[var(--vscode-border)]">
          <Button
            variant="outline"
            onClick={handleCancel}
            className="bg-[var(--vscode-hover)] border-[var(--vscode-border)] text-[var(--vscode-text)]"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            Save Settings
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}