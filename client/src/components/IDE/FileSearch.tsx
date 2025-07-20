import { useState, useEffect, useMemo } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { FileItem } from '@/types/ide';
import { cn } from '@/lib/utils';

interface FileSearchProps {
  isOpen: boolean;
  onClose: () => void;
  files: FileItem[];
  onFileSelect: (file: FileItem) => void;
}

export function FileSearch({ isOpen, onClose, files, onFileSelect }: FileSearchProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

  const filteredFiles = useMemo(() => {
    if (!query.trim()) return files.filter(f => !f.isDirectory);
    
    const searchTerm = query.toLowerCase();
    return files
      .filter(file => !file.isDirectory)
      .filter(file => 
        file.name.toLowerCase().includes(searchTerm) ||
        file.path.toLowerCase().includes(searchTerm)
      )
      .sort((a, b) => {
        // Prioritize exact name matches
        const aNameMatch = a.name.toLowerCase().indexOf(searchTerm);
        const bNameMatch = b.name.toLowerCase().indexOf(searchTerm);
        
        if (aNameMatch !== -1 && bNameMatch === -1) return -1;
        if (bNameMatch !== -1 && aNameMatch === -1) return 1;
        
        // Then prioritize matches at the beginning
        if (aNameMatch !== -1 && bNameMatch !== -1) {
          if (aNameMatch !== bNameMatch) return aNameMatch - bNameMatch;
        }
        
        return a.name.localeCompare(b.name);
      });
  }, [files, query]);

  const handleSelect = (file: FileItem) => {
    onFileSelect(file);
    onClose();
    setQuery('');
    setSelectedIndex(0);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => Math.min(prev + 1, filteredFiles.length - 1));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => Math.max(prev - 1, 0));
        break;
      case 'Enter':
        e.preventDefault();
        if (filteredFiles[selectedIndex]) {
          handleSelect(filteredFiles[selectedIndex]);
        }
        break;
      case 'Escape':
        onClose();
        break;
    }
  };

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
    }
  }, [isOpen]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const getFileIcon = (fileName: string): string => {
    const extension = fileName.split('.').pop()?.toLowerCase();
    switch (extension) {
      case 'js':
      case 'jsx':
        return 'fab fa-js-square text-yellow-400';
      case 'ts':
      case 'tsx':
        return 'fab fa-js-square text-blue-400';
      case 'css':
        return 'fab fa-css3 text-blue-400';
      case 'html':
        return 'fab fa-html5 text-orange-400';
      case 'json':
        return 'fas fa-file-code text-green-400';
      case 'md':
        return 'fab fa-markdown text-blue-300';
      case 'py':
        return 'fab fa-python text-green-400';
      default:
        return 'fas fa-file text-gray-400';
    }
  };

  const highlightMatch = (text: string, query: string) => {
    if (!query) return text;
    
    const regex = new RegExp(`(${query})`, 'gi');
    const parts = text.split(regex);
    
    return parts.map((part, index) => 
      regex.test(part) ? (
        <span key={index} className="bg-[var(--vscode-selection)] text-[var(--vscode-text)] font-medium">
          {part}
        </span>
      ) : part
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-[var(--vscode-panel)] border-[var(--vscode-border)] text-[var(--vscode-text)] max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-[var(--vscode-text)]">Go to File</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search files by name..."
            className="bg-[var(--vscode-hover)] border-[var(--vscode-border)] text-[var(--vscode-text)]"
            autoFocus
          />

          <ScrollArea className="max-h-96">
            <div className="space-y-1">
              {filteredFiles.map((file, index) => (
                <div
                  key={file.id}
                  onClick={() => handleSelect(file)}
                  className={cn(
                    'flex items-center space-x-3 p-2 rounded cursor-pointer transition-colors',
                    index === selectedIndex
                      ? 'bg-[var(--vscode-selection)] text-[var(--vscode-text)]'
                      : 'hover:bg-[var(--vscode-hover)]'
                  )}
                >
                  <i className={cn(getFileIcon(file.name), 'text-sm')}></i>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium truncate">
                      {highlightMatch(file.name, query)}
                    </div>
                    <div className="text-xs text-[var(--vscode-muted)] truncate">
                      {highlightMatch(file.path, query)}
                    </div>
                  </div>
                </div>
              ))}
              {filteredFiles.length === 0 && (
                <div className="text-center py-8 text-[var(--vscode-muted)]">
                  {query ? 'No files found' : 'Start typing to search files'}
                </div>
              )}
            </div>
          </ScrollArea>
          
          <div className="text-xs text-[var(--vscode-muted)] border-t border-[var(--vscode-border)] pt-2">
            Use ↑↓ to navigate, Enter to select, Esc to close
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}