import { useState, useCallback } from 'react';
import { useToast } from './use-toast';

// Mock AI service for demo purposes
export function useAI(options = {}) {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const mockAIResponse = (prompt) => {
    // Simulate AI responses based on the prompt
    if (prompt.toLowerCase().includes('explain')) {
      return "This code appears to be a React component that handles user interactions. It uses modern JavaScript features like arrow functions and destructuring.";
    } else if (prompt.toLowerCase().includes('refactor')) {
      return "Here's a refactored version of your code:\n\n```javascript\n// Optimized code with better performance\nconst optimizedFunction = () => {\n  // Your refactored code here\n};\n```";
    } else if (prompt.toLowerCase().includes('analyze')) {
      return "Code analysis:\n- Good use of React hooks\n- Consider adding error handling\n- Performance looks good\n- No major issues detected";
    } else {
      return "I'm a demo AI assistant. In a real implementation, I would connect to OpenAI, Google Gemini, or other AI services to provide intelligent code assistance.";
    }
  };

  const chat = useCallback(async (messages) => {
    try {
      setIsLoading(true);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const lastMessage = messages[messages.length - 1];
      const response = mockAIResponse(lastMessage.content);
      
      return {
        message: response,
        model: options.model || 'demo-ai',
      };
    } catch (error) {
      toast({
        title: 'AI Error',
        description: 'Demo AI service error',
        variant: 'destructive',
      });
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [options.model, toast]);

  const analyzeCode = useCallback((code, language) => {
    toast({
      title: 'Code Analysis',
      description: 'Demo: Code analysis would happen here with real AI service',
    });
  }, [toast]);

  const explainCode = useCallback((code, language) => {
    toast({
      title: 'Code Explanation',
      description: 'Demo: Code explanation would happen here with real AI service',
    });
  }, [toast]);

  const refactorCode = useCallback((code, language) => {
    toast({
      title: 'Code Refactoring',
      description: 'Demo: Code refactoring would happen here with real AI service',
    });
  }, [toast]);

  return {
    chat,
    analyzeCode,
    explainCode,
    refactorCode,
    isLoading,
    error: null,
  };
}