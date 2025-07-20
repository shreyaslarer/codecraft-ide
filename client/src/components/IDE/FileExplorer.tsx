import { useState, useCallback } from 'react';
import { FileItem } from '@/types/ide';
import { useFiles } from '@/hooks/use-files';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from '@/components/ui/context-menu';

interface FileExplorerProps {
  projectId: number;
  onFileSelect: (file: FileItem) => void;
  selectedFileId: number | null;
  isOpen: boolean;
}

interface FileTreeItemProps {
  file: FileItem;
  level: number;
  onFileSelect: (file: FileItem) => void;
  selectedFileId: number | null;
  children: FileItem[];
  onCreateFile: (parentId: number | null, isDirectory: boolean) => void;
  onDeleteFile: (fileId: number) => void;
  getFileIcon: (file: FileItem) => string;
  getFileIconColor: (file: FileItem) => string;
}

function FileTreeItem({
  file,
  level,
  onFileSelect,
  selectedFileId,
  children,
  onCreateFile,
  onDeleteFile,
  getFileIcon,
  getFileIconColor,
}: FileTreeItemProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  const [creatingType, setCreatingType] = useState<'file' | 'folder'>('file');

  const handleToggleExpand = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (file.isDirectory) {
      setIsExpanded(!isExpanded);
    }
  };

  const handleFileClick = () => {
    if (!file.isDirectory) {
      onFileSelect(file);
    } else {
      setIsExpanded(!isExpanded);
    }
  };

  const handleCreateNew = (type: 'file' | 'folder') => {
    setCreatingType(type);
    setIsCreating(true);
    setNewFileName('');
  };

  const handleCreateSubmit = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && newFileName.trim()) {
      onCreateFile(file.isDirectory ? file.id : file.parentId, creatingType === 'folder');
      setIsCreating(false);
      setNewFileName('');
    } else if (e.key === 'Escape') {
      setIsCreating(false);
      setNewFileName('');
    }
  };

  return (
    <>
      <ContextMenu>
        <ContextMenuTrigger asChild>
          <div
            className={cn(
              'flex items-center py-1 px-2 cursor-pointer rounded text-sm',
              'hover:bg-[var(--vscode-hover)] transition-colors',
              selectedFileId === file.id && 'bg-[var(--vscode-active)]'
            )}
            style={{ paddingLeft: `${level * 1.5 + 0.5}rem` }}
            onClick={handleFileClick}
          >
            {file.isDirectory && (
              <button
                onClick={handleToggleExpand}
                className="mr-1 p-0.5 hover:bg-[var(--vscode-panel)] rounded"
              >
                <i
                  className={cn(
                    'fas text-xs text-[var(--vscode-muted)] transition-transform',
                    isExpanded ? 'fa-chevron-down' : 'fa-chevron-right'
                  )}
                ></i>
              </button>
            )}
            {!file.isDirectory && <div className="w-4 mr-1"></div>}
            <i className={cn(getFileIcon(file), getFileIconColor(file), 'mr-2')}></i>
            <span className="text-[var(--vscode-text)] truncate">{file.name}</span>
          </div>
        </ContextMenuTrigger>
        <ContextMenuContent className="bg-[var(--vscode-panel)] border-[var(--vscode-border)]">
          <ContextMenuItem 
            onClick={() => handleCreateNew('file')}
            className="text-[var(--vscode-text)] hover:bg-[var(--vscode-hover)]"
          >
            <i className="fas fa-file mr-2"></i>
            New File
          </ContextMenuItem>
          <ContextMenuItem 
            onClick={() => handleCreateNew('folder')}
            className="text-[var(--vscode-text)] hover:bg-[var(--vscode-hover)]"
          >
            <i className="fas fa-folder mr-2"></i>
            New Folder
          </ContextMenuItem>
          {!file.isDirectory && (
            <ContextMenuItem 
              onClick={() => onDeleteFile(file.id)}
              className="text-red-400 hover:bg-[var(--vscode-hover)]"
            >
              <i className="fas fa-trash mr-2"></i>
              Delete
            </ContextMenuItem>
          )}
        </ContextMenuContent>
      </ContextMenu>

      {isCreating && (
        <div
          className="flex items-center py-1 px-2"
          style={{ paddingLeft: `${(level + 1) * 1.5 + 0.5}rem` }}
        >
          <i className={cn(
            creatingType === 'folder' ? 'fas fa-folder' : 'fas fa-file',
            'mr-2 text-[var(--vscode-muted)]'
          )}></i>
          <Input
            value={newFileName}
            onChange={(e) => setNewFileName(e.target.value)}
            onKeyDown={handleCreateSubmit}
            placeholder={`New ${creatingType}...`}
            className="h-6 text-xs bg-[var(--vscode-bg)] border-[var(--vscode-border)] text-[var(--vscode-text)]"
            autoFocus
          />
        </div>
      )}

      {file.isDirectory && isExpanded && children.map((child) => (
        <FileTreeItem
          key={child.id}
          file={child}
          level={level + 1}
          onFileSelect={onFileSelect}
          selectedFileId={selectedFileId}
          children={children.filter(f => f.parentId === child.id)}
          onCreateFile={onCreateFile}
          onDeleteFile={onDeleteFile}
          getFileIcon={getFileIcon}
          getFileIconColor={getFileIconColor}
        />
      ))}
    </>
  );
}

export function FileExplorer({ projectId, onFileSelect, selectedFileId, isOpen }: FileExplorerProps) {
  const {
    files,
    getFilesByParent,
    getFileIcon,
    getFileIconColor,
    createFile,
    deleteFile,
  } = useFiles(projectId);

  const [isCreating, setIsCreating] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  const [creatingType, setCreatingType] = useState<'file' | 'folder'>('file');

  const rootFiles = getFilesByParent(null);

  const handleCreateFile = useCallback((parentId: number | null, isDirectory: boolean) => {
    const name = isDirectory ? 'New Folder' : 'New File.txt';
    const path = parentId ? 
      files.find(f => f.id === parentId)?.path + '/' + name : 
      name;

    createFile({
      name,
      path,
      content: '',
      isDirectory,
      parentId,
      language: isDirectory ? 'folder' : 'text',
    });
  }, [createFile, files]);

  const handleCreateNew = (type: 'file' | 'folder') => {
    setCreatingType(type);
    setIsCreating(true);
    setNewFileName('');
  };

  const handleCreateSubmit = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && newFileName.trim()) {
      const isDirectory = creatingType === 'folder';
      createFile({
        name: newFileName.trim(),
        path: newFileName.trim(),
        content: '',
        isDirectory,
        parentId: null,
        language: isDirectory ? 'folder' : 'text',
      });
      setIsCreating(false);
      setNewFileName('');
    } else if (e.key === 'Escape') {
      setIsCreating(false);
      setNewFileName('');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="w-80 bg-[var(--vscode-sidebar)] border-r border-[var(--vscode-border)] flex flex-col">
      <div className="p-3 border-b border-[var(--vscode-border)]">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-medium uppercase tracking-wider text-[var(--vscode-muted)]">
            Explorer
          </h3>
          <div className="flex space-x-1">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => handleCreateNew('file')}
              className="w-6 h-6 p-0 text-[var(--vscode-muted)] hover:text-[var(--vscode-text)] hover:bg-[var(--vscode-hover)]"
              title="New File"
            >
              <i className="fas fa-file text-xs"></i>
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => handleCreateNew('folder')}
              className="w-6 h-6 p-0 text-[var(--vscode-muted)] hover:text-[var(--vscode-text)] hover:bg-[var(--vscode-hover)]"
              title="New Folder"
            >
              <i className="fas fa-folder text-xs"></i>
            </Button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        <div className="mb-2">
          <div className="flex items-center py-1 px-2 hover:bg-[var(--vscode-hover)] rounded cursor-pointer">
            <i className="fas fa-chevron-down text-xs text-[var(--vscode-muted)] mr-2"></i>
            <i className="fas fa-folder text-[var(--vscode-blue)] mr-2"></i>
            <span className="text-sm font-medium text-[var(--vscode-text)]">my-ai-app</span>
          </div>
        </div>

        {isCreating && (
          <div className="flex items-center py-1 px-2 ml-4">
            <i className={cn(
              creatingType === 'folder' ? 'fas fa-folder' : 'fas fa-file',
              'mr-2 text-[var(--vscode-muted)]'
            )}></i>
            <Input
              value={newFileName}
              onChange={(e) => setNewFileName(e.target.value)}
              onKeyDown={handleCreateSubmit}
              placeholder={`New ${creatingType}...`}
              className="h-6 text-xs bg-[var(--vscode-bg)] border-[var(--vscode-border)] text-[var(--vscode-text)]"
              autoFocus
            />
          </div>
        )}

        <div className="ml-4 space-y-1">
          {rootFiles.map((file) => (
            <FileTreeItem
              key={file.id}
              file={file}
              level={0}
              onFileSelect={onFileSelect}
              selectedFileId={selectedFileId}
              children={getFilesByParent(file.id)}
              onCreateFile={handleCreateFile}
              onDeleteFile={deleteFile}
              getFileIcon={getFileIcon}
              getFileIconColor={getFileIconColor}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
