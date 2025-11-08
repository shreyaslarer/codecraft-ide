import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { Input } from '../ui/input';
import { ScrollArea } from '../ui/scroll-area';
import { Search } from 'lucide-react';
import { cn, fuzzySearch, getFileIcon, getFileIconColor } from '../../lib/utils';

export function FileSearch({ isOpen, onClose, files, onFileSelect }) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

  // Filter out directories and search only files
  const searchableFiles = files.filter(file => !file.isDirectory);
  const filteredFiles = fuzzySearch(searchableFiles, query, (file) => file.name);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
    }
  }, [isOpen]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const handleFileSelect = (file) => {
    onFileSelect(file);
    onClose();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => Math.min(prev + 1, filteredFiles.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => Math.max(prev - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredFiles[selectedIndex]) {
        handleFileSelect(filteredFiles[selectedIndex]);
      }
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-[var(--vscode-panel)] border-[var(--vscode-border)] text-[var(--vscode-text)] max-w-2xl p-0">
        <DialogHeader className="p-4 border-b border-[var(--vscode-border)]">
          <DialogTitle className="text-[var(--vscode-text)] flex items-center gap-2">
            <Search className="h-5 w-5" />
            Go to File
          </DialogTitle>
        </DialogHeader>

        <div className="flex flex-col">
          {/* Search Input */}
          <div className="p-4 border-b border-[var(--vscode-border)]">
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Search files by name..."
              className="bg-[var(--vscode-hover)] border-[var(--vscode-border)] text-[var(--vscode-text)]"
              autoFocus
            />
          </div>

          {/* Files List */}
          <ScrollArea className="max-h-96">
            <div className="p-2">
              {filteredFiles.length === 0 ? (
                <div className="p-4 text-center text-[var(--vscode-muted)]">
                  {query ? 'No files found' : 'Start typing to search files...'}
                </div>
              ) : (
                filteredFiles.map((file, index) => (
                  <div
                    key={file.id}
                    onClick={() => handleFileSelect(file)}
                    className={cn(
                      'flex items-center p-3 rounded cursor-pointer transition-colors',
                      index === selectedIndex
                        ? 'bg-[var(--vscode-blue)] text-white'
                        : 'hover:bg-[var(--vscode-hover)]'
                    )}
                  >
                    <i className={cn(
                      getFileIcon(file.name),
                      index === selectedIndex ? 'text-white' : getFileIconColor(file.name),
                      'mr-3 w-4 text-center'
                    )}></i>
                    <div className="flex-1">
                      <div className="font-medium">{file.name}</div>
                      <div className={cn(
                        'text-xs',
                        index === selectedIndex ? 'text-white opacity-80' : 'text-[var(--vscode-muted)]'
                      )}>
                        {file.path}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </ScrollArea>

          {/* Footer */}
          <div className="p-2 border-t border-[var(--vscode-border)] text-xs text-[var(--vscode-muted)] flex justify-between">
            <span>Use ↑↓ to navigate, Enter to open, Esc to close</span>
            <span>Ctrl+P</span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}