import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { TerminalCommand } from '@/types/ide';
import { cn } from '@/lib/utils';

interface TerminalProps {
  isOpen: boolean;
  onToggle: () => void;
}

export function Terminal({ isOpen, onToggle }: TerminalProps) {
  const [history, setHistory] = useState<TerminalCommand[]>([
    {
      command: 'npm start',
      output: `> my-ai-app@0.1.0 start
> react-scripts start

Starting the development server...

Compiled successfully!

You can now view my-ai-app in the browser.
Local: http://localhost:3000`,
      timestamp: new Date().toISOString(),
      exitCode: 0,
    },
  ]);
  const [currentCommand, setCurrentCommand] = useState('');
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history]);

  const executeCommand = (command: string): TerminalCommand => {
    const timestamp = new Date().toISOString();
    
    // Simulate basic commands
    switch (command.toLowerCase().trim()) {
      case 'clear':
        setHistory([]);
        return {
          command,
          output: '',
          timestamp,
          exitCode: 0,
        };
        
      case 'ls':
      case 'dir':
        return {
          command,
          output: `public/
src/
package.json
README.md
.gitignore`,
          timestamp,
          exitCode: 0,
        };
        
      case 'pwd':
        return {
          command,
          output: '/workspace/my-ai-app',
          timestamp,
          exitCode: 0,
        };
        
      case 'npm install':
        return {
          command,
          output: `npm WARN deprecated package@1.0.0: Package deprecated

added 1234 packages from 567 contributors and audited 1235 packages in 12.345s

found 0 vulnerabilities`,
          timestamp,
          exitCode: 0,
        };
        
      case 'npm test':
        return {
          command,
          output: `> my-ai-app@0.1.0 test
> react-scripts test

No tests to run.`,
          timestamp,
          exitCode: 0,
        };
        
      case 'git status':
        return {
          command,
          output: `On branch main
Your branch is up to date with 'origin/main'.

Changes not staged for commit:
  (use "git add <file>..." to update what will be committed)
  (use "git checkout -- <file>..." to discard changes in working directory)

        modified:   src/App.js

no changes added to commit (use "git add" to stage changes)`,
          timestamp,
          exitCode: 0,
        };
        
      case 'help':
        return {
          command,
          output: `Available commands:
- ls, dir: List directory contents
- pwd: Print working directory
- clear: Clear terminal
- npm install: Install dependencies
- npm start: Start development server
- npm test: Run tests
- git status: Check git status
- help: Show this help`,
          timestamp,
          exitCode: 0,
        };
        
      default:
        if (command.startsWith('echo ')) {
          return {
            command,
            output: command.slice(5),
            timestamp,
            exitCode: 0,
          };
        }
        
        return {
          command,
          output: `bash: ${command}: command not found`,
          timestamp,
          exitCode: 127,
        };
    }
  };

  const handleCommandSubmit = () => {
    if (!currentCommand.trim()) return;

    const result = executeCommand(currentCommand);
    
    if (result.command !== 'clear') {
      setHistory(prev => [...prev, result]);
    }
    
    setCommandHistory(prev => [currentCommand, ...prev.slice(0, 49)]); // Keep last 50 commands
    setCurrentCommand('');
    setHistoryIndex(-1);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleCommandSubmit();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (historyIndex < commandHistory.length - 1) {
        const newIndex = historyIndex + 1;
        setHistoryIndex(newIndex);
        setCurrentCommand(commandHistory[newIndex]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex > 0) {
        const newIndex = historyIndex - 1;
        setHistoryIndex(newIndex);
        setCurrentCommand(commandHistory[newIndex]);
      } else if (historyIndex === 0) {
        setHistoryIndex(-1);
        setCurrentCommand('');
      }
    }
  };

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString();
  };

  return (
    <div
      className={cn(
        'bg-[var(--vscode-bg)] border-t border-[var(--vscode-border)] flex flex-col transition-all duration-200',
        isOpen ? 'h-48' : 'h-0 overflow-hidden'
      )}
    >
      {/* Header */}
      <div className="h-8 bg-[var(--vscode-panel)] border-b border-[var(--vscode-border)] flex items-center justify-between px-4">
        <div className="flex items-center space-x-4">
          <div className="flex space-x-2">
            <button className="text-xs px-2 py-1 bg-[var(--vscode-hover)] rounded text-[var(--vscode-text)] border-b-2 border-[var(--vscode-blue)]">
              <i className="fas fa-terminal mr-1"></i> Terminal
            </button>
            <button className="text-xs px-2 py-1 text-[var(--vscode-muted)] hover:text-[var(--vscode-text)]">
              <i className="fas fa-exclamation-triangle mr-1"></i> Problems (0)
            </button>
            <button className="text-xs px-2 py-1 text-[var(--vscode-muted)] hover:text-[var(--vscode-text)]">
              <i className="fas fa-play mr-1"></i> Debug Console
            </button>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Button
            size="sm"
            variant="ghost"
            className="w-6 h-6 p-0 text-[var(--vscode-muted)] hover:text-[var(--vscode-text)]"
            title="New Terminal"
          >
            <i className="fas fa-plus text-xs"></i>
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setHistory([])}
            className="w-6 h-6 p-0 text-[var(--vscode-muted)] hover:text-[var(--vscode-text)]"
            title="Clear Terminal"
          >
            <i className="fas fa-trash text-xs"></i>
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={onToggle}
            className="w-6 h-6 p-0 text-[var(--vscode-muted)] hover:text-[var(--vscode-text)]"
            title="Toggle Terminal"
          >
            <i className={cn('fas text-xs', isOpen ? 'fa-chevron-down' : 'fa-chevron-up')}></i>
          </Button>
        </div>
      </div>

      {/* Terminal Content */}
      <div className="flex-1 overflow-hidden">
        <ScrollArea className="h-full">
          <div ref={scrollRef} className="p-4 font-mono text-sm space-y-1">
            {history.map((entry, index) => (
              <div key={index}>
                {/* Command */}
                <div className="flex">
                  <span className="text-green-400">user@ai-ide</span>
                  <span className="text-[var(--vscode-text)]">:</span>
                  <span className="text-blue-400">~/my-ai-app</span>
                  <span className="text-[var(--vscode-text)]">$ {entry.command}</span>
                </div>
                
                {/* Output */}
                {entry.output && (
                  <div className={cn(
                    'whitespace-pre-wrap pl-0',
                    entry.exitCode === 0 ? 'text-[var(--vscode-text)]' : 'text-red-400'
                  )}>
                    {entry.output}
                  </div>
                )}
              </div>
            ))}

            {/* Current Prompt */}
            <div className="flex items-center">
              <span className="text-green-400">user@ai-ide</span>
              <span className="text-[var(--vscode-text)]">:</span>
              <span className="text-blue-400">~/my-ai-app</span>
              <span className="text-[var(--vscode-text)]">$&nbsp;</span>
              <Input
                ref={inputRef}
                value={currentCommand}
                onChange={(e) => setCurrentCommand(e.target.value)}
                onKeyDown={handleKeyDown}
                className="flex-1 bg-transparent border-none text-[var(--vscode-text)] p-0 h-auto focus:ring-0 focus:ring-offset-0 font-mono text-sm"
                autoFocus={isOpen}
                placeholder=""
              />
              <span className="terminal-cursor bg-[var(--vscode-text)] w-2 h-4 inline-block ml-1"></span>
            </div>
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}
