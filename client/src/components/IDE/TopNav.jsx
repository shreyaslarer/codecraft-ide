import { Settings, Upload } from 'lucide-react';
import { Button } from '../ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { AI_MODELS } from '../../types/ide';

const groupedModels = AI_MODELS.reduce((acc, model) => {
  if (!acc[model.category]) {
    acc[model.category] = [];
  }
  acc[model.category].push(model);
  return acc;
}, {});

export function TopNav({ aiSettings, onSettingsChange, onSettingsOpen, onUploadOpen }) {
  return (
    <div className="h-8 bg-[var(--vscode-sidebar)] border-b border-[var(--vscode-border)] flex items-center justify-between px-4 relative z-50">
      <div className="flex items-center space-x-4">
        {['File', 'Edit', 'Selection', 'View', 'Go', 'Run', 'Terminal', 'Help'].map((item) => (
          <button
            key={item}
            className="px-3 h-[30px] text-[13px] text-[#cccccc] hover:bg-[#505050]"
          >
            {item}
          </button>
        ))}
      </div>

      <div className="absolute left-1/2 transform -translate-x-1/2 text-[#cccccc] text-xs">
        CodeCraft
      </div>

      <div className="flex items-center space-x-2">
         <div className="flex items-center space-x-2">
          <i className="fas fa-robot text-[var(--vscode-blue)]"></i>
          <Select
            value={aiSettings.selectedModel}
            onValueChange={(value) => 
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
        
        <div className="flex items-center ml-2 border-l border-[#4c4c4c]">
          <button className="w-[45px] h-[30px] hover:bg-[#505050] text-[#cccccc] flex items-center justify-center">−</button>
          <button className="w-[45px] h-[30px] hover:bg-[#505050] text-[#cccccc] flex items-center justify-center">□</button>
          <button className="w-[45px] h-[30px] hover:bg-[#c64444] text-[#cccccc] flex items-center justify-center">×</button>
        </div>
      </div>
    </div>
  );
}

<div className="h-[30px] flex items-center px-2 bg-[#3c3c3c] text-[#cccccc] text-sm">
  <div className="flex items-center space-x-4">
    <div className="hover:bg-[#505050] px-2 py-1 rounded">File</div>
    <div className="hover:bg-[#505050] px-2 py-1 rounded">Edit</div>
    <div className="hover:bg-[#505050] px-2 py-1 rounded">Selection</div>
    <div className="hover:bg-[#505050] px-2 py-1 rounded">View</div>
    <div className="hover:bg-[#505050] px-2 py-1 rounded">Go</div>
    <div className="hover:bg-[#505050] px-2 py-1 rounded">Run</div>
    <div className="hover:bg-[#505050] px-2 py-1 rounded">Terminal</div>
    <div className="hover:bg-[#505050] px-2 py-1 rounded">Help</div>
  </div>
</div>