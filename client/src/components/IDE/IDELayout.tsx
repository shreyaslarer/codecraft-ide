import { useState, useCallback, useMemo } from 'react';
import { Allotment } from 'allotment';
import { TopNav } from './TopNav';
import { ActivityBar } from './ActivityBar';
import { FileExplorer } from './FileExplorer';
import { CodeEditor } from './CodeEditor';
import { AIChat } from './AIChat';
import { Terminal } from './Terminal';
import { useFiles } from '@/hooks/use-files';
import { AISettings, TabFile, FileItem } from '@/types/ide';

import 'allotment/dist/style.css';

export function IDELayout() {
  // State management
  const [activeView, setActiveView] = useState('explorer');
  const [isLeftSidebarOpen, setIsLeftSidebarOpen] = useState(true);
  const [isRightSidebarOpen, setIsRightSidebarOpen] = useState(true);
  const [isTerminalOpen, setIsTerminalOpen] = useState(true);
  const [openTabs, setOpenTabs] = useState<TabFile[]>([]);
  const [activeTabId, setActiveTabId] = useState<number | null>(null);
  const [selectedCode, setSelectedCode] = useState<{ code: string; language: string } | undefined>();

  const [aiSettings, setAiSettings] = useState<AISettings>({
    selectedModel: 'gpt-4o',
    apiKey: '',
    temperature: 0.7,
    maxTokens: 2000,
  });

  // File management
  const {
    files,
    selectedFileId,
    setSelectedFileId,
    getFileContent,
    saveFileContent,
    isLoading,
  } = useFiles(1); // Default project ID

  // File operations
  const handleFileSelect = useCallback(async (file: FileItem) => {
    if (file.isDirectory) return;

    // Check if file is already open
    const existingTab = openTabs.find(tab => tab.id === file.id);
    if (existingTab) {
      setActiveTabId(file.id);
      setSelectedFileId(file.id);
      return;
    }

    // Load file content
    const fileWithContent = await getFileContent(file.id);
    if (!fileWithContent) return;

    const newTab: TabFile = {
      id: file.id,
      name: file.name,
      path: file.path,
      content: fileWithContent.content,
      language: fileWithContent.language,
      isModified: false,
    };

    setOpenTabs(prev => [...prev, newTab]);
    setActiveTabId(file.id);
    setSelectedFileId(file.id);
  }, [openTabs, getFileContent, setSelectedFileId]);

  const handleTabChange = useCallback((tabId: number) => {
    setActiveTabId(tabId);
    setSelectedFileId(tabId);
  }, [setSelectedFileId]);

  const handleTabClose = useCallback((tabId: number) => {
    setOpenTabs(prev => {
      const newTabs = prev.filter(tab => tab.id !== tabId);
      
      // If we're closing the active tab, switch to another tab
      if (activeTabId === tabId) {
        const closingIndex = prev.findIndex(tab => tab.id === tabId);
        let newActiveId = null;
        
        if (newTabs.length > 0) {
          // Try to activate the tab to the right, or the one to the left
          const newActiveIndex = Math.min(closingIndex, newTabs.length - 1);
          newActiveId = newTabs[newActiveIndex].id;
        }
        
        setActiveTabId(newActiveId);
        setSelectedFileId(newActiveId);
      }
      
      return newTabs;
    });
  }, [activeTabId, setSelectedFileId]);

  const handleContentChange = useCallback((tabId: number, content: string) => {
    setOpenTabs(prev => prev.map(tab => 
      tab.id === tabId 
        ? { ...tab, content, isModified: tab.content !== content }
        : tab
    ));
  }, []);

  const handleCodeSelect = useCallback((code: string, language: string) => {
    setSelectedCode({ code, language });
  }, []);

  const handleSelectedCodeClear = useCallback(() => {
    setSelectedCode(undefined);
  }, []);

  // Keyboard shortcuts
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    // Ctrl/Cmd + ` to toggle terminal
    if ((e.ctrlKey || e.metaKey) && e.key === '`') {
      e.preventDefault();
      setIsTerminalOpen(prev => !prev);
    }
    
    // Ctrl/Cmd + B to toggle left sidebar
    if ((e.ctrlKey || e.metaKey) && e.key === 'b') {
      e.preventDefault();
      setIsLeftSidebarOpen(prev => !prev);
    }
    
    // Ctrl/Cmd + Shift + E to focus explorer
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'E') {
      e.preventDefault();
      setActiveView('explorer');
      setIsLeftSidebarOpen(true);
    }
    
    // Ctrl/Cmd + S to save current file
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
      e.preventDefault();
      if (activeTabId) {
        const activeTab = openTabs.find(tab => tab.id === activeTabId);
        if (activeTab && activeTab.isModified) {
          saveFileContent(activeTabId, activeTab.content);
          setOpenTabs(prev => prev.map(tab => 
            tab.id === activeTabId ? { ...tab, isModified: false } : tab
          ));
        }
      }
    }
  }, [activeTabId, openTabs, saveFileContent]);

  // Add keyboard listeners
  useState(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  });

  const mainContent = useMemo(() => (
    <Allotment vertical>
      <Allotment.Pane>
        <Allotment>
          {/* Left Panel */}
          {isLeftSidebarOpen && (
            <Allotment.Pane preferredSize={320} minSize={200} maxSize={600}>
              <FileExplorer
                projectId={1}
                onFileSelect={handleFileSelect}
                selectedFileId={selectedFileId}
                isOpen={isLeftSidebarOpen}
              />
            </Allotment.Pane>
          )}

          {/* Main Editor */}
          <Allotment.Pane>
            <CodeEditor
              tabs={openTabs}
              activeTabId={activeTabId}
              onTabChange={handleTabChange}
              onTabClose={handleTabClose}
              onContentChange={handleContentChange}
              onCodeSelect={handleCodeSelect}
            />
          </Allotment.Pane>

          {/* Right Panel */}
          {isRightSidebarOpen && (
            <Allotment.Pane preferredSize={320} minSize={200} maxSize={600}>
              <AIChat
                aiSettings={aiSettings}
                selectedCode={selectedCode}
                onSelectedCodeClear={handleSelectedCodeClear}
                isOpen={isRightSidebarOpen}
              />
            </Allotment.Pane>
          )}
        </Allotment>
      </Allotment.Pane>

      {/* Terminal */}
      {isTerminalOpen && (
        <Allotment.Pane preferredSize={200} minSize={100} maxSize={400}>
          <Terminal
            isOpen={isTerminalOpen}
            onToggle={() => setIsTerminalOpen(prev => !prev)}
          />
        </Allotment.Pane>
      )}
    </Allotment>
  ), [
    isLeftSidebarOpen,
    isRightSidebarOpen,
    isTerminalOpen,
    openTabs,
    activeTabId,
    selectedFileId,
    aiSettings,
    selectedCode,
    handleFileSelect,
    handleTabChange,
    handleTabClose,
    handleContentChange,
    handleCodeSelect,
    handleSelectedCodeClear,
  ]);

  return (
    <div className="h-screen flex flex-col bg-[var(--vscode-bg)] text-[var(--vscode-text)] overflow-hidden">
      {/* Top Navigation */}
      <TopNav
        aiSettings={aiSettings}
        onSettingsChange={setAiSettings}
      />

      {/* Main Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Activity Bar */}
        <ActivityBar
          activeView={activeView}
          onViewChange={setActiveView}
        />

        {/* Content Area */}
        <div className="flex-1 relative">
          {mainContent}
        </div>
      </div>
    </div>
  );
}
