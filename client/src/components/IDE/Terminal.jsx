import { useState, useRef, useEffect } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { ScrollArea } from '../ui/scroll-area';
import { X, Minus, Square, Terminal as TerminalIcon, Sparkles } from 'lucide-react';
import '../../styles/design-system.css';

export function Terminal({ isOpen, onToggle }) {
  const [history, setHistory] = useState([
    { type: 'system', content: '🚀 Welcome to CodeCraft Terminal', timestamp: new Date() },
    { type: 'system', content: '✨ AI-powered development environment ready', timestamp: new Date() },
    { type: 'output', content: 'Type "help" for available commands', timestamp: new Date() },
  ]);
  const [currentInput, setCurrentInput] = useState('');
  const [commandHistory, setCommandHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const inputRef = useRef(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history]);

  const executeCommand = (command) => {
    const trimmedCommand = command.trim();
    
    // Add command to history
    setHistory(prev => [...prev, { 
      type: 'command', 
      content: `$ ${trimmedCommand}`, 
      timestamp: new Date() 
    }]);

    // Add to command history
    setCommandHistory(prev => [...prev, trimmedCommand]);
    setHistoryIndex(-1);

    // Process command
    let output = '';
    switch (trimmedCommand.toLowerCase()) {
      case 'help':
        output = `🎯 Available commands:
  help     - Show this help message
  clear    - Clear terminal
  ls       - List files and directories
  pwd      - Show current directory
  whoami   - Show current user
  date     - Show current date and time
  echo     - Echo text to terminal
  node -v  - Show Node.js version
  npm -v   - Show npm version
  ai       - Ask AI assistant for help
  theme    - Toggle terminal theme
  status   - Show system status`;
        break;
      case 'clear':
        setHistory([]);
        return;
      case 'ls':
        output = `📁 src/          📁 public/       📄 package.json
📄 README.md     📁 node_modules/ 📄 vite.config.js
📁 components/   📄 index.html    📄 tailwind.config.js`;
        break;
      case 'pwd':
        output = '📍 /workspace/codecraft-ide';
        break;
      case 'whoami':
        output = '👨‍💻 developer (CodeCraft User)';
        break;
      case 'date':
        output = `🕐 ${new Date().toLocaleString()}`;
        break;
      case 'node -v':
        output = '🟢 Node.js v18.17.0';
        break;
      case 'npm -v':
        output = '📦 npm v9.6.7';
        break;
      case 'ai':
        output = '🤖 AI Assistant: How can I help you with your code today?';
        break;
      case 'theme':
        output = '🎨 Terminal theme: Midnight Sandstone (Active)';
        break;
      case 'status':
        output = `⚡ System Status:
🟢 CodeCraft IDE: Running
🟢 AI Assistant: Online
🟢 Terminal: Active
🟢 File System: Ready
💾 Memory Usage: 45%
🔋 Performance: Optimal`;
        break;
      default:
        if (trimmedCommand.startsWith('echo ')) {
          output = trimmedCommand.substring(5);
        } else if (trimmedCommand === '') {
          return;
        } else {
          output = `Command not found: ${trimmedCommand}. Type "help" for available commands.`;
        }
    }

    // Add output to history
    setHistory(prev => [...prev, { 
      type: 'output', 
      content: output, 
      timestamp: new Date() 
    }]);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      executeCommand(currentInput);
      setCurrentInput('');
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (commandHistory.length > 0) {
        const newIndex = historyIndex === -1 ? commandHistory.length - 1 : Math.max(0, historyIndex - 1);
        setHistoryIndex(newIndex);
        setCurrentInput(commandHistory[newIndex]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex !== -1) {
        const newIndex = historyIndex + 1;
        if (newIndex >= commandHistory.length) {
          setHistoryIndex(-1);
          setCurrentInput('');
        } else {
          setHistoryIndex(newIndex);
          setCurrentInput(commandHistory[newIndex]);
        }
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="flex flex-col animate-fade-in z-40 fixed left-0 right-0 bottom-0 bg-[#1e1e1e] border-t border-[#3c3c3c]">
      <div className="h-[35px] flex items-center justify-between px-4 bg-[#252526] border-b border-[#3c3c3c]">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <TerminalIcon className="w-4 h-4 text-[#0e639c]" />
            <span className="text-sm font-medium text-[#cccccc]">Terminal</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-[#3fb950] animate-pulse"></div>
            <span className="text-xs text-[#6b6b6b]">Ready</span>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Button
            size="sm"
            variant="ghost"
            className="w-7 h-7 p-0 transition-smooth hover:bg-[var(--accent-selection)]"
            style={{ color: 'var(--text-muted)' }}
            title="Minimize"
          >
            <Minus className="w-3 h-3" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="w-7 h-7 p-0 transition-smooth hover:bg-[var(--accent-selection)]"
            style={{ color: 'var(--text-muted)' }}
            title="Maximize"
          >
            <Square className="w-3 h-3" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={onToggle}
            className="w-7 h-7 p-0 transition-smooth hover:bg-red-500 hover:text-white"
            style={{ color: 'var(--text-muted)' }}
            title="Close"
          >
            <X className="w-3 h-3" />
          </Button>
        </div>
      </div>

      {/* Modern Terminal Content */}
      <div className="flex-1 flex flex-col min-h-0">
        <ScrollArea className="flex-1 p-4" ref={scrollRef}>
          <div className="space-y-2" style={{ fontFamily: 'var(--font-code)' }}>
            {history.map((entry, index) => (
              <div key={index} className="flex leading-relaxed">
                <span className={
                  entry.type === 'command' 
                    ? 'text-[var(--accent-primary)] font-medium' 
                    : entry.type === 'system'
                    ? 'text-[var(--text-keywords)]'
                    : 'text-[var(--text-secondary)]'
                }>
                  {entry.content}
                </span>
              </div>
            ))}
          </div>
        </ScrollArea>

        {/* Modern Command Input */}
        <div className="p-4" style={{ borderTop: '1px solid var(--accent-border)' }}>
          <div className="flex items-center gap-3" style={{ fontFamily: 'var(--font-code)' }}>
            <div className="flex items-center gap-2">
              <Sparkles className="w-3 h-3" style={{ color: 'var(--accent-primary)' }} />
              <span className="font-bold" style={{ color: 'var(--accent-primary)' }}>$</span>
            </div>
            <Input
              ref={inputRef}
              value={currentInput}
              onChange={(e) => setCurrentInput(e.target.value)}
              onKeyDown={handleKeyDown}
              className="flex-1 bg-transparent border-none p-0 focus:ring-0 focus:outline-none transition-smooth"
              style={{ 
                color: 'var(--text-primary)',
                fontSize: '14px'
              }}
              placeholder="Type a command or 'help' for assistance..."
            />
            <div className="w-2 h-5 animate-pulse" 
                 style={{ background: 'var(--accent-primary)' }}></div>
          </div>
        </div>
      </div>
    </div>
  );
}