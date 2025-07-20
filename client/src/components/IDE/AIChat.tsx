import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { AIMessage, AISettings } from '@/types/ide';
import { useAI } from '@/hooks/use-ai';
import { cn } from '@/lib/utils';

interface AIChatProps {
  aiSettings: AISettings;
  selectedCode?: { code: string; language: string };
  onSelectedCodeClear: () => void;
  isOpen: boolean;
}

export function AIChat({ aiSettings, selectedCode, onSelectedCodeClear, isOpen }: AIChatProps) {
  const [messages, setMessages] = useState<AIMessage[]>([]);
  const [input, setInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const { chat, analyzeCode, explainCode, refactorCode, isLoading } = useAI({
    model: aiSettings.selectedModel,
    apiKey: aiSettings.apiKey,
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: AIMessage = {
      role: 'user',
      content: input.trim(),
      timestamp: new Date().toISOString(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsProcessing(true);

    try {
      const response = await chat([...messages, userMessage]);
      
      if (response) {
        const aiMessage: AIMessage = {
          role: 'assistant',
          content: response.message,
          timestamp: new Date().toISOString(),
          model: response.model,
        };
        
        setMessages(prev => [...prev, aiMessage]);
      }
    } catch (error) {
      console.error('Chat error:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleQuickAction = (action: 'explain' | 'refactor' | 'analyze') => {
    if (!selectedCode) return;

    const { code, language } = selectedCode;
    
    let prompt = '';
    switch (action) {
      case 'explain':
        prompt = `Please explain this ${language} code:\n\n\`\`\`${language}\n${code}\n\`\`\``;
        break;
      case 'refactor':
        prompt = `Please refactor this ${language} code for better performance and readability:\n\n\`\`\`${language}\n${code}\n\`\`\``;
        break;
      case 'analyze':
        prompt = `Please analyze this ${language} code for potential issues, improvements, and best practices:\n\n\`\`\`${language}\n${code}\n\`\`\``;
        break;
    }

    setInput(prompt);
    onSelectedCodeClear();
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  if (!isOpen) return null;

  return (
    <div className="w-80 bg-[var(--vscode-sidebar)] border-l border-[var(--vscode-border)] flex flex-col">
      {/* Header */}
      <div className="p-3 border-b border-[var(--vscode-border)]">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium flex items-center text-[var(--vscode-text)]">
            <i className="fas fa-robot text-[var(--vscode-blue)] mr-2"></i>
            AI Assistant
          </h3>
          <div className="flex items-center space-x-2">
            {isProcessing && (
              <i className="fas fa-spinner spin text-[var(--vscode-blue)]"></i>
            )}
            <Button
              size="sm"
              variant="ghost"
              className="w-6 h-6 p-0 text-[var(--vscode-muted)] hover:text-[var(--vscode-text)]"
              onClick={() => setMessages([])}
              title="Clear Chat"
            >
              <i className="fas fa-trash text-xs"></i>
            </Button>
          </div>
        </div>
        <div className="mt-2 text-xs text-[var(--vscode-muted)]">
          Model: {aiSettings.selectedModel}
        </div>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 p-3">
        <div className="space-y-4">
          {messages.length === 0 && (
            <div className="text-center text-[var(--vscode-muted)] py-8">
              <i className="fas fa-robot text-4xl mb-4 text-[var(--vscode-blue)]"></i>
              <p className="text-sm mb-2">AI Assistant Ready</p>
              <p className="text-xs">Ask me anything about your code!</p>
            </div>
          )}

          {messages.map((message, index) => (
            <div
              key={index}
              className={cn(
                'flex',
                message.role === 'user' ? 'justify-end' : 'justify-start'
              )}
            >
              <div
                className={cn(
                  'max-w-xs rounded-lg p-3',
                  message.role === 'user'
                    ? 'chat-message-user'
                    : 'chat-message-ai'
                )}
              >
                <div className="text-sm whitespace-pre-wrap">{message.content}</div>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-xs opacity-60">
                    {formatTime(message.timestamp)}
                  </span>
                  {message.role === 'assistant' && (
                    <div className="flex space-x-1 ml-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => copyToClipboard(message.content)}
                        className="w-5 h-5 p-0 text-xs text-[var(--vscode-muted)] hover:text-[var(--vscode-text)]"
                        title="Copy"
                      >
                        <i className="fas fa-copy"></i>
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}

          {isProcessing && (
            <div className="flex justify-start">
              <div className="chat-message-ai max-w-xs">
                <div className="flex items-center space-x-2">
                  <i className="fas fa-spinner spin text-[var(--vscode-blue)]"></i>
                  <span className="text-sm">AI is thinking...</span>
                </div>
              </div>
            </div>
          )}
        </div>
        <div ref={messagesEndRef} />
      </ScrollArea>

      {/* Selected Code Context */}
      {selectedCode && (
        <div className="p-3 border-t border-[var(--vscode-border)] bg-[var(--vscode-panel)]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-[var(--vscode-text)] flex items-center">
              <i className="fas fa-code mr-1 text-[var(--vscode-blue)]"></i>
              Selected Code
            </span>
            <Button
              size="sm"
              variant="ghost"
              onClick={onSelectedCodeClear}
              className="w-4 h-4 p-0 text-[var(--vscode-muted)] hover:text-[var(--vscode-text)]"
            >
              <i className="fas fa-times text-xs"></i>
            </Button>
          </div>
          <div className="bg-[var(--vscode-bg)] rounded p-2 mb-2 text-xs font-mono max-h-20 overflow-y-auto">
            <code className="text-[var(--vscode-text)]">{selectedCode.code}</code>
          </div>
          <div className="flex space-x-1">
            <Button
              size="sm"
              onClick={() => handleQuickAction('explain')}
              className="text-xs bg-[var(--vscode-hover)] hover:bg-[var(--vscode-panel)] border border-[var(--vscode-border)] px-2 py-1 h-6"
            >
              <i className="fas fa-question-circle mr-1"></i> Explain
            </Button>
            <Button
              size="sm"
              onClick={() => handleQuickAction('refactor')}
              className="text-xs bg-[var(--vscode-hover)] hover:bg-[var(--vscode-panel)] border border-[var(--vscode-border)] px-2 py-1 h-6"
            >
              <i className="fas fa-magic mr-1"></i> Refactor
            </Button>
            <Button
              size="sm"
              onClick={() => handleQuickAction('analyze')}
              className="text-xs bg-[var(--vscode-hover)] hover:bg-[var(--vscode-panel)] border border-[var(--vscode-border)] px-2 py-1 h-6"
            >
              <i className="fas fa-search mr-1"></i> Analyze
            </Button>
          </div>
        </div>
      )}

      {/* Input Area */}
      <div className="p-3 border-t border-[var(--vscode-border)]">
        <div className="flex space-x-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask AI about your code..."
            className="flex-1 bg-[var(--vscode-hover)] border-[var(--vscode-border)] text-[var(--vscode-text)] text-sm"
            disabled={isLoading}
          />
          <Button
            onClick={handleSendMessage}
            disabled={!input.trim() || isLoading}
            className="bg-[var(--vscode-blue)] hover:bg-blue-600 text-white px-3 py-2"
          >
            <i className="fas fa-paper-plane"></i>
          </Button>
        </div>
        
        <div className="flex items-center mt-2 space-x-2">
          <Button
            size="sm"
            onClick={() => setInput('Explain this code')}
            className="text-xs bg-[var(--vscode-hover)] hover:bg-[var(--vscode-panel)] border border-[var(--vscode-border)] px-2 py-1 h-6"
          >
            <i className="fas fa-code mr-1"></i> Explain Code
          </Button>
          <Button
            size="sm"
            onClick={() => setInput('Refactor this code for better performance')}
            className="text-xs bg-[var(--vscode-hover)] hover:bg-[var(--vscode-panel)] border border-[var(--vscode-border)] px-2 py-1 h-6"
          >
            <i className="fas fa-magic mr-1"></i> Refactor
          </Button>
          <Button
            size="sm"
            onClick={() => setInput('Find bugs in this code')}
            className="text-xs bg-[var(--vscode-hover)] hover:bg-[var(--vscode-panel)] border border-[var(--vscode-border)] px-2 py-1 h-6"
          >
            <i className="fas fa-bug mr-1"></i> Debug
          </Button>
        </div>
      </div>
    </div>
  );
}
