import { useRef, useState } from 'react';
import { Editor } from '@monaco-editor/react';
import { cn, getFileIcon, getFileIconColor, getFileLanguage } from '../../lib/utils';
import { Button } from '../ui/button';
import { File, FileCode, FileText, Image, Folder, X, MoreHorizontal, FolderOpen, Bot, Sparkles } from 'lucide-react';
import '../../styles/design-system.css';

// Icon mapping for file types
const iconComponents = {
    'folder': Folder,
    'file': File,
    'file-code': FileCode,
    'file-text': FileText,
    'image': Image,
};

export function CodeEditor({
    tabs,
    activeTabId, // This was already here, the issue was usage.
    onTabChange,
    onTabClose,
    onContentChange,
    onCodeSelect,
}) {
    const editorRef = useRef(null);
    const [selectedCode, setSelectedCode] = useState('');

    const activeTab = tabs.find(tab => tab.id === activeTabId);

    const handleEditorDidMount = (editor, monaco) => {
        editorRef.current = editor;

        // Configure Midnight Sandstone theme - EXACT color matching
        monaco.editor.defineTheme('midnight-sandstone', {
            base: 'vs-dark',
            inherit: true,
            rules: [
                { token: 'comment', foreground: '7C8590' },           // --text-comments
                { token: 'keyword', foreground: 'C792EA' },           // --text-keywords  
                { token: 'string', foreground: 'A3BE8C' },            // --text-strings
                { token: 'number', foreground: 'FFB454' },            // --accent-warning
                { token: 'type', foreground: '82AAFF' },              // --text-functions
                { token: 'function', foreground: '82AAFF' },          // --text-functions
                { token: 'variable', foreground: 'EAEAEA' },          // --text-primary
                { token: 'operator', foreground: 'EAEAEA' },          // --text-primary
                { token: 'punctuation', foreground: 'B8BCC8' },      // --text-secondary
                { token: 'error', foreground: 'FF6C6B' },            // --text-errors
            ],
            colors: {
                'editor.background': '#202124',                       // --bg-editor (EXACT)
                'editor.foreground': '#EAEAEA',                       // --text-primary (EXACT)
                'editor.lineHighlightBackground': '#25262E',          // --bg-sidebar
                'editor.selectionBackground': '#3E4452',              // --accent-selection (EXACT)
                'editor.inactiveSelectionBackground': '#3B3F4C',      // --accent-border
                'editorCursor.foreground': '#00C896',                    // --accent-primary (EXACT)
                'editorWhitespace.foreground': '#3B3F4C',             // --accent-border
                'editorIndentGuide.background': '#3B3F4C',            // --accent-border
                'editorLineNumber.foreground': '#7C8590',             // --text-comments
                'editorLineNumber.activeForeground': '#00C896',       // --accent-primary
                'editor.wordHighlightBackground': '#3E4452',          // --accent-selection
                'editor.findMatchBackground': '#00C896',              // --accent-primary
                'editor.findMatchHighlightBackground': '#3E4452',     // --accent-selection
            },
        });

        monaco.editor.setTheme('midnight-sandstone');

        // Handle selection changes
        editor.onDidChangeCursorSelection((e) => {
            const selection = editor.getModel()?.getValueInRange(e.selection);
            if (selection && selection.trim()) {
                setSelectedCode(selection);
            }
        });

        // Add keyboard shortcuts
        editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => {
            if (activeTab) {
                console.log('Saving file:', activeTab.name);
            }
        });
    };

    const handleTabClose = (e, tabId) => {
        e.stopPropagation();
        onTabClose(tabId);
    };

    return (
        <div className="flex flex-col h-full animate-fade-in" 
             style={{ 
               height: '100%', 
               minHeight: '600px',
               background: 'var(--bg-editor)',
               fontFamily: 'var(--font-ui)'
             }}>
            {/* Modern Tab Bar */}
            <div className="h-10 glass-panel flex items-center flex-shrink-0 transition-smooth"
                 style={{ 
                   background: 'var(--bg-sidebar)', 
                   borderBottom: '1px solid var(--accent-border)' 
                 }}>
                <div className="flex overflow-x-auto">
                    {tabs.map((tab) => (
                        <div
                            key={tab.id}
                            onClick={() => onTabChange(tab.id)}
                            className={cn(
                                'flex items-center px-4 py-2.5 text-sm cursor-pointer group min-w-max transition-smooth relative',
                                activeTabId === tab.id
                                    ? 'text-[var(--text-primary)] font-medium'
                                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                            )}
                            style={{
                                background: activeTabId === tab.id ? 'var(--bg-editor)' : 'transparent',
                                borderRight: '1px solid var(--accent-border)',
                                borderBottom: activeTabId === tab.id ? '2px solid var(--accent-primary)' : '2px solid transparent'
                            }}
                        >
                            {(() => {
                                const iconType = getFileIcon(tab.name, false);
                                const IconComponent = iconComponents[iconType] || File;
                                return (
                                    <IconComponent
                                        className={cn(
                                            getFileIconColor(tab.name, false),
                                            'mr-2 w-4 h-4'
                                        )}
                                    />
                                );
                            })()}
                            <span className={cn(tab.isModified && 'italic')}>
                                {tab.name}
                                {tab.isModified && '*'}
                            </span>
                            <button
                                onClick={(e) => handleTabClose(e, tab.id)}
                                className="ml-3 p-1 rounded opacity-0 group-hover:opacity-100 transition-all hover:bg-red-500 hover:text-white"
                                style={{ color: 'var(--text-muted)' }}
                            >
                                <X className="w-3 h-3" />
                            </button>
                        </div>
                    ))}
                </div>

                {tabs.length > 0 && (
                    <div className="flex-1 flex justify-end pr-2">
                        <Button
                            size="sm"
                            variant="ghost"
                            className="h-8 px-3 transition-smooth hover:bg-[var(--accent-selection)]"
                            style={{ color: 'var(--text-muted)' }}
                        >
                            <MoreHorizontal className="w-4 h-4" />
                        </Button>
                    </div>
                )}
            </div>

            {/* Modern Editor Area */}
            <div className="flex-1" style={{ height: 'calc(100% - 40px)', minHeight: '500px' }}>
                {activeTab ? (
                    <div style={{ height: '100%', width: '100%' }}>
                        <Editor
                            height="100%"
                            width="100%"
                            language={getFileLanguage(activeTab.name)}
                            value={activeTab.content || ''}
                            onChange={(value) => {
                                if (value !== undefined) {
                                    onContentChange(activeTab.id, value);
                                }
                            }}
                            onMount={handleEditorDidMount}
                            theme="vs-dark"
                            loading={
                                <div className="flex items-center justify-center h-full" 
                                     style={{ color: 'var(--text-muted)' }}>
                                    <div className="text-center">
                                        <div className="loading-spinner mx-auto mb-3"></div>
                                        <div className="text-sm">Loading editor...</div>
                                        <div className="text-xs mt-1" style={{ color: 'var(--accent-primary)' }}>
                                            ✨ Preparing AI-enhanced coding experience
                                        </div>
                                    </div>
                                </div>
                            }
                            options={{
                                fontFamily: 'var(--font-code)',
                                fontSize: 14,
                                lineHeight: 1.6,
                                minimap: { enabled: false },
                                scrollBeyondLastLine: false,
                                renderWhitespace: 'selection',
                                wordWrap: 'on',
                                folding: true,
                                lineNumbers: 'on',
                                glyphMargin: true,
                                automaticLayout: true,
                                tabSize: 2,
                                insertSpaces: true,
                                detectIndentation: true,
                                roundedSelection: true,
                                cursorBlinking: 'smooth',
                                cursorSmoothCaretAnimation: true,
                                smoothScrolling: true,
                                scrollbar: {
                                    verticalScrollbarSize: 8,
                                    horizontalScrollbarSize: 8,
                                    useShadows: false,
                                },
                            }}
                        />

                        {/* AI Quick Actions - Glass Panel */}
                        {selectedCode && (
                            <div className="absolute top-4 right-4 glass-panel rounded-lg p-3 flex gap-2 z-10 animate-fade-in ai-glow"
                                 style={{ 
                                   background: 'var(--ai-panel)', 
                                   border: '1px solid var(--accent-border)' 
                                 }}>
                                <Button
                                    size="sm"
                                    onClick={() => onCodeSelect(selectedCode, getFileLanguage(activeTab.name))}
                                    className="btn-primary text-xs px-3 py-1.5 h-auto flex items-center gap-2"
                                >
                                    <Sparkles className="w-3 h-3" />
                                    Ask AI
                                </Button>
                                <div className="api-badge gpt-4 text-xs">
                                    GPT-4
                                </div>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="flex items-center justify-center h-full">
                        <div className="text-center glass-panel p-8 rounded-xl max-w-md">
                            <div className="mb-6">
                                <FolderOpen className="w-20 h-20 mx-auto mb-4" 
                                           style={{ color: 'var(--accent-primary)' }} />
                                <h3 className="text-lg font-semibold mb-2" 
                                    style={{ color: 'var(--text-primary)' }}>
                                    Welcome to CodeCraft
                                </h3>
                                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                                    Open a file from the explorer to start your AI-enhanced coding journey
                                </p>
                            </div>
                            <div className="flex justify-center gap-2">
                                <div className="api-badge gpt-4">GPT-4</div>
                                <div className="api-badge gemini">Gemini</div>
                                <div className="api-badge claude">Claude</div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

 // Update the editor theme definition
 const vscodeDarkTheme = {
   base: 'vs-dark',
   inherit: true,
   rules: [
     { token: 'comment', foreground: '6A9955' },
     { token: 'keyword', foreground: '569CD6' },
     { token: 'string', foreground: 'CE9178' },
     { token: 'number', foreground: 'B5CEA8' },
     { token: 'type', foreground: '4EC9B0' },
     { token: 'function', foreground: 'DCDCAA' },
     { token: 'variable', foreground: '9CDCFE' }
   ],
   colors: {
     'editor.background': '#1E1E1E',
     'editor.foreground': '#D4D4D4',
     'editor.lineHighlightBackground': '#2A2A2A',
     'editor.selectionBackground': '#264F78',
     'editor.inactiveSelectionBackground': '#3A3D41',
     'editorLineNumber.foreground': '#858585',
     'editorLineNumber.activeForeground': '#C6C6C6',
     'editorIndentGuide.background': '#404040',
     'editorIndentGuide.activeBackground': '#707070',
     'editor.findMatchBackground': '#515C6A',
     'editor.findMatchHighlightBackground': '#EA5C0055'
   }
 };

 // THIS ENTIRE BLOCK WILL BE REMOVED
 /*
 // Update the tab styles
 <div
   className={cn(
     'flex items-center px-4 py-2 text-sm cursor-pointer group transition-colors',
     activeTabId === tab.id
       ? 'bg-[var(--bg-editor)] text-[var(--text-primary)] border-t border-[var(--accent-border)]'
       : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
   )}
 >
   
 </div>
*/