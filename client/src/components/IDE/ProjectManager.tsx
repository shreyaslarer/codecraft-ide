import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Download, Upload, FolderOpen, Archive, FileCode, AlertCircle } from 'lucide-react';
import { FileItem } from '@/types/ide';

interface ProjectManagerProps {
  isOpen: boolean;
  onClose: () => void;
  files: FileItem[];
  onProjectImport: (projectData: any) => void;
}

interface ProjectExport {
  name: string;
  description: string;
  version: string;
  files: Array<{
    path: string;
    content: string;
    type: 'file' | 'directory';
  }>;
  metadata: {
    exportedAt: string;
    totalFiles: number;
    totalSize: number;
  };
}

export function ProjectManager({ isOpen, onClose, files, onProjectImport }: ProjectManagerProps) {
  const [activeTab, setActiveTab] = useState<'export' | 'import'>('export');
  const [exportName, setExportName] = useState('');
  const [exportDescription, setExportDescription] = useState('');
  const [isExporting, setIsExporting] = useState(false);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [isImporting, setIsImporting] = useState(false);

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getProjectStats = () => {
    const totalFiles = files.filter(f => !f.isDirectory).length;
    const totalFolders = files.filter(f => f.isDirectory).length;
    const estimatedSize = files.reduce((acc, file) => acc + (file.content?.length || 0), 0);
    
    return {
      totalFiles,
      totalFolders,
      estimatedSize: formatFileSize(estimatedSize),
    };
  };

  const handleExport = async () => {
    if (!exportName.trim()) return;
    
    setIsExporting(true);
    
    try {
      // Prepare project data
      const projectData: ProjectExport = {
        name: exportName,
        description: exportDescription,
        version: '1.0.0',
        files: files.map(file => ({
          path: file.path,
          content: file.content || '',
          type: file.isDirectory ? 'directory' : 'file',
        })),
        metadata: {
          exportedAt: new Date().toISOString(),
          totalFiles: files.filter(f => !f.isDirectory).length,
          totalSize: files.reduce((acc, file) => acc + (file.content?.length || 0), 0),
        },
      };

      // Create and download the file
      const blob = new Blob([JSON.stringify(projectData, null, 2)], {
        type: 'application/json',
      });
      
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${exportName.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_project.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      onClose();
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setIsExporting(false);
    }
  };

  const handleImport = async () => {
    if (!importFile) return;
    
    setIsImporting(true);
    
    try {
      const text = await importFile.text();
      const projectData = JSON.parse(text);
      
      // Validate project data structure
      if (!projectData.files || !Array.isArray(projectData.files)) {
        throw new Error('Invalid project file format');
      }
      
      onProjectImport(projectData);
      onClose();
    } catch (error) {
      console.error('Import failed:', error);
      alert('Failed to import project. Please check the file format.');
    } finally {
      setIsImporting(false);
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type === 'application/json') {
      setImportFile(file);
    }
  };

  const stats = getProjectStats();

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-[var(--vscode-panel)] border-[var(--vscode-border)] text-[var(--vscode-text)] max-w-3xl">
        <DialogHeader>
          <DialogTitle className="text-[var(--vscode-text)] flex items-center gap-2">
            <Archive className="h-5 w-5" />
            Project Manager
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Tab Navigation */}
          <div className="flex space-x-1 bg-[var(--vscode-hover)] p-1 rounded">
            <Button
              variant={activeTab === 'export' ? 'default' : 'ghost'}
              onClick={() => setActiveTab('export')}
              className="flex-1"
            >
              <Download className="h-4 w-4 mr-2" />
              Export Project
            </Button>
            <Button
              variant={activeTab === 'import' ? 'default' : 'ghost'}
              onClick={() => setActiveTab('import')}
              className="flex-1"
            >
              <Upload className="h-4 w-4 mr-2" />
              Import Project
            </Button>
          </div>

          {/* Export Tab */}
          {activeTab === 'export' && (
            <div className="space-y-6">
              <Card className="bg-[var(--vscode-hover)] border-[var(--vscode-border)]">
                <CardHeader>
                  <CardTitle className="text-[var(--vscode-text)] flex items-center gap-2">
                    <FolderOpen className="h-4 w-4" />
                    Current Project
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <div className="text-2xl font-bold text-[var(--vscode-text)]">{stats.totalFiles}</div>
                      <div className="text-sm text-[var(--vscode-muted)]">Files</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-[var(--vscode-text)]">{stats.totalFolders}</div>
                      <div className="text-sm text-[var(--vscode-muted)]">Folders</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-[var(--vscode-text)]">{stats.estimatedSize}</div>
                      <div className="text-sm text-[var(--vscode-muted)]">Size</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="exportName" className="text-[var(--vscode-text)]">
                    Project Name *
                  </Label>
                  <Input
                    id="exportName"
                    value={exportName}
                    onChange={(e) => setExportName(e.target.value)}
                    placeholder="Enter project name"
                    className="bg-[var(--vscode-bg)] border-[var(--vscode-border)] text-[var(--vscode-text)]"
                  />
                </div>

                <div>
                  <Label htmlFor="exportDescription" className="text-[var(--vscode-text)]">
                    Description (Optional)
                  </Label>
                  <Textarea
                    id="exportDescription"
                    value={exportDescription}
                    onChange={(e) => setExportDescription(e.target.value)}
                    placeholder="Describe your project..."
                    className="bg-[var(--vscode-bg)] border-[var(--vscode-border)] text-[var(--vscode-text)]"
                    rows={3}
                  />
                </div>

                <div className="flex items-center gap-2 text-amber-500">
                  <AlertCircle className="h-4 w-4" />
                  <span className="text-sm">
                    Project will be exported as a JSON file containing all files and metadata
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Import Tab */}
          {activeTab === 'import' && (
            <div className="space-y-6">
              <Card className="bg-[var(--vscode-hover)] border-[var(--vscode-border)]">
                <CardHeader>
                  <CardTitle className="text-[var(--vscode-text)]">Import Project</CardTitle>
                  <CardDescription className="text-[var(--vscode-muted)]">
                    Select a project JSON file to import
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="projectFile" className="text-[var(--vscode-text)]">
                      Project File
                    </Label>
                    <Input
                      id="projectFile"
                      type="file"
                      accept=".json"
                      onChange={handleFileSelect}
                      className="bg-[var(--vscode-bg)] border-[var(--vscode-border)] text-[var(--vscode-text)]"
                    />
                  </div>

                  {importFile && (
                    <Card className="bg-[var(--vscode-bg)] border-[var(--vscode-border)]">
                      <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                          <FileCode className="h-5 w-5 text-blue-400" />
                          <div>
                            <div className="font-medium text-[var(--vscode-text)]">{importFile.name}</div>
                            <div className="text-sm text-[var(--vscode-muted)]">
                              {formatFileSize(importFile.size)} • {new Date(importFile.lastModified).toLocaleDateString()}
                            </div>
                          </div>
                          <Badge variant="outline" className="ml-auto">
                            Ready to Import
                          </Badge>
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  <div className="flex items-center gap-2 text-amber-500">
                    <AlertCircle className="h-4 w-4" />
                    <span className="text-sm">
                      Importing will replace the current project files
                    </span>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          <Separator className="bg-[var(--vscode-border)]" />

          {/* Action Buttons */}
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={onClose}
              className="bg-[var(--vscode-hover)] border-[var(--vscode-border)] text-[var(--vscode-text)]"
            >
              Cancel
            </Button>
            
            {activeTab === 'export' && (
              <Button
                onClick={handleExport}
                disabled={!exportName.trim() || isExporting}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                {isExporting ? 'Exporting...' : 'Export Project'}
              </Button>
            )}
            
            {activeTab === 'import' && (
              <Button
                onClick={handleImport}
                disabled={!importFile || isImporting}
                className="bg-green-600 hover:bg-green-700 text-white"
              >
                {isImporting ? 'Importing...' : 'Import Project'}
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}