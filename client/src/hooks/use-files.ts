import { useState, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { FileItem } from '@/types/ide';
import { useToast } from '@/hooks/use-toast';

export function useFiles(projectId: number) {
  const [selectedFileId, setSelectedFileId] = useState<number | null>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: files = [], isLoading } = useQuery<FileItem[]>({
    queryKey: ['/api/projects', projectId, 'files'],
    enabled: !!projectId,
  });

  const createFile = useMutation({
    mutationFn: async (fileData: Partial<FileItem>): Promise<FileItem> => {
      const response = await apiRequest('POST', `/api/projects/${projectId}/files`, fileData);
      return response.json();
    },
    onSuccess: (newFile) => {
      queryClient.invalidateQueries({ queryKey: ['/api/projects', projectId, 'files'] });
      toast({
        title: 'File Created',
        description: `${newFile.name} has been created successfully.`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Failed to Create File',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const updateFile = useMutation({
    mutationFn: async ({ 
      fileId, 
      updates 
    }: { 
      fileId: number; 
      updates: Partial<FileItem> 
    }): Promise<FileItem> => {
      const response = await apiRequest('PUT', `/api/files/${fileId}`, updates);
      return response.json();
    },
    onSuccess: (updatedFile) => {
      queryClient.invalidateQueries({ queryKey: ['/api/projects', projectId, 'files'] });
      queryClient.invalidateQueries({ queryKey: ['/api/files', updatedFile.id] });
    },
    onError: (error: Error) => {
      toast({
        title: 'Failed to Update File',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const deleteFile = useMutation({
    mutationFn: async (fileId: number): Promise<void> => {
      await apiRequest('DELETE', `/api/files/${fileId}`);
    },
    onSuccess: (_, fileId) => {
      queryClient.invalidateQueries({ queryKey: ['/api/projects', projectId, 'files'] });
      if (selectedFileId === fileId) {
        setSelectedFileId(null);
      }
      toast({
        title: 'File Deleted',
        description: 'File has been deleted successfully.',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Failed to Delete File',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const getFileContent = useCallback(async (fileId: number): Promise<FileItem | null> => {
    try {
      const response = await apiRequest('GET', `/api/files/${fileId}`);
      return response.json();
    } catch (error) {
      toast({
        title: 'Failed to Load File',
        description: error instanceof Error ? error.message : 'Unknown error',
        variant: 'destructive',
      });
      return null;
    }
  }, [toast]);

  const saveFileContent = useCallback(async (fileId: number, content: string): Promise<boolean> => {
    try {
      await updateFile.mutateAsync({ fileId, updates: { content } });
      return true;
    } catch (error) {
      return false;
    }
  }, [updateFile]);

  const getFilesByParent = useCallback((parentId: number | null): FileItem[] => {
    return files.filter(file => file.parentId === parentId);
  }, [files]);

  const getFileIcon = useCallback((file: FileItem): string => {
    if (file.isDirectory) {
      return 'fas fa-folder';
    }

    const extension = file.name.split('.').pop()?.toLowerCase();
    switch (extension) {
      case 'js':
      case 'jsx':
        return 'fab fa-js-square';
      case 'ts':
      case 'tsx':
        return 'fab fa-js-square'; // TypeScript icon
      case 'css':
      case 'scss':
      case 'sass':
        return 'fab fa-css3';
      case 'html':
        return 'fab fa-html5';
      case 'json':
        return 'fas fa-file-code';
      case 'md':
        return 'fab fa-markdown';
      case 'py':
        return 'fab fa-python';
      case 'java':
        return 'fab fa-java';
      case 'xml':
        return 'fas fa-file-code';
      case 'svg':
        return 'fas fa-vector-square';
      case 'png':
      case 'jpg':
      case 'jpeg':
      case 'gif':
        return 'fas fa-image';
      default:
        return 'fas fa-file';
    }
  }, []);

  const getFileIconColor = useCallback((file: FileItem): string => {
    if (file.isDirectory) {
      return 'text-yellow-500';
    }

    const extension = file.name.split('.').pop()?.toLowerCase();
    switch (extension) {
      case 'js':
      case 'jsx':
        return 'text-yellow-400';
      case 'ts':
      case 'tsx':
        return 'text-blue-400';
      case 'css':
      case 'scss':
      case 'sass':
        return 'text-blue-400';
      case 'html':
        return 'text-orange-400';
      case 'json':
        return 'text-green-400';
      case 'md':
        return 'text-blue-300';
      case 'py':
        return 'text-green-400';
      case 'java':
        return 'text-orange-600';
      default:
        return 'text-gray-400';
    }
  }, []);

  return {
    files,
    selectedFileId,
    setSelectedFileId,
    isLoading,
    createFile: createFile.mutate,
    updateFile: updateFile.mutate,
    deleteFile: deleteFile.mutate,
    getFileContent,
    saveFileContent,
    getFilesByParent,
    getFileIcon,
    getFileIconColor,
    isCreating: createFile.isPending,
    isUpdating: updateFile.isPending,
    isDeleting: deleteFile.isPending,
  };
}
