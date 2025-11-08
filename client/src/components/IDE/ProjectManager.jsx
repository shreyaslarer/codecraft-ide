import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { ScrollArea } from '../ui/scroll-area';
import { FolderOpen, Plus, Download, Upload } from 'lucide-react';

export function ProjectManager({ isOpen, onClose, files, onProjectImport }) {
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectDescription, setNewProjectDescription] = useState('');
  const [importData, setImportData] = useState('');

  const handleCreateProject = () => {
    if (!newProjectName.trim()) return;

    const projectData = {
      name: newProjectName,
      description: newProjectDescription,
      files: [],
    };

    onProjectImport(projectData);
    setNewProjectName('');
    setNewProjectDescription('');
    onClose();
  };

  const handleExportProject = () => {
    const projectData = {
      name: 'my-ai-app',
      description: 'Exported project from AI IDE',
      files: files.map(file => ({
        name: file.name,
        path: file.path,
        content: file.content,
        language: file.language,
        isDirectory: file.isDirectory,
      })),
      exportedAt: new Date().toISOString(),
    };

    const dataStr = JSON.stringify(projectData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `${projectData.name}-export.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImportProject = () => {
    try {
      const projectData = JSON.parse(importData);
      onProjectImport(projectData);
      setImportData('');
      onClose();
    } catch (error) {
      alert('Invalid project data. Please check the JSON format.');
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-[var(--vscode-panel)] border-[var(--vscode-border)] text-[var(--vscode-text)] max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-[var(--vscode-text)] flex items-center gap-2">
            <FolderOpen className="h-5 w-5" />
            Project Manager
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="current" className="w-full">
          <TabsList className="bg-[var(--vscode-hover)] border-[var(--vscode-border)]">
            <TabsTrigger value="current" className="data-[state=active]:bg-[var(--vscode-blue)] data-[state=active]:text-white">
              Current Project
            </TabsTrigger>
            <TabsTrigger value="create" className="data-[state=active]:bg-[var(--vscode-blue)] data-[state=active]:text-white">
              Create New
            </TabsTrigger>
            <TabsTrigger value="import" className="data-[state=active]:bg-[var(--vscode-blue)] data-[state=active]:text-white">
              Import/Export
            </TabsTrigger>
          </TabsList>

          <TabsContent value="current" className="space-y-4">
            <div>
              <h3 className="text-lg font-medium mb-4">Current Project</h3>
              <div className="bg-[var(--vscode-hover)] rounded p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-medium">my-ai-app</span>
                  <Button
                    size="sm"
                    onClick={handleExportProject}
                    className="bg-[var(--vscode-blue)] hover:bg-blue-600 text-white"
                  >
                    <Download className="h-4 w-4 mr-1" />
                    Export
                  </Button>
                </div>
                <p className="text-sm text-[var(--vscode-muted)]">
                  AI-powered React application
                </p>
                <div className="text-xs text-[var(--vscode-muted)]">
                  {files?.length || 0} files
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-medium mb-2">Project Files</h4>
              <ScrollArea className="h-40 bg-[var(--vscode-hover)] rounded p-2">
                <div className="space-y-1">
                  {files?.map((file) => (
                    <div key={file.id} className="text-sm flex items-center">
                      <i className={`fas ${file.isDirectory ? 'fa-folder' : 'fa-file'} mr-2 text-[var(--vscode-muted)]`}></i>
                      {file.path}
                    </div>
                  )) || <div className="text-sm text-[var(--vscode-muted)]">No files</div>}
                </div>
              </ScrollArea>
            </div>
          </TabsContent>

          <TabsContent value="create" className="space-y-4">
            <div>
              <h3 className="text-lg font-medium mb-4">Create New Project</h3>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="project-name" className="text-[var(--vscode-text)]">
                    Project Name
                  </Label>
                  <Input
                    id="project-name"
                    value={newProjectName}
                    onChange={(e) => setNewProjectName(e.target.value)}
                    placeholder="Enter project name"
                    className="bg-[var(--vscode-hover)] border-[var(--vscode-border)] text-[var(--vscode-text)]"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="project-description" className="text-[var(--vscode-text)]">
                    Description (Optional)
                  </Label>
                  <Textarea
                    id="project-description"
                    value={newProjectDescription}
                    onChange={(e) => setNewProjectDescription(e.target.value)}
                    placeholder="Enter project description"
                    className="bg-[var(--vscode-hover)] border-[var(--vscode-border)] text-[var(--vscode-text)]"
                    rows={3}
                  />
                </div>

                <Button
                  onClick={handleCreateProject}
                  disabled={!newProjectName.trim()}
                  className="w-full bg-[var(--vscode-blue)] hover:bg-blue-600 text-white"
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Create Project
                </Button>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="import" className="space-y-4">
            <div>
              <h3 className="text-lg font-medium mb-4">Import/Export Project</h3>
              
              <div className="space-y-4">
                <div>
                  <Button
                    onClick={handleExportProject}
                    className="w-full bg-[var(--vscode-hover)] hover:bg-[var(--vscode-panel)] border border-[var(--vscode-border)] text-[var(--vscode-text)]"
                  >
                    <Download className="h-4 w-4 mr-1" />
                    Export Current Project
                  </Button>
                  <p className="text-xs text-[var(--vscode-muted)] mt-1">
                    Download project as JSON file
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="import-data" className="text-[var(--vscode-text)]">
                    Import Project Data
                  </Label>
                  <Textarea
                    id="import-data"
                    value={importData}
                    onChange={(e) => setImportData(e.target.value)}
                    placeholder="Paste project JSON data here..."
                    className="bg-[var(--vscode-hover)] border-[var(--vscode-border)] text-[var(--vscode-text)]"
                    rows={6}
                  />
                  <Button
                    onClick={handleImportProject}
                    disabled={!importData.trim()}
                    className="w-full bg-[var(--vscode-blue)] hover:bg-blue-600 text-white"
                  >
                    <Upload className="h-4 w-4 mr-1" />
                    Import Project
                  </Button>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>

        <div className="flex justify-end pt-4">
          <Button
            variant="outline"
            onClick={onClose}
            className="bg-[var(--vscode-hover)] border-[var(--vscode-border)] text-[var(--vscode-text)]"
          >
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}