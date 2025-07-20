import { useState, useCallback } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { AIMessage, AIResponse, AIModel } from '@/types/ide';
import { useToast } from '@/hooks/use-toast';

interface UseAIOptions {
  model: AIModel;
  apiKey?: string;
}

export function useAI(options: UseAIOptions) {
  const [isLoading, setIsLoading] = useState(false);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const sendMessage = useMutation({
    mutationFn: async ({ messages }: { messages: AIMessage[] }): Promise<AIResponse> => {
      const response = await apiRequest('POST', '/api/ai/chat', {
        messages,
        model: options.model,
        apiKey: options.apiKey,
      });
      return response.json();
    },
    onError: (error: Error) => {
      toast({
        title: 'AI Error',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const analyzeCode = useMutation({
    mutationFn: async ({ 
      code, 
      language 
    }: { 
      code: string; 
      language: string; 
    }): Promise<AIResponse> => {
      const response = await apiRequest('POST', '/api/ai/analyze', {
        code,
        language,
        model: options.model,
        apiKey: options.apiKey,
      });
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: 'Code Analysis Complete',
        description: 'AI has analyzed your code successfully.',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Analysis Failed',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const explainCode = useMutation({
    mutationFn: async ({ 
      code, 
      language 
    }: { 
      code: string; 
      language: string; 
    }): Promise<AIResponse> => {
      const response = await apiRequest('POST', '/api/ai/explain', {
        code,
        language,
        model: options.model,
        apiKey: options.apiKey,
      });
      return response.json();
    },
    onError: (error: Error) => {
      toast({
        title: 'Explanation Failed',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const refactorCode = useMutation({
    mutationFn: async ({ 
      code, 
      language 
    }: { 
      code: string; 
      language: string; 
    }): Promise<AIResponse> => {
      const response = await apiRequest('POST', '/api/ai/refactor', {
        code,
        language,
        model: options.model,
        apiKey: options.apiKey,
      });
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: 'Refactoring Complete',
        description: 'AI has provided refactoring suggestions.',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Refactoring Failed',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const chat = useCallback(async (messages: AIMessage[]): Promise<AIResponse | null> => {
    try {
      setIsLoading(true);
      const result = await sendMessage.mutateAsync({ messages });
      return result;
    } catch (error) {
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [sendMessage]);

  return {
    chat,
    analyzeCode: analyzeCode.mutate,
    explainCode: explainCode.mutate,
    refactorCode: refactorCode.mutate,
    isLoading: isLoading || sendMessage.isPending || analyzeCode.isPending || explainCode.isPending || refactorCode.isPending,
    error: sendMessage.error || analyzeCode.error || explainCode.error || refactorCode.error,
  };
}
