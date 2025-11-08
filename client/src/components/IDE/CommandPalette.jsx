import { useState, useEffect } from 'react';
import { Dialog, DialogContent } from '../ui/dialog';
import { Input } from '../ui/input';
import { ScrollArea } from '../ui/scroll-area';
import { cn, fuzzySearch } from '../../lib/utils';

const COMMANDS = [
  { id: 'file-new', label: 'File: New File', action: 'fileCreate', icon: 'fas fa-file-plus' },
  { id: 'folder-new', label: 'File: New Folder', action: 'folderCreate', icon: 'fas fa-folder-plus' },
  { id: 'terminal-toggle', label: 'View: Toggle Terminal', action: 'terminalToggle', icon: 'fas fa-terminal' },
  { id: 'sidebar-toggle', label: 'View: Toggle Sidebar', action: 'sidebarToggle', icon: 'fas fa-sidebar' },
  { id: 'theme-toggle', label: 'Preferences: Toggle Theme', action: 'themeToggle', icon: 'fas fa-palette' },
  { id: 'search-files', label: 'Go to File...', action: 'search', icon: 'fas fa-search' },
  { id: 'project-manager', label: 'Project: Manage Projects', action: 'projectManager', icon: 'fas fa-project-diagram' },
];

export function CommandPalette({ 
  isOpen, 
  onClose, 
  onFileCreate, 
  onFolderCreate, 
  onTerminalToggle, 
  onSidebarToggle, 
  onThemeToggle, 
  onSearch, 
  onProjectManager 
}) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

  const filteredCommands = fuzzySearch(COMMANDS, query, (cmd) => cmd.label);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
    }
  }, [isOpen]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const executeCommand = (command) => {
    switch (command.action) {
      case 'fileCreate':
        onFileCreate();
        break;
      case 'folderCreate':
        onFolderCreate();
        break;
      case 'terminalToggle':
        onTerminalToggle();
        break;
      case 'sidebarToggle':
        onSidebarToggle();
        break;
      case 'themeToggle':
        onThemeToggle();
        break;
      case 'search':
        onSearch();
        break;
      case 'projectManager':
        onProjectManager();
        break;
    }
    onClose();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => Math.min(prev + 1, filteredCommands.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => Math.max(prev - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredCommands[selectedIndex]) {
        executeCommand(filteredCommands[selectedIndex]);
      }
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-[var(--vscode-panel)] border-[var(--vscode-border)] text-[var(--vscode-text)] max-w-2xl p-0">
        <div className="flex flex-col">
          {/* Search Input */}
          <div className="p-4 border-b border-[var(--vscode-border)]">
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type a command or search..."
              className="bg-[var(--vscode-hover)] border-[var(--vscode-border)] text-[var(--vscode-text)]"
              autoFocus
            />
          </div>

          {/* Commands List */}
          <ScrollArea className="max-h-96">
            <div className="p-2">
              {filteredCommands.length === 0 ? (
                <div className="p-4 text-center text-[var(--vscode-muted)]">
                  No commands found
                </div>
              ) : (
                filteredCommands.map((command, index) => (
                  <div
                    key={command.id}
                    onClick={() => executeCommand(command)}
                    className={cn(
                      'flex items-center p-3 rounded cursor-pointer transition-colors',
                      index === selectedIndex
                        ? 'bg-[var(--vscode-blue)] text-white'
                        : 'hover:bg-[var(--vscode-hover)]'
                    )}
                  >
                    <i className={cn(command.icon, 'mr-3 w-4 text-center')}></i>
                    <span className="flex-1">{command.label}</span>
                  </div>
                ))
              )}
            </div>
          </ScrollArea>

          {/* Footer */}
          <div className="p-2 border-t border-[var(--vscode-border)] text-xs text-[var(--vscode-muted)] flex justify-between">
            <span>Use ↑↓ to navigate, Enter to select, Esc to close</span>
            <span>Ctrl+Shift+P</span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}