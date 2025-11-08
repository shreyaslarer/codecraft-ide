import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Button } from '../ui/button';
import { Progress } from '../ui/progress';
import { Upload, File, X } from 'lucide-react';
import { cn } from '../../lib/utils';

export function FileUpload({ onFilesUploaded }) {
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const onDrop = useCallback(async (acceptedFiles) => {
    setIsUploading(true);
    setUploadProgress(0);

    const processedFiles = [];

    for (let i = 0; i < acceptedFiles.length; i++) {
      const file = acceptedFiles[i];
      
      try {
        const content = await readFileContent(file);
        processedFiles.push({
          name: file.name,
          content,
          path: file.name,
          size: file.size,
          type: file.type,
        });
        
        setUploadProgress(((i + 1) / acceptedFiles.length) * 100);
      } catch (error) {
        console.error(`Error reading file ${file.name}:`, error);
      }
    }

    setUploadedFiles(processedFiles);
    setIsUploading(false);
  }, []);

  const readFileContent = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target.result);
      reader.onerror = (e) => reject(e);
      reader.readAsText(file);
    });
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/*': ['.txt', '.js', '.jsx', '.ts', '.tsx', '.css', '.html', '.json', '.md', '.py', '.java'],
      'application/json': ['.json'],
      'application/javascript': ['.js'],
    },
    multiple: true,
  });

  const removeFile = (index) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleUpload = () => {
    onFilesUploaded(uploadedFiles);
    setUploadedFiles([]);
  };

  return (
    <div className="space-y-4">
      {/* Drop Zone */}
      <div
        {...getRootProps()}
        className={cn(
          'border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors',
          isDragActive
            ? 'border-[var(--vscode-blue)] bg-[var(--vscode-blue)]/10'
            : 'border-[var(--vscode-border)] hover:border-[var(--vscode-blue)]/50'
        )}
      >
        <input {...getInputProps()} />
        <Upload className="h-12 w-12 mx-auto mb-4 text-[var(--vscode-muted)]" />
        {isDragActive ? (
          <p className="text-[var(--vscode-blue)]">Drop the files here...</p>
        ) : (
          <div>
            <p className="text-[var(--vscode-text)] mb-2">
              Drag & drop files here, or click to select
            </p>
            <p className="text-sm text-[var(--vscode-muted)]">
              Supports: .js, .jsx, .ts, .tsx, .css, .html, .json, .md, .py, .java, .txt
            </p>
          </div>
        )}
      </div>

      {/* Upload Progress */}
      {isUploading && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm text-[var(--vscode-text)]">Uploading files...</span>
            <span className="text-sm text-[var(--vscode-muted)]">{Math.round(uploadProgress)}%</span>
          </div>
          <Progress value={uploadProgress} className="w-full" />
        </div>
      )}

      {/* Uploaded Files List */}
      {uploadedFiles.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-[var(--vscode-text)]">
            Uploaded Files ({uploadedFiles.length})
          </h4>
          <div className="max-h-40 overflow-y-auto space-y-1">
            {uploadedFiles.map((file, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-2 bg-[var(--vscode-hover)] rounded"
              >
                <div className="flex items-center space-x-2">
                  <File className="h-4 w-4 text-[var(--vscode-muted)]" />
                  <span className="text-sm text-[var(--vscode-text)]">{file.name}</span>
                  <span className="text-xs text-[var(--vscode-muted)]">
                    ({(file.size / 1024).toFixed(1)} KB)
                  </span>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => removeFile(index)}
                  className="w-6 h-6 p-0 text-[var(--vscode-muted)] hover:text-[var(--vscode-text)]"
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            ))}
          </div>
          
          <Button
            onClick={handleUpload}
            className="w-full bg-[var(--vscode-blue)] hover:bg-blue-600 text-white"
            disabled={isUploading}
          >
            Add Files to Project
          </Button>
        </div>
      )}
    </div>
  );
}