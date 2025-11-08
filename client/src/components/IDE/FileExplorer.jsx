import { useState, useCallback } from 'react';
import { ChevronDown, ChevronRight, File, Folder, Plus, MoreHorizontal, FileCode, FileText, Image } from 'lucide-react';
import { Button } from '../ui/button';
import { ScrollArea } from '../ui/scroll-area';
import { cn, getFileIcon, getFileIconColor } from '../../lib/utils';
import { useFiles } from '../../hooks/use-files';

// Icon mapping for file types
const iconComponents = {
  'folder': Folder,
  'file': File,
  'file-code': FileCode,
  'file-text': FileText,
  'image': Image,
};

function FileTreeItem({ file, level = 0, onFileSelect, selectedFileId, children }) {
  const [isExpanded, setIsExpanded] = useState(true);
  const isSelected = selectedFileId === file.id;
  const hasChildren = children && children.length > 0;

  const handleClick = () => {
    if (file.isDirectory) {
      setIsExpanded(!isExpanded);
    } else {
      onFileSelect(file);
    }
  };

  return (
    <div>
      <div
        className={cn(
          'flex items-center py-1 px-2 cursor-pointer hover:bg-[var(--accent-selection)] text-sm',
          isSelected && 'bg-[var(--vscode-active)] text-[var(--text-primary)]',
          !isSelected && 'text-[var(--text-primary)]'
        )}
        style={{ paddingLeft: `${level * 12 + 8}px` }}
        onClick={handleClick}
      >
        {file.isDirectory && (
          <div className="w-4 h-4 flex items-center justify-center mr-1">
            {hasChildren ? (
              isExpanded ? (
                <ChevronDown className="w-3 h-3" />
              ) : (
                <ChevronRight className="w-3 h-3" />
              )
            ) : null}
          </div>
        )}
        
        {(() => {
          const iconType = getFileIcon(file.name, file.isDirectory);
          const IconComponent = iconComponents[iconType] || File;
          return (
            <IconComponent 
              className={cn(
                getFileIconColor(file.name, file.isDirectory),
                'mr-2 w-4 h-4'
              )}
            />
          );
        })()}
        
        <span className="flex-1 truncate">{file.name}</span>
      </div>
      
      {file.isDirectory && isExpanded && children && (
        <div>
          {children.map((child) => (
            <FileTreeItem
              key={child.id}
              file={child}
              level={level + 1}
              onFileSelect={onFileSelect}
              selectedFileId={selectedFileId}
              children={child.children}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function FileExplorer({ projectId, onFileSelect, selectedFileId, isOpen }) {
  const { files, isLoading, createFile, deleteFile, getFilesByParent } = useFiles(projectId);

  const buildFileTree = useCallback((parentId = null) => {
    const filesAtLevel = getFilesByParent(parentId);
    return filesAtLevel.map(file => ({
      ...file,
      children: file.isDirectory ? buildFileTree(file.id) : []
    }));
  }, [getFilesByParent]);

  const fileTree = buildFileTree();

  const handleCreateFile = () => {
    const fileName = prompt('Enter file name:');
    if (fileName) {
      createFile({
        name: fileName,
        path: fileName,
        content: '',
        language: 'javascript',
        isDirectory: false,
        parentId: null,
      });
    }
  };

  const handleCreateFolder = () => {
    const folderName = prompt('Enter folder name:');
    if (folderName) {
      createFile({
        name: folderName,
        path: folderName,
        content: '',
        language: 'folder',
        isDirectory: true,
        parentId: null,
      });
    }
  };

  if (!isOpen) return null;

  return (
    <div className="w-72 bg-[var(--bg-sidebar)] border-r border-[var(--accent-border)] flex flex-col relative z-30">
      {/* Header */}
      <div className="px-3 py-2 border-b border-[var(--accent-border)]">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-medium uppercase tracking-wider text-[var(--vscode-muted)]">
            Explorer
          </h3>
          <div className="flex space-x-1">
            <Button
              size="sm"
              variant="ghost"
              onClick={handleCreateFile}
              className="w-6 h-6 p-0 text-[var(--vscode-muted)] hover:text-[var(--text-primary)]"
              title="New File"
            >
              <File className="w-3 h-3" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={handleCreateFolder}
              className="w-6 h-6 p-0 text-[var(--vscode-muted)] hover:text-[var(--text-primary)]"
              title="New Folder"
            >
              <Folder className="w-3 h-3" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              className="w-6 h-6 p-0 text-[var(--vscode-muted)] hover:text-[var(--text-primary)]"
              title="More Actions"
            >
              <MoreHorizontal className="w-3 h-3" />
            </Button>
          </div>
        </div>
      </div>

      {/* File Tree */}
      <ScrollArea className="flex-1">
        {isLoading ? (
          <div className="p-4 text-center text-[var(--vscode-muted)]">
            <div className="w-6 h-6 mx-auto mb-2 border-2 border-[var(--vscode-blue)] border-t-transparent rounded-full animate-spin"></div>
            <p className="text-sm">Loading files...</p>
          </div>
        ) : fileTree.length === 0 ? (
          <div className="p-4 text-center text-[var(--vscode-muted)]">
            <Folder className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No files in this project</p>
            <Button
              size="sm"
              onClick={handleCreateFile}
              className="mt-2 bg-[var(--vscode-blue)] hover:bg-blue-600 text-white"
            >
              Create your first file
            </Button>
          </div>
        ) : (
          <div className="py-2">
            {fileTree.map((file) => (
              <FileTreeItem
                key={file.id}
                file={file}
                onFileSelect={onFileSelect}
                selectedFileId={selectedFileId}
                children={file.children}
              />
            ))}
          </div>
        )}
      </ScrollArea>
    </div>
  );
}