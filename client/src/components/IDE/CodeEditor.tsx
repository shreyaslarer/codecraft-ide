import { useEffect, useRef, useState } from 'react';
import { Editor, OnMount } from '@monaco-editor/react';
import * as monaco from 'monaco-editor';
import { TabFile } from '@/types/ide';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface CodeEditorProps {
  tabs: TabFile[];
  activeTabId: number | null;
  onTabChange: (tabId: number) => void;
  onTabClose: (tabId: number) => void;
  onContentChange: (tabId: number, content: string) => void;
  onCodeSelect: (selectedCode: string, language: string) => void;
}

export function CodeEditor({
  tabs,
  activeTabId,
  onTabChange,
  onTabClose,
  onContentChange,
  onCodeSelect,
}: CodeEditorProps) {
  const editorRef = useRef<monaco.editor.IStandaloneCodeEditor | null>(null);
  const [selectedCode, setSelectedCode] = useState('');

  const activeTab = tabs.find(tab => tab.id === activeTabId);

  const handleEditorDidMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;

    // Configure editor theme
    monaco.editor.defineTheme('vs-code-dark', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: 'comment', foreground: '6A9955' },
        { token: 'keyword', foreground: 'C586C0' },
        { token: 'string', foreground: 'CE9178' },
        { token: 'number', foreground: 'B5CEA8' },
        { token: 'type', foreground: '4EC9B0' },
        { token: 'function', foreground: 'DCDCAA' },
        { token: 'variable', foreground: '9CDCFE' },
      ],
      colors: {
        'editor.background': '#1E1E1E',
        'editor.foreground': '#CCCCCC',
        'editor.lineHighlightBackground': '#2D2D30',
        'editor.selectionBackground': '#264F78',
        'editor.inactiveSelectionBackground': '#3A3D41',
        'editorCursor.foreground': '#FFFFFF',
        'editorWhitespace.foreground': '#404040',
        'editorIndentGuide.background': '#404040',
        'editorLineNumber.foreground': '#858585',
        'editorLineNumber.activeForeground': '#CCCCCC',
      },
    });

    monaco.editor.setTheme('vs-code-dark');

    // Handle selection changes
    editor.onDidChangeCursorSelection((e) => {
      const selection = editor.getModel()?.getValueInRange(e.selection);
      if (selection && selection.trim()) {
        setSelectedCode(selection);
      }
    });

    // Add keyboard shortcuts
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => {
      // Handle save
      if (activeTab) {
        console.log('Saving file:', activeTab.name);
      }
    });

    // Add AI context menu
    editor.addAction({
      id: 'ask-ai-explain',
      label: 'Ask AI to Explain',
      contextMenuGroupId: 'ai',
      contextMenuOrder: 1,
      run: (editor) => {
        const selection = editor.getModel()?.getValueInRange(editor.getSelection()!);
        if (selection && activeTab) {
          onCodeSelect(selection, activeTab.language);
        }
      },
    });

    editor.addAction({
      id: 'ask-ai-refactor',
      label: 'Ask AI to Refactor',
      contextMenuGroupId: 'ai',
      contextMenuOrder: 2,
      run: (editor) => {
        const selection = editor.getModel()?.getValueInRange(editor.getSelection()!);
        if (selection && activeTab) {
          onCodeSelect(selection, activeTab.language);
        }
      },
    });
  };

  const getLanguage = (fileName: string): string => {
    const extension = fileName.split('.').pop()?.toLowerCase();
    switch (extension) {
      case 'js':
      case 'jsx':
        return 'javascript';
      case 'ts':
      case 'tsx':
        return 'typescript';
      case 'css':
        return 'css';
      case 'html':
        return 'html';
      case 'json':
        return 'json';
      case 'md':
        return 'markdown';
      case 'py':
        return 'python';
      case 'java':
        return 'java';
      case 'xml':
        return 'xml';
      default:
        return 'plaintext';
    }
  };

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

  const handleTabClose = (e: React.MouseEvent, tabId: number) => {
    e.stopPropagation();
    onTabClose(tabId);
  };

  return (
    <div className="flex-1 flex flex-col bg-[var(--vscode-bg)]">
      {/* Tab Bar */}
      <div className="h-9 bg-[var(--vscode-panel)] border-b border-[var(--vscode-border)] flex items-center">
        <div className="flex overflow-x-auto">
          {tabs.map((tab) => (
            <div
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={cn(
                'flex items-center px-3 py-2 border-r border-[var(--vscode-border)] text-sm cursor-pointer group min-w-max',
                activeTabId === tab.id
                  ? 'tab-active bg-[var(--vscode-bg)] text-[var(--vscode-text)]'
                  : 'tab-inactive bg-[var(--vscode-panel)] text-[var(--vscode-muted)]'
              )}
            >
              <i className={cn(getFileIcon(tab.name), 'mr-2')}></i>
              <span className={cn(tab.isModified && 'italic')}>
                {tab.name}
                {tab.isModified && '*'}
              </span>
              <button
                onClick={(e) => handleTabClose(e, tab.id)}
                className="ml-2 p-0.5 rounded opacity-0 group-hover:opacity-100 hover:bg-[var(--vscode-hover)] transition-opacity"
              >
                <i className="fas fa-times text-xs"></i>
              </button>
            </div>
          ))}
        </div>

        {tabs.length > 0 && (
          <div className="flex-1 flex justify-end pr-2">
            <Button
              size="sm"
              variant="ghost"
              className="text-[var(--vscode-muted)] hover:text-[var(--vscode-text)] h-6 px-2"
            >
              <i className="fas fa-ellipsis-h"></i>
            </Button>
          </div>
        )}
      </div>

      {/* Editor Area */}
      <div className="flex-1 relative">
        {activeTab ? (
          <>
            <Editor
              height="100%"
              language={getLanguage(activeTab.name)}
              value={activeTab.content}
              onChange={(value) => {
                if (value !== undefined) {
                  onContentChange(activeTab.id, value);
                }
              }}
              onMount={handleEditorDidMount}
              theme="vs-code-dark"
              options={{
                fontFamily: 'Fira Code, monospace',
                fontSize: 14,
                lineHeight: 1.5,
                minimap: { enabled: true },
                scrollBeyondLastLine: false,
                renderWhitespace: 'selection',
                rulers: [80, 120],
                wordWrap: 'on',
                folding: true,
                lineNumbers: 'on',
                glyphMargin: true,
                automaticLayout: true,
                tabSize: 2,
                insertSpaces: true,
                detectIndentation: true,
                roundedSelection: false,
                scrollbar: {
                  verticalScrollbarSize: 8,
                  horizontalScrollbarSize: 8,
                },
              }}
            />

            {/* AI Quick Actions */}
            {selectedCode && (
              <div className="absolute top-4 right-4 bg-[var(--vscode-panel)] border border-[var(--vscode-border)] rounded shadow-lg p-2 flex space-x-2 z-10">
                <Button
                  size="sm"
                  onClick={() => onCodeSelect(selectedCode, activeTab.language)}
                  className="text-xs bg-[var(--vscode-blue)] hover:bg-blue-600 text-white px-2 py-1 h-6"
                >
                  <i className="fas fa-robot mr-1"></i> Ask AI
                </Button>
              </div>
            )}
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <i className="fas fa-folder-open text-6xl text-[var(--vscode-muted)] mb-4"></i>
              <p className="text-[var(--vscode-muted)] text-lg">No file selected</p>
              <p className="text-[var(--vscode-muted)] text-sm mt-2">
                Open a file from the explorer to start coding
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
