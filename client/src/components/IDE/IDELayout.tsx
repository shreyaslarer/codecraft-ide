import { useState, useCallback, useMemo, useEffect } from 'react';
import { Allotment } from 'allotment';
import { TopNav } from './TopNav';
import { ActivityBar } from './ActivityBar';
import { FileExplorer } from './FileExplorer';
import { CodeEditor } from './CodeEditor';
import { AIChat } from './AIChat';
import { Terminal } from './Terminal';
import { CommandPalette } from './CommandPalette';
import { FileSearch } from './FileSearch';
import { SettingsModal } from './SettingsModal';
import { FileUpload } from './FileUpload';
import { ProjectManager } from './ProjectManager';
import { ThemeProvider, useTheme } from './ThemeProvider';
import { useFiles } from '@/hooks/use-files';
import { AISettings, TabFile, FileItem } from '@/types/ide';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Upload } from 'lucide-react';

import 'allotment/dist/style.css';

function IDELayoutInner() {
  const { toggleTheme } = useTheme();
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

  // New state for advanced features
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isFileSearchOpen, setIsFileSearchOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isFileUploadOpen, setIsFileUploadOpen] = useState(false);
  const [isProjectManagerOpen, setIsProjectManagerOpen] = useState(false);
  
  // API Keys stored locally
  const [apiKeys, setApiKeys] = useState<Record<string, string>>(() => {
    try {
      const stored = localStorage.getItem('ide-api-keys');
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  });

  // Editor settings
  const [editorSettings, setEditorSettings] = useState(() => {
    try {
      const stored = localStorage.getItem('ide-editor-settings');
      return stored ? JSON.parse(stored) : {
        fontSize: 14,
        tabSize: 2,
        wordWrap: true,
        minimap: true,
        autoSave: true,
        formatOnSave: true,
      };
    } catch {
      return {
        fontSize: 14,
        tabSize: 2,
        wordWrap: true,
        minimap: true,
        autoSave: true,
        formatOnSave: true,
      };
    }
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

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl+Shift+P - Command Palette
      if (e.ctrlKey && e.shiftKey && e.key === 'P') {
        e.preventDefault();
        setIsCommandPaletteOpen(true);
      }
      
      // Ctrl+P - File Search
      if (e.ctrlKey && !e.shiftKey && e.key === 'p') {
        e.preventDefault();
        setIsFileSearchOpen(true);
      }
      
      // Ctrl+, - Settings
      if (e.ctrlKey && e.key === ',') {
        e.preventDefault();
        setIsSettingsOpen(true);
      }
      
      // Ctrl+` - Toggle Terminal
      if (e.ctrlKey && e.key === '`') {
        e.preventDefault();
        setIsTerminalOpen(prev => !prev);
      }
      
      // Ctrl+B - Toggle Sidebar
      if (e.ctrlKey && e.key === 'b') {
        e.preventDefault();
        setIsLeftSidebarOpen(prev => !prev);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Save API keys and settings to localStorage
  useEffect(() => {
    localStorage.setItem('ide-api-keys', JSON.stringify(apiKeys));
  }, [apiKeys]);

  useEffect(() => {
    localStorage.setItem('ide-editor-settings', JSON.stringify(editorSettings));
  }, [editorSettings]);

  const handleTabChange = useCallback((tabId: number) => {
    setActiveTabId(tabId);
    setSelectedFileId(tabId);
  }, [setSelectedFileId]);

  // Handler functions for modals and features
  const handleFileCreate = useCallback(() => {
    // Implementation would go here - creating new file
    console.log('Create new file');
  }, []);

  const handleFolderCreate = useCallback(() => {
    // Implementation would go here - creating new folder
    console.log('Create new folder');
  }, []);

  const handleFilesUploaded = useCallback((uploadedFiles: Array<{ name: string; content: string; path?: string }>) => {
    // Implementation to add uploaded files to the project
    console.log('Files uploaded:', uploadedFiles);
    setIsFileUploadOpen(false);
  }, []);

  const handleApiKeysChange = useCallback((newKeys: Record<string, string>) => {
    setApiKeys(newKeys);
  }, []);

  const handleEditorSettingsChange = useCallback((newSettings: any) => {
    setEditorSettings(newSettings);
  }, []);

  const handleProjectImport = useCallback((projectData: any) => {
    // Implementation to import project files would go here
    console.log('Project imported:', projectData);
    // This would integrate with the file management system
  }, []);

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
  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const mainContent = useMemo(() => (
    <Allotment vertical>
      <Allotment.Pane>
        <Allotment>
          {/* Left Panel */}
          {isLeftSidebarOpen && (
            <Allotment.Pane preferredSize={320} minSize={200} maxSize={600}>
              {activeView === 'explorer' && (
                <FileExplorer
                  projectId={1}
                  onFileSelect={handleFileSelect}
                  selectedFileId={selectedFileId}
                  isOpen={isLeftSidebarOpen}
                />
              )}
              {activeView === 'search' && (
                <div className="w-80 bg-[var(--vscode-sidebar)] border-r border-[var(--vscode-border)] flex flex-col">
                  <div className="p-3 border-b border-[var(--vscode-border)]">
                    <h3 className="text-xs font-medium uppercase tracking-wider text-[var(--vscode-muted)]">
                      Search
                    </h3>
                  </div>
                  <div className="p-3">
                    <div className="text-sm text-[var(--vscode-muted)]">
                      Search functionality coming soon...
                    </div>
                  </div>
                </div>
              )}
              {activeView === 'git' && (
                <div className="w-80 bg-[var(--vscode-sidebar)] border-r border-[var(--vscode-border)] flex flex-col">
                  <div className="p-3 border-b border-[var(--vscode-border)]">
                    <h3 className="text-xs font-medium uppercase tracking-wider text-[var(--vscode-muted)]">
                      Source Control
                    </h3>
                  </div>
                  <div className="p-3">
                    <div className="text-sm text-[var(--vscode-muted)]">
                      Git integration coming soon...
                    </div>
                  </div>
                </div>
              )}
              {activeView === 'debug' && (
                <div className="w-80 bg-[var(--vscode-sidebar)] border-r border-[var(--vscode-border)] flex flex-col">
                  <div className="p-3 border-b border-[var(--vscode-border)]">
                    <h3 className="text-xs font-medium uppercase tracking-wider text-[var(--vscode-muted)]">
                      Run and Debug
                    </h3>
                  </div>
                  <div className="p-3">
                    <div className="text-sm text-[var(--vscode-muted)]">
                      Debug functionality coming soon...
                    </div>
                  </div>
                </div>
              )}
              {activeView === 'extensions' && (
                <div className="w-80 bg-[var(--vscode-sidebar)] border-r border-[var(--vscode-border)] flex flex-col">
                  <div className="p-3 border-b border-[var(--vscode-border)]">
                    <h3 className="text-xs font-medium uppercase tracking-wider text-[var(--vscode-muted)]">
                      Extensions
                    </h3>
                  </div>
                  <div className="p-3">
                    <div className="text-sm text-[var(--vscode-muted)]">
                      Extensions marketplace coming soon...
                    </div>
                  </div>
                </div>
              )}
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
        onSettingsClick={() => setIsSettingsOpen(true)}
        onUploadClick={() => setIsFileUploadOpen(true)}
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

      {/* Command Palette */}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        onFileCreate={handleFileCreate}
        onFolderCreate={handleFolderCreate}
        onTerminalToggle={() => setIsTerminalOpen(prev => !prev)}
        onSidebarToggle={() => setIsLeftSidebarOpen(prev => !prev)}
        onThemeToggle={toggleTheme}
        onSearch={() => setIsFileSearchOpen(true)}
        onProjectManager={() => setIsProjectManagerOpen(true)}
      />

      {/* File Search */}
      <FileSearch
        isOpen={isFileSearchOpen}
        onClose={() => setIsFileSearchOpen(false)}
        files={files}
        onFileSelect={handleFileSelect}
      />

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        apiKeys={apiKeys}
        onApiKeysChange={handleApiKeysChange}
        editorSettings={editorSettings}
        onEditorSettingsChange={handleEditorSettingsChange}
      />

      {/* File Upload Modal */}
      <Dialog open={isFileUploadOpen} onOpenChange={setIsFileUploadOpen}>
        <DialogContent className="bg-[var(--vscode-panel)] border-[var(--vscode-border)] text-[var(--vscode-text)] max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-[var(--vscode-text)] flex items-center gap-2">
              <Upload className="h-5 w-5" />
              Upload Files
            </DialogTitle>
          </DialogHeader>
          <FileUpload onFilesUploaded={handleFilesUploaded} />
          <div className="flex justify-end pt-4">
            <Button
              variant="outline"
              onClick={() => setIsFileUploadOpen(false)}
              className="bg-[var(--vscode-hover)] border-[var(--vscode-border)] text-[var(--vscode-text)]"
            >
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Project Manager */}
      <ProjectManager
        isOpen={isProjectManagerOpen}
        onClose={() => setIsProjectManagerOpen(false)}
        files={files}
        onProjectImport={handleProjectImport}
      />
    </div>
  );
}

export function IDELayout() {
  return (
    <ThemeProvider>
      <IDELayoutInner />
    </ThemeProvider>
  );
}
