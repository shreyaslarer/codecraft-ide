import { useState, useCallback, useMemo, useEffect } from 'react';
import { Allotment } from 'allotment';
import { MenuBar } from './MenuBar';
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
import { useFiles } from '../../hooks/use-files';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { Button } from '../ui/button';
import { Upload } from 'lucide-react';
import { DEFAULT_AI_SETTINGS, DEFAULT_EDITOR_SETTINGS } from '../../types/ide';
import { getFromStorage, setToStorage } from '../../lib/utils';
import { useToast } from '../../hooks/use-toast';
import '../../styles/design-system.css';

import 'allotment/dist/style.css';

function IDELayoutInner() {
  const { toggleTheme } = useTheme();
  const { toast } = useToast();

  // State management
  const [activeView, setActiveView] = useState('explorer');
  const [isLeftSidebarOpen, setIsLeftSidebarOpen] = useState(true);
  const [isRightSidebarOpen, setIsRightSidebarOpen] = useState(true);
  const [isTerminalOpen, setIsTerminalOpen] = useState(true);
  const [openTabs, setOpenTabs] = useState([]);
  const [activeTabId, setActiveTabId] = useState(null);
  const [selectedCode, setSelectedCode] = useState(undefined);

  const [aiSettings, setAiSettings] = useState(() =>
    getFromStorage('ide-ai-settings', DEFAULT_AI_SETTINGS)
  );

  // New state for advanced features
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isFileSearchOpen, setIsFileSearchOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isFileUploadOpen, setIsFileUploadOpen] = useState(false);
  const [isProjectManagerOpen, setIsProjectManagerOpen] = useState(false);

  // API Keys stored locally
  const [apiKeys, setApiKeys] = useState(() =>
    getFromStorage('ide-api-keys', {})
  );

  // Editor settings
  const [editorSettings, setEditorSettings] = useState(() =>
    getFromStorage('ide-editor-settings', DEFAULT_EDITOR_SETTINGS)
  );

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
  const handleFileSelect = useCallback(async (file) => {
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

    const newTab = {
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

  // Basic keyboard shortcuts (without file operations)
  useEffect(() => {
    const handleKeyDown = (e) => {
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

  // Save settings to localStorage
  useEffect(() => {
    setToStorage('ide-api-keys', apiKeys);
  }, [apiKeys]);

  useEffect(() => {
    setToStorage('ide-editor-settings', editorSettings);
  }, [editorSettings]);

  useEffect(() => {
    setToStorage('ide-ai-settings', aiSettings);
  }, [aiSettings]);

  const handleTabChange = useCallback((tabId) => {
    setActiveTabId(tabId);
    setSelectedFileId(tabId);
  }, [setSelectedFileId]);

  // Handler functions for modals and features
  const handleFileCreate = useCallback(() => {
    console.log('Create new file');
  }, []);

  const handleFolderCreate = useCallback(() => {
    console.log('Create new folder');
  }, []);

  const handleFilesUploaded = useCallback((uploadedFiles) => {
    console.log('Files uploaded:', uploadedFiles);
    setIsFileUploadOpen(false);
  }, []);

  const handleApiKeysChange = useCallback((newKeys) => {
    setApiKeys(newKeys);
  }, []);

  const handleEditorSettingsChange = useCallback((newSettings) => {
    setEditorSettings(newSettings);
  }, []);

  const handleProjectImport = useCallback((projectData) => {
    console.log('Project imported:', projectData);
  }, []);

  const handleTabClose = useCallback((tabId) => {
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

  const handleContentChange = useCallback((tabId, content) => {
    setOpenTabs(prev => prev.map(tab =>
      tab.id === tabId
        ? { ...tab, content, isModified: tab.content !== content }
        : tab
    ));
  }, []);

  const handleCodeSelect = useCallback((code, language) => {
    setSelectedCode({ code, language });
  }, []);

  const handleSelectedCodeClear = useCallback(() => {
    setSelectedCode(undefined);
  }, []);

  const mainContent = useMemo(() => (
    <Allotment vertical style={{ height: '100%' }}>
      <Allotment.Pane minSize={400}>
        <Allotment style={{ height: '100%' }}>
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
                <div className="w-80 flex flex-col animate-fade-in" 
                     style={{ 
                       background: 'var(--bg-sidebar)', 
                       borderRight: '1px solid var(--accent-border)' 
                     }}>
                  <div className="p-4" style={{ borderBottom: '1px solid var(--accent-border)' }}>
                    <h3 className="text-sm font-semibold tracking-wide" 
                        style={{ color: 'var(--text-primary)' }}>
                      🔍 Search
                    </h3>
                  </div>
                  <div className="p-4">
                    <div className="glass-panel p-4 rounded-lg text-center">
                      <div className="text-sm" style={{ color: 'var(--text-muted)' }}>
                        Advanced search functionality coming soon...
                      </div>
                      <div className="mt-2 text-xs" style={{ color: 'var(--accent-primary)' }}>
                        ✨ AI-powered search in development
                      </div>
                    </div>
                  </div>
                </div>
              )}
              {activeView === 'git' && (
                <div className="w-80 flex flex-col animate-fade-in" 
                     style={{ 
                       background: 'var(--bg-sidebar)', 
                       borderRight: '1px solid var(--accent-border)' 
                     }}>
                  <div className="p-4" style={{ borderBottom: '1px solid var(--accent-border)' }}>
                    <h3 className="text-sm font-semibold tracking-wide" 
                        style={{ color: 'var(--text-primary)' }}>
                      🌿 Source Control
                    </h3>
                  </div>
                  <div className="p-4">
                    <div className="glass-panel p-4 rounded-lg text-center">
                      <div className="text-sm" style={{ color: 'var(--text-muted)' }}>
                        Git integration with visual diff coming soon...
                      </div>
                      <div className="mt-2 text-xs" style={{ color: 'var(--accent-primary)' }}>
                        🚀 Smart commit suggestions powered by AI
                      </div>
                    </div>
                  </div>
                </div>
              )}
              {activeView === 'debug' && (
                <div className="w-80 flex flex-col animate-fade-in" 
                     style={{ 
                       background: 'var(--bg-sidebar)', 
                       borderRight: '1px solid var(--accent-border)' 
                     }}>
                  <div className="p-4" style={{ borderBottom: '1px solid var(--accent-border)' }}>
                    <h3 className="text-sm font-semibold tracking-wide" 
                        style={{ color: 'var(--text-primary)' }}>
                      🐛 Run and Debug
                    </h3>
                  </div>
                  <div className="p-4">
                    <div className="glass-panel p-4 rounded-lg text-center">
                      <div className="text-sm" style={{ color: 'var(--text-muted)' }}>
                        Advanced debugging with breakpoints coming soon...
                      </div>
                      <div className="mt-2 text-xs" style={{ color: 'var(--accent-primary)' }}>
                        ⚡ AI-assisted debugging in development
                      </div>
                    </div>
                  </div>
                </div>
              )}
              {activeView === 'extensions' && (
                <div className="w-80 flex flex-col animate-fade-in" 
                     style={{ 
                       background: 'var(--bg-sidebar)', 
                       borderRight: '1px solid var(--accent-border)' 
                     }}>
                  <div className="p-4" style={{ borderBottom: '1px solid var(--accent-border)' }}>
                    <h3 className="text-sm font-semibold tracking-wide" 
                        style={{ color: 'var(--text-primary)' }}>
                      🧩 Extensions
                    </h3>
                  </div>
                  <div className="p-4">
                    <div className="glass-panel p-4 rounded-lg text-center">
                      <div className="text-sm" style={{ color: 'var(--text-muted)' }}>
                        Curated extension marketplace coming soon...
                      </div>
                      <div className="mt-2 text-xs" style={{ color: 'var(--accent-primary)' }}>
                        🎨 AI-recommended extensions based on your workflow
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </Allotment.Pane>
          )}

          {/* Main Editor */}
          <Allotment.Pane minSize={300}>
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
        <Allotment.Pane preferredSize={120} minSize={80} maxSize={250}>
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
    activeView,
    handleFileSelect,
    handleTabChange,
    handleTabClose,
    handleContentChange,
    handleCodeSelect,
    handleSelectedCodeClear,
  ]);

  // Auto save state
  const [isAutoSaveEnabled, setIsAutoSaveEnabled] = useState(() =>
    getFromStorage('ide-auto-save', false)
  );

  // Auto save effect
  useEffect(() => {
    if (!isAutoSaveEnabled) return;

    const autoSaveInterval = setInterval(() => {
      const modifiedTabs = openTabs.filter(tab => tab.isModified);
      if (modifiedTabs.length > 0) {
        modifiedTabs.forEach(tab => {
          saveFileContent(tab.id, tab.content);
        });
        setOpenTabs(prev => prev.map(tab => ({ ...tab, isModified: false })));
        console.log(`Auto-saved ${modifiedTabs.length} files`);
      }
    }, 30000); // Auto save every 30 seconds

    return () => clearInterval(autoSaveInterval);
  }, [isAutoSaveEnabled, openTabs, saveFileContent]);

  // Save auto save setting
  useEffect(() => {
    setToStorage('ide-auto-save', isAutoSaveEnabled);
  }, [isAutoSaveEnabled]);

  // Menu bar handlers
  const handleNewFile = useCallback(() => {
    // Create a new untitled file
    const newFileId = `untitled-${Date.now()}`;
    const newTab = {
      id: newFileId,
      name: 'Untitled-1',
      path: 'Untitled-1',
      content: '',
      language: 'plaintext',
      isModified: false,
      isUntitled: true
    };

    setOpenTabs(prev => [...prev, newTab]);
    setActiveTabId(newFileId);
    setSelectedFileId(newFileId);

    toast({
      title: "New File Created",
      description: "A new untitled file has been created.",
    });
  }, [setSelectedFileId]);

  // Helper function to get language from file extension
  const getLanguageFromExtension = useCallback((filename) => {
    const extension = filename.split('.').pop()?.toLowerCase();
    const languageMap = {
      'js': 'javascript',
      'jsx': 'javascript',
      'ts': 'typescript',
      'tsx': 'typescript',
      'html': 'html',
      'css': 'css',
      'json': 'json',
      'md': 'markdown',
      'py': 'python',
      'java': 'java',
      'cpp': 'cpp',
      'c': 'c',
      'h': 'c',
      'xml': 'xml',
      'yml': 'yaml',
      'yaml': 'yaml'
    };
    return languageMap[extension] || 'plaintext';
  }, []);

  const handleOpenFile = useCallback(() => {
    // Create file input element
    const input = document.createElement('input');
    input.type = 'file';
    input.multiple = true;
    input.accept = '.txt,.js,.jsx,.ts,.tsx,.html,.css,.json,.md,.py,.java,.cpp,.c,.h,.xml,.yml,.yaml';

    input.onchange = (e) => {
      const files = Array.from(e.target.files);
      files.forEach(file => {
        const reader = new FileReader();
        reader.onload = (event) => {
          const content = event.target.result;
          const fileId = `local-${Date.now()}-${Math.random()}`;
          const language = getLanguageFromExtension(file.name);

          const newTab = {
            id: fileId,
            name: file.name,
            path: file.name,
            content: content,
            language: language,
            isModified: false,
            isLocal: true
          };

          setOpenTabs(prev => [...prev, newTab]);
          setActiveTabId(fileId);
          setSelectedFileId(fileId);

          toast({
            title: "File Opened",
            description: `${file.name} has been opened.`,
          });
        };
        reader.readAsText(file);
      });
    };

    input.click();
  }, [setSelectedFileId, getLanguageFromExtension, toast]);

  const handleOpenFolder = useCallback(() => {
    // Create directory input element
    const input = document.createElement('input');
    input.type = 'file';
    input.webkitdirectory = true;
    input.multiple = true;

    input.onchange = (e) => {
      const files = Array.from(e.target.files);
      toast({
        title: "Folder Opened",
        description: `Opening folder with ${files.length} files...`,
      });

      // Process folder files
      files.forEach(file => {
        if (file.size < 1024 * 1024) { // Only files under 1MB
          const reader = new FileReader();
          reader.onload = (event) => {
            const content = event.target.result;
            const fileId = `folder-${Date.now()}-${Math.random()}`;
            const language = getLanguageFromExtension(file.name);

            const newTab = {
              id: fileId,
              name: file.name,
              path: file.webkitRelativePath,
              content: content,
              language: language,
              isModified: false,
              isLocal: true
            };

            setOpenTabs(prev => [...prev, newTab]);
          };
          reader.readAsText(file);
        }
      });
    };

    input.click();
  }, [getLanguageFromExtension, toast]);

  const handleOpenWorkspace = useCallback(() => {
    // Open workspace file (.code-workspace)
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.code-workspace,.json';

    input.onchange = (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          try {
            const workspace = JSON.parse(event.target.result);
            toast({
              title: "Workspace Loaded",
              description: "Workspace configuration has been loaded.",
            });
            // Process workspace configuration
          } catch (error) {
            toast({
              title: "Error",
              description: "Invalid workspace file format.",
              variant: "destructive",
            });
          }
        };
        reader.readAsText(file);
      }
    };

    input.click();
  }, [toast]);

  const handleSaveFile = useCallback(() => {
    if (activeTabId) {
      const activeTab = openTabs.find(tab => tab.id === activeTabId);
      if (activeTab) {
        if (activeTab.isUntitled || activeTab.isLocal) {
          // Save as new file
          const blob = new Blob([activeTab.content], { type: 'text/plain' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = activeTab.name;
          a.click();
          URL.revokeObjectURL(url);
        } else {
          // Save existing file
          saveFileContent(activeTabId, activeTab.content);
        }

        setOpenTabs(prev => prev.map(tab =>
          tab.id === activeTabId ? { ...tab, isModified: false } : tab
        ));

        toast({
          title: "File Saved",
          description: `${activeTab.name} has been saved.`,
        });
      }
    }
  }, [activeTabId, openTabs, saveFileContent, toast]);

  const handleSaveAs = useCallback(() => {
    if (activeTabId) {
      const activeTab = openTabs.find(tab => tab.id === activeTabId);
      if (activeTab) {
        const blob = new Blob([activeTab.content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = activeTab.name;
        a.click();
        URL.revokeObjectURL(url);

        toast({
          title: "File Saved As",
          description: `${activeTab.name} has been saved as a download.`,
        });
      }
    }
  }, [activeTabId, openTabs, toast]);

  const handleSaveAll = useCallback(() => {
    const modifiedTabs = openTabs.filter(tab => tab.isModified);

    modifiedTabs.forEach(tab => {
      if (tab.isUntitled || tab.isLocal) {
        // Download each untitled/local file
        const blob = new Blob([tab.content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = tab.name;
        a.click();
        URL.revokeObjectURL(url);
      } else {
        // Save existing files
        saveFileContent(tab.id, tab.content);
      }
    });

    setOpenTabs(prev => prev.map(tab => ({ ...tab, isModified: false })));

    toast({
      title: "All Files Saved",
      description: `Successfully saved ${modifiedTabs.length} files.`,
    });
  }, [openTabs, saveFileContent, toast]);

  const handleAutoSave = useCallback(() => {
    setIsAutoSaveEnabled(prev => {
      const newValue = !prev;
      toast({
        title: `Auto Save ${newValue ? 'Enabled' : 'Disabled'}`,
        description: newValue
          ? "Files will be automatically saved every 30 seconds."
          : "Auto save has been turned off.",
      });
      return newValue;
    });
  }, [toast]);

  const handleCloseEditor = useCallback(() => {
    if (activeTabId) {
      const activeTab = openTabs.find(tab => tab.id === activeTabId);
      if (activeTab && activeTab.isModified) {
        const shouldSave = window.confirm(`Do you want to save the changes to ${activeTab.name}?`);
        if (shouldSave) {
          handleSaveFile();
        }
      }
      handleTabClose(activeTabId);
    }
  }, [activeTabId, openTabs, handleTabClose, handleSaveFile]);

  const handleCloseFolder = useCallback(() => {
    // Close all local/folder files
    const folderTabs = openTabs.filter(tab => tab.isLocal);
    const hasModified = folderTabs.some(tab => tab.isModified);

    if (hasModified) {
      const shouldSave = window.confirm('You have unsaved changes. Do you want to save them before closing?');
      if (shouldSave) {
        handleSaveAll();
      }
    }

    setOpenTabs(prev => prev.filter(tab => !tab.isLocal));

    // Reset active tab if it was a folder file
    const activeTab = openTabs.find(tab => tab.id === activeTabId);
    if (activeTab && activeTab.isLocal) {
      const remainingTabs = openTabs.filter(tab => !tab.isLocal);
      if (remainingTabs.length > 0) {
        setActiveTabId(remainingTabs[0].id);
        setSelectedFileId(remainingTabs[0].id);
      } else {
        setActiveTabId(null);
        setSelectedFileId(null);
      }
    }

    toast({
      title: "Folder Closed",
      description: "All folder files have been closed.",
    });
  }, [openTabs, activeTabId, handleSaveAll, setSelectedFileId, toast]);

  const handleRevertFile = useCallback(() => {
    if (activeTabId) {
      const activeTab = openTabs.find(tab => tab.id === activeTabId);
      if (activeTab && activeTab.isModified) {
        const shouldRevert = window.confirm(`Are you sure you want to revert ${activeTab.name}? All unsaved changes will be lost.`);
        if (shouldRevert) {
          if (activeTab.isUntitled || activeTab.isLocal) {
            // For untitled/local files, just clear content
            setOpenTabs(prev => prev.map(tab =>
              tab.id === activeTabId
                ? { ...tab, content: '', isModified: false }
                : tab
            ));
          } else {
            // Reload original content from server
            getFileContent(activeTabId).then(fileWithContent => {
              if (fileWithContent) {
                setOpenTabs(prev => prev.map(tab =>
                  tab.id === activeTabId
                    ? { ...tab, content: fileWithContent.content, isModified: false }
                    : tab
                ));
                toast({
                  title: "File Reverted",
                  description: `${activeTab.name} has been reverted to its last saved state.`,
                });
              }
            });
          }
        }
      }
    }
  }, [activeTabId, openTabs, getFileContent, toast]);

  const handleRunCode = useCallback(() => {
    if (activeTabId) {
      const activeTab = openTabs.find(tab => tab.id === activeTabId);
      if (activeTab) {
        console.log(`Running ${activeTab.name}...`);
        setIsTerminalOpen(true);

        // Simple code execution based on file type
        const extension = activeTab.name.split('.').pop()?.toLowerCase();
        let command = '';

        switch (extension) {
          case 'js':
            command = `node ${activeTab.name}`;
            break;
          case 'py':
            command = `python ${activeTab.name}`;
            break;
          case 'java':
            command = `javac ${activeTab.name} && java ${activeTab.name.replace('.java', '')}`;
            break;
          case 'cpp':
          case 'c':
            command = `gcc ${activeTab.name} -o output && ./output`;
            break;
          default:
            command = `echo "Running ${activeTab.name}..."`;
        }

        toast({
          title: "Running Code",
          description: `Executing ${activeTab.name}...`,
        });
      }
    }
  }, [activeTabId, openTabs, toast]);

  // Terminal management state
  const [terminals, setTerminals] = useState([{ id: 'main', name: 'Terminal 1', isActive: true }]);
  const [runningTasks, setRunningTasks] = useState([]);
  const [taskHistory, setTaskHistory] = useState([]);

  // Terminal handlers
  const handleNewTerminal = useCallback(() => {
    const newTerminalId = `terminal-${Date.now()}`;
    const newTerminal = {
      id: newTerminalId,
      name: `Terminal ${terminals.length + 1}`,
      isActive: false
    };
    
    setTerminals(prev => [...prev, newTerminal]);
    setIsTerminalOpen(true);
    
    toast({
      title: "New Terminal Created",
      description: `${newTerminal.name} has been created.`,
    });
  }, [terminals.length, toast]);

  const handleSplitTerminal = useCallback(() => {
    const splitTerminalId = `split-${Date.now()}`;
    const splitTerminal = {
      id: splitTerminalId,
      name: `Split Terminal ${terminals.length + 1}`,
      isActive: false,
      isSplit: true
    };
    
    setTerminals(prev => [...prev, splitTerminal]);
    setIsTerminalOpen(true);
    
    toast({
      title: "Terminal Split",
      description: "Terminal has been split into a new pane.",
    });
  }, [terminals.length, toast]);

  const handleKillTerminal = useCallback(() => {
    if (terminals.length > 1) {
      const activeTerminal = terminals.find(t => t.isActive) || terminals[0];
      setTerminals(prev => prev.filter(t => t.id !== activeTerminal.id));
      
      toast({
        title: "Terminal Closed",
        description: `${activeTerminal.name} has been terminated.`,
      });
    } else {
      toast({
        title: "Cannot Close Terminal",
        description: "At least one terminal must remain open.",
        variant: "destructive",
      });
    }
  }, [terminals, toast]);

  const handleRunTask = useCallback(() => {
    // Show task selection dialog
    const taskOptions = [
      'npm start',
      'npm run build',
      'npm test',
      'npm run dev',
      'yarn start',
      'yarn build',
      'python main.py',
      'node index.js',
      'Custom command...'
    ];
    
    const selectedTask = window.prompt(
      'Select a task to run:\n' + 
      taskOptions.map((task, i) => `${i + 1}. ${task}`).join('\n') + 
      '\n\nEnter task number or custom command:'
    );
    
    if (selectedTask) {
      const taskNumber = parseInt(selectedTask);
      const command = taskNumber && taskNumber <= taskOptions.length 
        ? taskOptions[taskNumber - 1] 
        : selectedTask;
      
      if (command !== 'Custom command...') {
        const taskId = `task-${Date.now()}`;
        const newTask = {
          id: taskId,
          command: command,
          status: 'running',
          startTime: new Date(),
        };
        
        setRunningTasks(prev => [...prev, newTask]);
        setTaskHistory(prev => [...prev, newTask]);
        setIsTerminalOpen(true);
        
        toast({
          title: "Task Started",
          description: `Running: ${command}`,
        });
        
        // Simulate task completion after 3 seconds
        setTimeout(() => {
          setRunningTasks(prev => prev.filter(t => t.id !== taskId));
          setTaskHistory(prev => prev.map(t => 
            t.id === taskId ? { ...t, status: 'completed', endTime: new Date() } : t
          ));
        }, 3000);
      }
    }
  }, [toast]);

  const handleRunBuildTask = useCallback(() => {
    const buildCommands = [
      'npm run build',
      'yarn build',
      'webpack --mode=production',
      'vite build',
      'tsc',
      'rollup -c'
    ];
    
    const selectedBuild = window.prompt(
      'Select build task:\n' + 
      buildCommands.map((cmd, i) => `${i + 1}. ${cmd}`).join('\n') + 
      '\n\nEnter number or custom build command:'
    );
    
    if (selectedBuild) {
      const buildNumber = parseInt(selectedBuild);
      const command = buildNumber && buildNumber <= buildCommands.length 
        ? buildCommands[buildNumber - 1] 
        : selectedBuild;
      
      const taskId = `build-${Date.now()}`;
      const buildTask = {
        id: taskId,
        command: command,
        status: 'running',
        type: 'build',
        startTime: new Date(),
      };
      
      setRunningTasks(prev => [...prev, buildTask]);
      setTaskHistory(prev => [...prev, buildTask]);
      setIsTerminalOpen(true);
      
      toast({
        title: "Build Task Started",
        description: `Building with: ${command}`,
      });
      
      // Simulate build completion
      setTimeout(() => {
        setRunningTasks(prev => prev.filter(t => t.id !== taskId));
        setTaskHistory(prev => prev.map(t => 
          t.id === taskId ? { ...t, status: 'completed', endTime: new Date() } : t
        ));
        
        toast({
          title: "Build Completed",
          description: "Build task finished successfully.",
        });
      }, 5000);
    }
  }, [toast]);

  const handleRunActiveFile = useCallback(() => {
    if (activeTabId) {
      const activeTab = openTabs.find(tab => tab.id === activeTabId);
      if (activeTab) {
        const extension = activeTab.name.split('.').pop()?.toLowerCase();
        let command = '';
        
        switch (extension) {
          case 'js':
            command = `node "${activeTab.name}"`;
            break;
          case 'py':
            command = `python "${activeTab.name}"`;
            break;
          case 'java':
            command = `javac "${activeTab.name}" && java "${activeTab.name.replace('.java', '')}"`;
            break;
          case 'cpp':
            command = `g++ "${activeTab.name}" -o output && ./output`;
            break;
          case 'c':
            command = `gcc "${activeTab.name}" -o output && ./output`;
            break;
          case 'ts':
            command = `ts-node "${activeTab.name}"`;
            break;
          case 'go':
            command = `go run "${activeTab.name}"`;
            break;
          case 'rs':
            command = `rustc "${activeTab.name}" && ./output`;
            break;
          default:
            command = `echo "No run configuration for .${extension} files"`;
        }
        
        const taskId = `run-file-${Date.now()}`;
        const runTask = {
          id: taskId,
          command: command,
          status: 'running',
          type: 'run-file',
          file: activeTab.name,
          startTime: new Date(),
        };
        
        setRunningTasks(prev => [...prev, runTask]);
        setTaskHistory(prev => [...prev, runTask]);
        setIsTerminalOpen(true);
        
        toast({
          title: "Running Active File",
          description: `Executing ${activeTab.name}...`,
        });
        
        // Simulate execution
        setTimeout(() => {
          setRunningTasks(prev => prev.filter(t => t.id !== taskId));
          setTaskHistory(prev => prev.map(t => 
            t.id === taskId ? { ...t, status: 'completed', endTime: new Date() } : t
          ));
        }, 2000);
      }
    } else {
      toast({
        title: "No Active File",
        description: "Please open a file to run it.",
        variant: "destructive",
      });
    }
  }, [activeTabId, openTabs, toast]);

  const handleRunSelectedText = useCallback(() => {
    // In a real implementation, this would get the selected text from the editor
    const selectedText = window.getSelection()?.toString() || '';
    
    if (selectedText.trim()) {
      const taskId = `run-selection-${Date.now()}`;
      const runTask = {
        id: taskId,
        command: selectedText.trim(),
        status: 'running',
        type: 'run-selection',
        startTime: new Date(),
      };
      
      setRunningTasks(prev => [...prev, runTask]);
      setTaskHistory(prev => [...prev, runTask]);
      setIsTerminalOpen(true);
      
      toast({
        title: "Running Selected Text",
        description: `Executing: ${selectedText.substring(0, 50)}${selectedText.length > 50 ? '...' : ''}`,
      });
      
      setTimeout(() => {
        setRunningTasks(prev => prev.filter(t => t.id !== taskId));
        setTaskHistory(prev => prev.map(t => 
          t.id === taskId ? { ...t, status: 'completed', endTime: new Date() } : t
        ));
      }, 1500);
    } else {
      toast({
        title: "No Text Selected",
        description: "Please select some text to run.",
        variant: "destructive",
      });
    }
  }, [toast]);

  const handleShowRunningTasks = useCallback(() => {
    if (runningTasks.length > 0) {
      const taskList = runningTasks.map(task => 
        `• ${task.command} (${task.status})`
      ).join('\n');
      
      window.alert(`Running Tasks:\n\n${taskList}`);
    } else {
      toast({
        title: "No Running Tasks",
        description: "There are currently no tasks running.",
      });
    }
  }, [runningTasks, toast]);

  const handleRestartRunningTask = useCallback(() => {
    if (runningTasks.length > 0) {
      const taskToRestart = runningTasks[0]; // Restart first running task
      
      // Remove old task
      setRunningTasks(prev => prev.filter(t => t.id !== taskToRestart.id));
      
      // Create new task with same command
      const newTaskId = `restart-${Date.now()}`;
      const restartedTask = {
        ...taskToRestart,
        id: newTaskId,
        startTime: new Date(),
        status: 'running'
      };
      
      setRunningTasks(prev => [...prev, restartedTask]);
      setTaskHistory(prev => [...prev, restartedTask]);
      
      toast({
        title: "Task Restarted",
        description: `Restarted: ${taskToRestart.command}`,
      });
      
      // Simulate completion
      setTimeout(() => {
        setRunningTasks(prev => prev.filter(t => t.id !== newTaskId));
        setTaskHistory(prev => prev.map(t => 
          t.id === newTaskId ? { ...t, status: 'completed', endTime: new Date() } : t
        ));
      }, 3000);
    } else {
      toast({
        title: "No Running Tasks",
        description: "There are no tasks to restart.",
        variant: "destructive",
      });
    }
  }, [runningTasks, toast]);

  const handleTerminateTask = useCallback(() => {
    if (runningTasks.length > 0) {
      const taskToTerminate = runningTasks[0];
      
      setRunningTasks(prev => prev.filter(t => t.id !== taskToTerminate.id));
      setTaskHistory(prev => prev.map(t => 
        t.id === taskToTerminate.id ? { ...t, status: 'terminated', endTime: new Date() } : t
      ));
      
      toast({
        title: "Task Terminated",
        description: `Terminated: ${taskToTerminate.command}`,
      });
    } else {
      toast({
        title: "No Running Tasks",
        description: "There are no tasks to terminate.",
        variant: "destructive",
      });
    }
  }, [runningTasks, toast]);

  const handleConfigureTasks = useCallback(() => {
    // In a real implementation, this would open a tasks.json configuration file
    const tasksConfig = {
      version: "2.0.0",
      tasks: [
        {
          label: "build",
          type: "shell",
          command: "npm run build",
          group: "build"
        },
        {
          label: "test",
          type: "shell",
          command: "npm test",
          group: "test"
        }
      ]
    };
    
    const configContent = JSON.stringify(tasksConfig, null, 2);
    
    // Create a new tab with tasks configuration
    const configTabId = `tasks-config-${Date.now()}`;
    const configTab = {
      id: configTabId,
      name: 'tasks.json',
      path: '.vscode/tasks.json',
      content: configContent,
      language: 'json',
      isModified: false,
      isConfig: true
    };
    
    setOpenTabs(prev => [...prev, configTab]);
    setActiveTabId(configTabId);
    setSelectedFileId(configTabId);
    
    toast({
      title: "Tasks Configuration",
      description: "Opened tasks.json for configuration.",
    });
  }, [setSelectedFileId, toast]);

  const handleConfigureDefaultBuildTask = useCallback(() => {
    const buildTasks = [
      'npm run build',
      'yarn build',
      'webpack',
      'vite build',
      'tsc',
      'make'
    ];
    
    const selectedBuild = window.prompt(
      'Select default build task:\n' + 
      buildTasks.map((task, i) => `${i + 1}. ${task}`).join('\n') + 
      '\n\nEnter number:'
    );
    
    if (selectedBuild) {
      const buildNumber = parseInt(selectedBuild);
      if (buildNumber && buildNumber <= buildTasks.length) {
        const defaultBuildTask = buildTasks[buildNumber - 1];
        
        // Store in localStorage for persistence
        localStorage.setItem('ide-default-build-task', defaultBuildTask);
        
        toast({
          title: "Default Build Task Set",
          description: `Default build task: ${defaultBuildTask}`,
        });
      }
    }
  }, [toast]);

  // Additional keyboard shortcuts for file and terminal operations
  useEffect(() => {
    const handleFileKeyDown = (e) => {
      // Ctrl+S - Save current file
      if (e.ctrlKey && !e.shiftKey && e.key === 's') {
        e.preventDefault();
        handleSaveFile();
      }

      // Ctrl+Shift+S - Save As
      if (e.ctrlKey && e.shiftKey && e.key === 'S') {
        e.preventDefault();
        handleSaveAs();
      }

      // Ctrl+N - New File
      if (e.ctrlKey && e.key === 'n') {
        e.preventDefault();
        handleNewFile();
      }

      // Ctrl+O - Open File
      if (e.ctrlKey && e.key === 'o') {
        e.preventDefault();
        handleOpenFile();
      }

      // Ctrl+Shift+N - New Window (simulate new file for now)
      if (e.ctrlKey && e.shiftKey && e.key === 'N') {
        e.preventDefault();
        handleNewFile();
      }

      // Ctrl+F4 - Close Editor
      if (e.ctrlKey && e.key === 'F4') {
        e.preventDefault();
        handleCloseEditor();
      }

      // Ctrl+Shift+` - New Terminal
      if (e.ctrlKey && e.shiftKey && e.key === '~') {
        e.preventDefault();
        handleNewTerminal();
      }

      // Ctrl+Shift+5 - Split Terminal
      if (e.ctrlKey && e.shiftKey && e.key === '%') {
        e.preventDefault();
        handleSplitTerminal();
      }

      // Ctrl+Shift+B - Run Build Task
      if (e.ctrlKey && e.shiftKey && e.key === 'B') {
        e.preventDefault();
        handleRunBuildTask();
      }

      // F5 - Run Active File
      if (e.key === 'F5' && !e.ctrlKey && !e.shiftKey) {
        e.preventDefault();
        handleRunActiveFile();
      }

      // Ctrl+K S - Save All (chord shortcut)
      if (e.ctrlKey && e.key === 'k') {
        e.preventDefault();
        // Wait for next key
        const handleSecondKey = (secondEvent) => {
          if (secondEvent.key === 's') {
            secondEvent.preventDefault();
            handleSaveAll();
          }
          document.removeEventListener('keydown', handleSecondKey);
        };
        document.addEventListener('keydown', handleSecondKey);
      }
    };

    document.addEventListener('keydown', handleFileKeyDown);
    return () => document.removeEventListener('keydown', handleFileKeyDown);
  }, [handleSaveFile, handleSaveAs, handleNewFile, handleOpenFile, handleCloseEditor, handleSaveAll, handleNewTerminal, handleSplitTerminal, handleRunBuildTask, handleRunActiveFile]);

  return (
    <div className="h-screen flex flex-col overflow-hidden" 
         style={{ 
           background: 'var(--bg-main)', 
           color: 'var(--text-primary)',
           fontFamily: 'var(--font-ui)'
         }}>
      {/* Menu Bar */}
      <MenuBar
        onNewFile={handleNewFile}
        onOpenFile={handleOpenFile}
        onOpenFolder={handleOpenFolder}
        onOpenWorkspace={handleOpenWorkspace}
        onSaveFile={handleSaveFile}
        onSaveAs={handleSaveAs}
        onSaveAll={handleSaveAll}
        onAutoSave={handleAutoSave}
        onCloseEditor={handleCloseEditor}
        onCloseFolder={handleCloseFolder}
        onRevertFile={handleRevertFile}
        onToggleTerminal={() => setIsTerminalOpen(prev => !prev)}
        onToggleSidebar={() => setIsLeftSidebarOpen(prev => !prev)}
        onCommandPalette={() => setIsCommandPaletteOpen(true)}
        onFileSearch={() => setIsFileSearchOpen(true)}
        onSettings={() => setIsSettingsOpen(true)}
        onRunCode={handleRunCode}
        onToggleTheme={toggleTheme}
        activeTab={openTabs.find(tab => tab.id === activeTabId)}
        onNewTerminal={handleNewTerminal}
        onSplitTerminal={handleSplitTerminal}
        onKillTerminal={handleKillTerminal}
        onRunTask={handleRunTask}
        onRunBuildTask={handleRunBuildTask}
        onRunActiveFile={handleRunActiveFile}
        onRunSelectedText={handleRunSelectedText}
        onShowRunningTasks={handleShowRunningTasks}
        onRestartRunningTask={handleRestartRunningTask}
        onTerminateTask={handleTerminateTask}
        onConfigureTasks={handleConfigureTasks}
        onConfigureDefaultBuildTask={handleConfigureDefaultBuildTask}
      />

      {/* AI Model Selection Bar */}
      <TopNav
        aiSettings={aiSettings}
        onSettingsChange={setAiSettings}
        onSettingsOpen={() => setIsSettingsOpen(true)}
        onUploadOpen={() => setIsFileUploadOpen(true)}
      />

      {/* Main Layout */}
      <div className="flex-1 flex overflow-hidden" style={{ minHeight: '500px' }}>
        {/* Activity Bar */}
        <ActivityBar
          activeView={activeView}
          onViewChange={setActiveView}
        />

        {/* Content Area */}
        <div className="flex-1 relative" style={{ minHeight: '500px' }}>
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
      <div className="h-full flex flex-col">
        <IDELayoutInner />
      </div>
    </ThemeProvider>
  );
}