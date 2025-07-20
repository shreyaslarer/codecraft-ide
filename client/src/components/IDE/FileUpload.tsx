import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Upload, File, X, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface FileUploadProps {
  onFilesUploaded: (files: Array<{ name: string; content: string; path?: string }>) => void;
  maxFiles?: number;
  maxSize?: number; // in bytes
  accept?: string[];
  className?: string;
}

interface UploadFile {
  file: File;
  id: string;
  progress: number;
  status: 'uploading' | 'complete' | 'error';
  content?: string;
}

export function FileUpload({
  onFilesUploaded,
  maxFiles = 10,
  maxSize = 10 * 1024 * 1024, // 10MB
  accept = ['.js', '.ts', '.jsx', '.tsx', '.css', '.html', '.json', '.md', '.txt', '.py', '.java', '.cpp', '.c', '.go', '.rs', '.php', '.rb', '.vue', '.svelte'],
  className,
}: FileUploadProps) {
  const [uploadFiles, setUploadFiles] = useState<UploadFile[]>([]);
  const [isDragActive, setIsDragActive] = useState(false);

  const processFile = useCallback(async (file: File): Promise<{ name: string; content: string }> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = () => {
        const content = reader.result as string;
        resolve({ name: file.name, content });
      };
      
      reader.onerror = () => {
        reject(new Error(`Failed to read file: ${file.name}`));
      };
      
      reader.readAsText(file);
    });
  }, []);

  const uploadFile = useCallback(async (uploadFile: UploadFile) => {
    const fileId = uploadFile.id;
    
    try {
      // Simulate upload progress
      for (let progress = 0; progress <= 100; progress += 20) {
        setUploadFiles(prev =>
          prev.map(f =>
            f.id === fileId ? { ...f, progress } : f
          )
        );
        await new Promise(resolve => setTimeout(resolve, 100));
      }
      
      // Process file content
      const { name, content } = await processFile(uploadFile.file);
      
      setUploadFiles(prev =>
        prev.map(f =>
          f.id === fileId ? { ...f, status: 'complete', content } : f
        )
      );
      
      return { name, content };
    } catch (error) {
      setUploadFiles(prev =>
        prev.map(f =>
          f.id === fileId ? { ...f, status: 'error' } : f
        )
      );
      throw error;
    }
  }, [processFile]);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const validFiles = acceptedFiles.filter(file => {
      if (file.size > maxSize) {
        console.warn(`File ${file.name} is too large (${file.size} bytes)`);
        return false;
      }
      return true;
    }).slice(0, maxFiles);

    const newUploadFiles: UploadFile[] = validFiles.map(file => ({
      file,
      id: Math.random().toString(36).substr(2, 9),
      progress: 0,
      status: 'uploading' as const,
    }));

    setUploadFiles(prev => [...prev, ...newUploadFiles]);

    try {
      const uploadPromises = newUploadFiles.map(uploadFile);
      const results = await Promise.all(uploadPromises);
      
      const completedFiles = results.filter(Boolean);
      if (completedFiles.length > 0) {
        onFilesUploaded(completedFiles);
      }
    } catch (error) {
      console.error('File upload error:', error);
    }
  }, [maxFiles, maxSize, onFilesUploaded, uploadFile]);

  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    accept: accept.reduce((acc, ext) => ({ ...acc, [`text/*`]: [ext] }), {}),
    maxFiles,
    maxSize,
    onDragEnter: () => setIsDragActive(true),
    onDragLeave: () => setIsDragActive(false),
    onDropAccepted: () => setIsDragActive(false),
    onDropRejected: () => setIsDragActive(false),
  });

  const removeFile = useCallback((fileId: string) => {
    setUploadFiles(prev => prev.filter(f => f.id !== fileId));
  }, []);

  const clearAll = useCallback(() => {
    setUploadFiles([]);
  }, []);

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className={cn('space-y-4', className)}>
      <Card
        {...getRootProps()}
        className={cn(
          'border-2 border-dashed transition-colors cursor-pointer',
          'bg-[var(--vscode-hover)] border-[var(--vscode-border)]',
          isDragActive && 'border-blue-400 bg-blue-50/10',
          'hover:border-[var(--vscode-text)] hover:bg-[var(--vscode-panel)]'
        )}
      >
        <CardContent className="flex flex-col items-center justify-center p-6 text-center">
          <input {...getInputProps()} />
          <Upload className={cn(
            'h-10 w-10 mb-4',
            isDragActive ? 'text-blue-400' : 'text-[var(--vscode-muted)]'
          )} />
          <p className="text-[var(--vscode-text)] mb-2">
            {isDragActive ? 'Drop files here...' : 'Drag & drop files here, or click to select'}
          </p>
          <p className="text-sm text-[var(--vscode-muted)]">
            Supports: {accept.join(', ')} • Max {maxFiles} files • Max {formatFileSize(maxSize)} each
          </p>
        </CardContent>
      </Card>

      {uploadFiles.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-medium text-[var(--vscode-text)]">
              Uploading Files ({uploadFiles.length})
            </h4>
            <Button
              variant="outline"
              size="sm"
              onClick={clearAll}
              className="bg-[var(--vscode-hover)] border-[var(--vscode-border)] text-[var(--vscode-text)]"
            >
              Clear All
            </Button>
          </div>

          <div className="space-y-2 max-h-64 overflow-y-auto">
            {uploadFiles.map((uploadFile) => (
              <Card key={uploadFile.id} className="bg-[var(--vscode-panel)] border-[var(--vscode-border)]">
                <CardContent className="p-3">
                  <div className="flex items-center gap-3">
                    <File className="h-4 w-4 text-[var(--vscode-muted)] flex-shrink-0" />
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-sm font-medium text-[var(--vscode-text)] truncate">
                          {uploadFile.file.name}
                        </p>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeFile(uploadFile.id)}
                          className="h-6 w-6 p-0 hover:bg-[var(--vscode-hover)]"
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <div className="flex-1">
                          {uploadFile.status === 'uploading' && (
                            <Progress
                              value={uploadFile.progress}
                              className="h-2"
                            />
                          )}
                          {uploadFile.status === 'complete' && (
                            <div className="flex items-center gap-1 text-green-400">
                              <CheckCircle className="h-3 w-3" />
                              <span className="text-xs">Complete</span>
                            </div>
                          )}
                          {uploadFile.status === 'error' && (
                            <div className="text-xs text-red-400">
                              Error uploading file
                            </div>
                          )}
                        </div>
                        
                        <span className="text-xs text-[var(--vscode-muted)]">
                          {formatFileSize(uploadFile.file.size)}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}