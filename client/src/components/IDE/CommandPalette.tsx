import { useState, useEffect, useCallback } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

interface Command {
  id: string;
  title: string;
  description: string;
  action: () => void;
  category: string;
  keywords: string[];
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onFileCreate: () => void;
  onFolderCreate: () => void;
  onTerminalToggle: () => void;
  onSidebarToggle: () => void;
  onThemeToggle: () => void;
  onSearch: () => void;
  onProjectManager: () => void;
}

export function CommandPalette({
  isOpen,
  onClose,
  onFileCreate,
  onFolderCreate,
  onTerminalToggle,
  onSidebarToggle,
  onThemeToggle,
  onSearch,
  onProjectManager,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

  const commands: Command[] = [
    {
      id: 'file.new',
      title: 'New File',
      description: 'Create a new file',
      action: onFileCreate,
      category: 'File',
      keywords: ['file', 'new', 'create'],
    },
    {
      id: 'folder.new',
      title: 'New Folder',
      description: 'Create a new folder',
      action: onFolderCreate,
      category: 'File',
      keywords: ['folder', 'directory', 'new', 'create'],
    },
    {
      id: 'terminal.toggle',
      title: 'Toggle Terminal',
      description: 'Show or hide the terminal panel',
      action: onTerminalToggle,
      category: 'View',
      keywords: ['terminal', 'console', 'toggle'],
    },
    {
      id: 'sidebar.toggle',
      title: 'Toggle Sidebar',
      description: 'Show or hide the sidebar',
      action: onSidebarToggle,
      category: 'View',
      keywords: ['sidebar', 'panel', 'toggle'],
    },
    {
      id: 'theme.toggle',
      title: 'Toggle Theme',
      description: 'Switch between light and dark theme',
      action: onThemeToggle,
      category: 'View',
      keywords: ['theme', 'dark', 'light', 'toggle'],
    },
    {
      id: 'search.files',
      title: 'Search Files',
      description: 'Search for files in the project',
      action: onSearch,
      category: 'Search',
      keywords: ['search', 'find', 'files'],
    },
    {
      id: 'project.manage',
      title: 'Project Manager',
      description: 'Export or import project files',
      action: onProjectManager,
      category: 'Project',
      keywords: ['project', 'export', 'import', 'manager'],
    },
  ];

  const filteredCommands = commands.filter(command => {
    if (!query) return true;
    const searchText = query.toLowerCase();
    return (
      command.title.toLowerCase().includes(searchText) ||
      command.description.toLowerCase().includes(searchText) ||
      command.keywords.some(keyword => keyword.includes(searchText))
    );
  });

  const handleSelect = useCallback((command: Command) => {
    command.action();
    onClose();
    setQuery('');
    setSelectedIndex(0);
  }, [onClose]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => Math.min(prev + 1, filteredCommands.length - 1));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => Math.max(prev - 1, 0));
        break;
      case 'Enter':
        e.preventDefault();
        if (filteredCommands[selectedIndex]) {
          handleSelect(filteredCommands[selectedIndex]);
        }
        break;
      case 'Escape':
        onClose();
        break;
    }
  }, [filteredCommands, selectedIndex, handleSelect, onClose]);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
    }
  }, [isOpen]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const groupedCommands = filteredCommands.reduce((acc, command) => {
    if (!acc[command.category]) {
      acc[command.category] = [];
    }
    acc[command.category].push(command);
    return acc;
  }, {} as Record<string, Command[]>);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-[var(--vscode-panel)] border-[var(--vscode-border)] text-[var(--vscode-text)] max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-[var(--vscode-text)]">Command Palette</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a command or search..."
            className="bg-[var(--vscode-hover)] border-[var(--vscode-border)] text-[var(--vscode-text)]"
            autoFocus
          />

          <ScrollArea className="max-h-96">
            {Object.entries(groupedCommands).map(([category, commands]) => (
              <div key={category} className="mb-4">
                <div className="text-xs font-medium text-[var(--vscode-muted)] mb-2 px-2">
                  {category}
                </div>
                <div className="space-y-1">
                  {commands.map((command, index) => {
                    const globalIndex = filteredCommands.indexOf(command);
                    return (
                      <div
                        key={command.id}
                        onClick={() => handleSelect(command)}
                        className={cn(
                          'flex items-center justify-between p-2 rounded cursor-pointer transition-colors',
                          globalIndex === selectedIndex
                            ? 'bg-[var(--vscode-selection)] text-[var(--vscode-text)]'
                            : 'hover:bg-[var(--vscode-hover)]'
                        )}
                      >
                        <div>
                          <div className="font-medium">{command.title}</div>
                          <div className="text-sm text-[var(--vscode-muted)]">
                            {command.description}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
            {filteredCommands.length === 0 && (
              <div className="text-center py-8 text-[var(--vscode-muted)]">
                No commands found
              </div>
            )}
          </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  );
}