import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  ChevronLeft,
  ChevronRight,
  Minimize2,
  Square,
  X,
  Search,
  Settings,
  User,
  ChevronRight as ArrowRight,
  Sparkles,
  Code2,
  Terminal as TerminalIcon,
  FileText,
  Edit3,
  Eye,
  Play,
  HelpCircle
} from 'lucide-react';
import { Button } from '../ui/button';
import '../../styles/design-system.css';

// Modern glass dropdown menu component
function ModernDropdown({ trigger, children, isOpen, onOpenChange }) {
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        onOpenChange(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onOpenChange]);

  return (
    <div className="relative" ref={dropdownRef}>
      {trigger}
      {isOpen && createPortal(
        <div className="fixed left-0 top-12 min-w-[220px] glass-panel rounded-lg shadow-lg py-2 animate-fade-in" style={{ zIndex: 9999, background: 'var(--bg-sidebar)', border: '1px solid var(--accent-border)', boxShadow: '0 10px 25px rgba(0,0,0,0.3)' }}>
          {children}
        </div>,
        document.body
      )}
    </div>
  );
}

function ModernMenuItem({ onClick, children, shortcut, disabled = false, hasSubmenu = false, icon }) {
  return (
    <div
      onClick={disabled ? undefined : onClick}
      className={`px-4 py-2.5 text-sm cursor-pointer transition-smooth flex items-center justify-between group ${disabled
        ? 'opacity-50 cursor-not-allowed'
        : 'hover:bg-[var(--accent-selection)] hover:text-[var(--accent-primary)]'
        }`}
      style={{ color: 'var(--text-primary)' }}
    >
      <div className="flex items-center gap-3">
        {icon && <span className="text-[var(--text-muted)] group-hover:text-[var(--accent-primary)] transition-smooth">{icon}</span>}
        <span className="font-medium">{children}</span>
      </div>
      <div className="flex items-center gap-2">
        {shortcut && (
          <span className="text-xs px-2 py-1 rounded bg-[var(--accent-border)] text-[var(--text-muted)] font-mono">
            {shortcut}
          </span>
        )}
        {hasSubmenu && <ArrowRight className="h-3 w-3 text-[var(--text-muted)] group-hover:text-[var(--accent-primary)] transition-smooth" />}
      </div>
    </div>
  );
}

function ModernMenuSeparator() {
  return <div className="h-px bg-[var(--accent-border)] my-2 mx-3" style={{ background: 'var(--accent-border)' }} />;
}

export function MenuBar({
  onNewFile,
  onOpenFile,
  onSaveFile,
  onSaveAs,
  onToggleTerminal,
  onToggleSidebar,
  onCommandPalette,
  onFileSearch,
  onSettings,
  onRunCode,
  onToggleTheme,
  activeTab,
  onOpenFolder,
  onOpenWorkspace,
  onSaveAll,
  onAutoSave,
  onCloseEditor,
  onCloseFolder,
  onRevertFile,
  onNewTerminal,
  onSplitTerminal,
  onKillTerminal,
  onRunTask,
  onRunBuildTask,
  onRunActiveFile,
  onRunSelectedText,
  onShowRunningTasks,
  onRestartRunningTask,
  onTerminateTask,
  onConfigureTasks,
  onConfigureDefaultBuildTask
}) {
  const [isMenuOpen, setIsMenuOpen] = useState(null);

  const handleMenuClick = (menu) => {
    setIsMenuOpen(isMenuOpen === menu ? null : menu);
  };

  const closeMenu = () => {
    setIsMenuOpen(null);
  };

  return (
    <div className="h-10 glass-panel border-b transition-smooth flex items-center justify-between px-3 text-sm relative z-60"
      style={{
        background: 'var(--bg-sidebar)',
        borderBottom: '1px solid var(--accent-border)',
        boxShadow: '0 1px 0 var(--accent-border)',
        backdropFilter: 'var(--glass-blur)'
      }}>
      {/* Left side - Logo and Menu items */}
      <div className="flex items-center gap-1">
        {/* Logo */}
        <div className="flex items-center gap-2 mr-6">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[var(--accent-primary)] to-[var(--text-keywords)] flex items-center justify-center">
            <Code2 className="h-4 w-4 text-white" />
          </div>
          <span className="font-bold text-gradient text-lg">CodeCraft</span>
        </div>
        {/* File Menu */}
        <ModernDropdown
          isOpen={isMenuOpen === 'file'}
          onOpenChange={(open) => setIsMenuOpen(open ? 'file' : null)}
          trigger={
            <Button
              variant="ghost"
              size="sm"
              className="h-9 px-3 text-sm font-medium transition-smooth hover:bg-[var(--accent-selection)] hover:text-[var(--accent-primary)]"
              style={{ color: 'var(--text-primary)' }}
              onClick={() => handleMenuClick('file')}
            >
              <FileText className="h-4 w-4 mr-2" />
              File
            </Button>
          }
        >
          <ModernMenuItem onClick={() => { onNewFile(); closeMenu(); }} shortcut="Ctrl+N" icon={<Sparkles className="h-4 w-4" />}>
            New Text File
          </ModernMenuItem>
          <ModernMenuItem onClick={() => { onNewFile(); closeMenu(); }} shortcut="Ctrl+Alt+Windows+N">
            New File...
          </ModernMenuItem>
          <ModernMenuItem onClick={() => { onNewFile(); closeMenu(); }} shortcut="Ctrl+Shift+N">
            New Window
          </ModernMenuItem>
          <ModernMenuItem onClick={() => { onNewFile(); closeMenu(); }} hasSubmenu>
            New Window with Profile
          </ModernMenuItem>
          <ModernMenuSeparator />
          <ModernMenuItem onClick={() => { onOpenFile(); closeMenu(); }} shortcut="Ctrl+O">
            Open File...
          </ModernMenuItem>
          <ModernMenuItem onClick={() => { onOpenFolder?.(); closeMenu(); }} shortcut="Ctrl+K Ctrl+O">
            Open Folder...
          </ModernMenuItem>
          <ModernMenuItem onClick={() => { onOpenWorkspace?.(); closeMenu(); }}>
            Open Workspace from File...
          </ModernMenuItem>
          <ModernMenuItem onClick={closeMenu} hasSubmenu>
            Open Recent
          </ModernMenuItem>
          <ModernMenuSeparator />
          <ModernMenuItem onClick={closeMenu}>
            Add Folder to Workspace...
          </ModernMenuItem>
          <ModernMenuItem onClick={closeMenu}>
            Save Workspace As...
          </ModernMenuItem>
          <ModernMenuItem onClick={closeMenu}>
            Duplicate Workspace
          </ModernMenuItem>
          <ModernMenuSeparator />
          <ModernMenuItem onClick={() => { onSaveFile(); closeMenu(); }} shortcut="Ctrl+S" disabled={!activeTab}>
            Save
          </ModernMenuItem>
          <ModernMenuItem onClick={() => { onSaveAs?.(); closeMenu(); }} shortcut="Ctrl+Shift+S" disabled={!activeTab}>
            Save As...
          </ModernMenuItem>
          <ModernMenuItem onClick={() => { onSaveAll?.(); closeMenu(); }} shortcut="Ctrl+K S">
            Save All
          </ModernMenuItem>
          <ModernMenuSeparator />
          <ModernMenuItem onClick={closeMenu} hasSubmenu>
            Share
          </ModernMenuItem>
          <ModernMenuSeparator />
          <ModernMenuItem onClick={() => { onAutoSave?.(); closeMenu(); }}>
            Auto Save
          </ModernMenuItem>
          <ModernMenuItem onClick={() => { onSettings(); closeMenu(); }} hasSubmenu>
            Preferences
          </ModernMenuItem>
          <ModernMenuSeparator />
          <ModernMenuItem onClick={() => { onRevertFile?.(); closeMenu(); }}>
            Revert File
          </ModernMenuItem>
          <ModernMenuItem onClick={() => { onCloseEditor?.(); closeMenu(); }} shortcut="Ctrl+F4">
            Close Editor
          </ModernMenuItem>
          <ModernMenuItem onClick={() => { onCloseFolder?.(); closeMenu(); }} shortcut="Ctrl+K F">
            Close Folder
          </ModernMenuItem>
          <ModernMenuItem onClick={() => { window.close(); closeMenu(); }} shortcut="Alt+F4">
            Close Window
          </ModernMenuItem>
          <ModernMenuSeparator />
          <ModernMenuItem onClick={() => { window.close(); closeMenu(); }}>
            Exit
          </ModernMenuItem>
        </ModernDropdown>

        {/* Edit Menu */}
        <ModernDropdown
          isOpen={isMenuOpen === 'edit'}
          onOpenChange={(open) => setIsMenuOpen(open ? 'edit' : null)}
          trigger={
            <Button
              variant="ghost"
              size="sm"
              className="h-9 px-3 text-sm font-medium transition-smooth hover:bg-[var(--accent-selection)] hover:text-[var(--accent-primary)]"
              style={{ color: 'var(--text-primary)' }}
              onClick={() => handleMenuClick('edit')}
            >
              <Edit3 className="h-4 w-4 mr-2" />
              Edit
            </Button>
          }
        >
          <ModernMenuItem onClick={closeMenu} shortcut="Ctrl+Z">
            Undo
          </ModernMenuItem>
          <ModernMenuItem onClick={closeMenu} shortcut="Ctrl+Y">
            Redo
          </ModernMenuItem>
          <ModernMenuSeparator />
          <ModernMenuItem onClick={closeMenu} shortcut="Ctrl+X">
            Cut
          </ModernMenuItem>
          <ModernMenuItem onClick={closeMenu} shortcut="Ctrl+C">
            Copy
          </ModernMenuItem>
          <ModernMenuItem onClick={closeMenu} shortcut="Ctrl+V">
            Paste
          </ModernMenuItem>
          <ModernMenuSeparator />
          <ModernMenuItem onClick={() => { onFileSearch(); closeMenu(); }} shortcut="Ctrl+F">
            Find
          </ModernMenuItem>
          <ModernMenuItem onClick={() => { onFileSearch(); closeMenu(); }} shortcut="Ctrl+H">
            Replace
          </ModernMenuItem>
        </ModernDropdown>

        {/* Selection Menu */}
        <ModernDropdown
          isOpen={isMenuOpen === 'selection'}
          onOpenChange={(open) => setIsMenuOpen(open ? 'selection' : null)}
          trigger={
            <Button
              variant="ghost"
              size="sm"
              className="h-9 px-3 text-sm font-medium transition-smooth hover:bg-[var(--accent-selection)] hover:text-[var(--accent-primary)]"
              style={{ color: 'var(--text-primary)' }}
              onClick={() => handleMenuClick('selection')}
            >
              Selection
            </Button>
          }
        >
          <ModernMenuItem onClick={closeMenu} shortcut="Ctrl+A">
            Select All
          </ModernMenuItem>
          <ModernMenuItem onClick={closeMenu} shortcut="Shift+Alt+→">
            Expand Selection
          </ModernMenuItem>
          <ModernMenuItem onClick={closeMenu} shortcut="Shift+Alt+←">
            Shrink Selection
          </ModernMenuItem>
          <ModernMenuSeparator />
          <ModernMenuItem onClick={closeMenu} shortcut="Shift+Alt+↑">
            Copy Line Up
          </ModernMenuItem>
          <ModernMenuItem onClick={closeMenu} shortcut="Shift+Alt+↓">
            Copy Line Down
          </ModernMenuItem>
        </ModernDropdown>

        {/* View Menu */}
        <ModernDropdown
          isOpen={isMenuOpen === 'view'}
          onOpenChange={(open) => setIsMenuOpen(open ? 'view' : null)}
          trigger={
            <Button
              variant="ghost"
              size="sm"
              className="h-9 px-3 text-sm font-medium transition-smooth hover:bg-[var(--accent-selection)] hover:text-[var(--accent-primary)]"
              style={{ color: 'var(--text-primary)' }}
              onClick={() => handleMenuClick('view')}
            >
              <Eye className="h-4 w-4 mr-2" />
              View
            </Button>
          }
        >
          <ModernMenuItem onClick={() => { onCommandPalette(); closeMenu(); }} shortcut="Ctrl+Shift+P">
            Command Palette...
          </ModernMenuItem>
          <ModernMenuItem onClick={() => { onFileSearch(); closeMenu(); }} shortcut="Ctrl+P">
            Open File...
          </ModernMenuItem>
          <ModernMenuSeparator />
          <ModernMenuItem onClick={() => { onToggleSidebar(); closeMenu(); }} shortcut="Ctrl+B">
            Toggle Sidebar
          </ModernMenuItem>
          <ModernMenuItem onClick={() => { onToggleTerminal(); closeMenu(); }} shortcut="Ctrl+`">
            Toggle Terminal
          </ModernMenuItem>
          <ModernMenuSeparator />
          <ModernMenuItem onClick={() => { onToggleTheme(); closeMenu(); }}>
            Toggle Theme
          </ModernMenuItem>
        </ModernDropdown>

        {/* Go Menu */}
        <ModernDropdown
          isOpen={isMenuOpen === 'go'}
          onOpenChange={(open) => setIsMenuOpen(open ? 'go' : null)}
          trigger={
            <Button
              variant="ghost"
              size="sm"
              className="h-9 px-3 text-sm font-medium transition-smooth hover:bg-[var(--accent-selection)] hover:text-[var(--accent-primary)]"
              style={{ color: 'var(--text-primary)' }}
              onClick={() => handleMenuClick('go')}
            >
              Go
            </Button>
          }
        >
          <ModernMenuItem onClick={() => { onFileSearch(); closeMenu(); }} shortcut="Ctrl+P">
            Go to File...
          </ModernMenuItem>
          <ModernMenuItem onClick={closeMenu} shortcut="Ctrl+G">
            Go to Line...
          </ModernMenuItem>
          <ModernMenuItem onClick={closeMenu} shortcut="Ctrl+Shift+O">
            Go to Symbol...
          </ModernMenuItem>
          <ModernMenuSeparator />
          <ModernMenuItem onClick={closeMenu} shortcut="Alt+←">
            Go Back
          </ModernMenuItem>
          <ModernMenuItem onClick={closeMenu} shortcut="Alt+→">
            Go Forward
          </ModernMenuItem>
        </ModernDropdown>

        {/* Run Menu */}
        <ModernDropdown
          isOpen={isMenuOpen === 'run'}
          onOpenChange={(open) => setIsMenuOpen(open ? 'run' : null)}
          trigger={
            <Button
              variant="ghost"
              size="sm"
              className="h-9 px-3 text-sm font-medium transition-smooth hover:bg-[var(--accent-selection)] hover:text-[var(--accent-primary)]"
              style={{ color: 'var(--text-primary)' }}
              onClick={() => handleMenuClick('run')}
            >
              <Play className="h-4 w-4 mr-2" />
              Run
            </Button>
          }
        >
          <ModernMenuItem onClick={() => { onRunCode(); closeMenu(); }} shortcut="F5">
            Start Debugging
          </ModernMenuItem>
          <ModernMenuItem onClick={() => { onRunCode(); closeMenu(); }} shortcut="Ctrl+F5">
            Run Without Debugging
          </ModernMenuItem>
          <ModernMenuSeparator />
          <ModernMenuItem onClick={closeMenu} shortcut="Shift+F5">
            Stop Debugging
          </ModernMenuItem>
          <ModernMenuItem onClick={closeMenu} shortcut="Ctrl+Shift+F5">
            Restart Debugging
          </ModernMenuItem>
        </ModernDropdown>

        {/* Terminal Menu */}
        <ModernDropdown
          isOpen={isMenuOpen === 'terminal'}
          onOpenChange={(open) => setIsMenuOpen(open ? 'terminal' : null)}
          trigger={
            <Button
              variant="ghost"
              size="sm"
              className="h-9 px-3 text-sm font-medium transition-smooth hover:bg-[var(--accent-selection)] hover:text-[var(--accent-primary)]"
              style={{ color: 'var(--text-primary)' }}
              onClick={() => handleMenuClick('terminal')}
            >
              <TerminalIcon className="h-4 w-4 mr-2" />
              Terminal
            </Button>
          }
        >
          <ModernMenuItem onClick={() => { onNewTerminal?.(); closeMenu(); }} shortcut="Ctrl+Shift+`">
            New Terminal
          </ModernMenuItem>
          <ModernMenuItem onClick={() => { onSplitTerminal?.(); closeMenu(); }} shortcut="Ctrl+Shift+5">
            Split Terminal
          </ModernMenuItem>
          <ModernMenuSeparator />
          <ModernMenuItem onClick={() => { onToggleTerminal(); closeMenu(); }} shortcut="Ctrl+`">
            Toggle Terminal
          </ModernMenuItem>
          <ModernMenuSeparator />
          <ModernMenuItem onClick={() => { onRunTask?.(); closeMenu(); }}>
            Run Task...
          </ModernMenuItem>
          <ModernMenuItem onClick={() => { onRunBuildTask?.(); closeMenu(); }} shortcut="Ctrl+Shift+B">
            Run Build Task...
          </ModernMenuItem>
          <ModernMenuItem onClick={() => { onRunActiveFile?.(); closeMenu(); }}>
            Run Active File
          </ModernMenuItem>
          <ModernMenuItem onClick={() => { onRunSelectedText?.(); closeMenu(); }}>
            Run Selected Text
          </ModernMenuItem>
          <ModernMenuSeparator />
          <ModernMenuItem onClick={() => { onShowRunningTasks?.(); closeMenu(); }}>
            Show Running Tasks...
          </ModernMenuItem>
          <ModernMenuItem onClick={() => { onRestartRunningTask?.(); closeMenu(); }}>
            Restart Running Task...
          </ModernMenuItem>
          <ModernMenuItem onClick={() => { onTerminateTask?.(); closeMenu(); }}>
            Terminate Task...
          </ModernMenuItem>
          <ModernMenuSeparator />
          <ModernMenuItem onClick={() => { onConfigureTasks?.(); closeMenu(); }}>
            Configure Tasks...
          </ModernMenuItem>
          <ModernMenuItem onClick={() => { onConfigureDefaultBuildTask?.(); closeMenu(); }}>
            Configure Default Build Task...
          </ModernMenuItem>
        </ModernDropdown>

        {/* Help Menu */}
        <ModernDropdown
          isOpen={isMenuOpen === 'help'}
          onOpenChange={(open) => setIsMenuOpen(open ? 'help' : null)}
          trigger={
            <Button
              variant="ghost"
              size="sm"
              className="h-9 px-3 text-sm font-medium transition-smooth hover:bg-[var(--accent-selection)] hover:text-[var(--accent-primary)]"
              style={{ color: 'var(--text-primary)' }}
              onClick={() => handleMenuClick('help')}
            >
              <HelpCircle className="h-4 w-4 mr-2" />
              Help
            </Button>
          }
        >
          <ModernMenuItem onClick={closeMenu}>
            Welcome
          </ModernMenuItem>
          <ModernMenuItem onClick={closeMenu} shortcut="Ctrl+Shift+P">
            Show All Commands
          </ModernMenuItem>
          <ModernMenuSeparator />
          <ModernMenuItem onClick={closeMenu}>
            Documentation
          </ModernMenuItem>
          <ModernMenuItem onClick={closeMenu} shortcut="Ctrl+K Ctrl+S">
            Keyboard Shortcuts
          </ModernMenuItem>
          <ModernMenuSeparator />
          <ModernMenuItem onClick={closeMenu}>
            About CodeCraft
          </ModernMenuItem>
        </ModernDropdown>
      </div>

      {/* Center - AI Status & Navigation */}
      <div className="flex items-center gap-4">
        {/* AI Status Badge */}
        <div className="api-badge gpt-4 animate-glow">
          <Sparkles className="h-3 w-3" />
          GPT-4
        </div>

        {/* Navigation */}
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0 transition-smooth hover:bg-[var(--accent-selection)]" style={{ color: 'var(--text-muted)' }}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0 transition-smooth hover:bg-[var(--accent-selection)]" style={{ color: 'var(--text-muted)' }}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Right side - Modern Window controls */}
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" className="h-8 w-8 p-0 transition-smooth hover:bg-[var(--accent-selection)]" style={{ color: 'var(--text-muted)' }}>
          <Search className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="sm" className="h-8 w-8 p-0 transition-smooth hover:bg-[var(--accent-selection)]" style={{ color: 'var(--text-muted)' }} onClick={onSettings}>
          <Settings className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="sm" className="h-8 w-8 p-0 transition-smooth hover:bg-[var(--accent-selection)]" style={{ color: 'var(--text-muted)' }}>
          <User className="h-4 w-4" />
        </Button>

        <div className="w-px h-6 mx-2" style={{ background: 'var(--accent-border)' }}></div>

        <Button variant="ghost" size="sm" className="h-8 w-8 p-0 transition-smooth hover:bg-[var(--accent-selection)]" style={{ color: 'var(--text-muted)' }}>
          <Minimize2 className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="sm" className="h-8 w-8 p-0 transition-smooth hover:bg-[var(--accent-selection)]" style={{ color: 'var(--text-muted)' }}>
          <Square className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="sm" className="h-8 w-8 p-0 transition-smooth hover:bg-red-500 hover:text-white">
          <X className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}