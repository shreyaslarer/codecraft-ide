import OpenAI from "openai";
import { GoogleGenAI } from "@google/genai";

export interface AIMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  model?: string;
}

export interface AIResponse {
  message: string;
  model: string;
  usage?: {
    promptTokens?: number;
    completionTokens?: number;
    totalTokens?: number;
  };
  citations?: string[];
}

export class AIService {
  private openai: OpenAI | null = null;
  private gemini: GoogleGenAI | null = null;

  constructor() {
    // Initialize OpenAI if API key is available
    if (process.env.OPENAI_API_KEY) {
      this.openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    }

    // Initialize Gemini if API key is available
    if (process.env.GEMINI_API_KEY) {
      this.gemini = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    }
  }

  async sendMessage(
    messages: AIMessage[],
    model: string,
    apiKey?: string
  ): Promise<AIResponse> {
    try {
      if (model.startsWith('gpt-') || model.startsWith('o1-')) {
        return await this.sendOpenAIMessage(messages, model, apiKey);
      } else if (model.startsWith('gemini-')) {
        return await this.sendGeminiMessage(messages, model, apiKey);
      } else if (model.startsWith('llama-')) {
        return await this.sendPerplexityMessage(messages, model, apiKey);
      } else if (model.startsWith('claude-')) {
        return await this.sendAnthropicMessage(messages, model, apiKey);
      } else if (model.startsWith('mistral-') || model.startsWith('mixtral-') || model.startsWith('codestral-')) {
        return await this.sendMistralMessage(messages, model, apiKey);
      } else {
        throw new Error(`Unsupported model: ${model}`);
      }
    } catch (error) {
      throw new Error(`AI service error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private async sendOpenAIMessage(
    messages: AIMessage[],
    model: string,
    apiKey?: string
  ): Promise<AIResponse> {
    const client = apiKey ? new OpenAI({ apiKey }) : this.openai;
    if (!client) {
      throw new Error('OpenAI API key not configured');
    }

    // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
    const actualModel = model === 'gpt-4' ? 'gpt-4o' : model;

    const response = await client.chat.completions.create({
      model: actualModel,
      messages: messages.map(m => ({
        role: m.role,
        content: m.content
      })),
      temperature: 0.7,
      max_tokens: 2000,
    });

    return {
      message: response.choices[0].message.content || '',
      model: actualModel,
      usage: {
        promptTokens: response.usage?.prompt_tokens,
        completionTokens: response.usage?.completion_tokens,
        totalTokens: response.usage?.total_tokens,
      }
    };
  }

  private async sendGeminiMessage(
    messages: AIMessage[],
    model: string,
    apiKey?: string
  ): Promise<AIResponse> {
    const client = apiKey ? new GoogleGenAI({ apiKey }) : this.gemini;
    if (!client) {
      throw new Error('Gemini API key not configured');
    }

    // Convert messages to Gemini format
    const systemMessage = messages.find(m => m.role === 'system')?.content || '';
    const conversationMessages = messages.filter(m => m.role !== 'system');
    
    const contents = conversationMessages.map(m => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }]
    }));

    const response = await client.models.generateContent({
      model: model || 'gemini-2.5-flash',
      contents,
      config: systemMessage ? { systemInstruction: systemMessage } : undefined,
    });

    return {
      message: response.text || '',
      model: model || 'gemini-2.5-flash'
    };
  }

  private async sendPerplexityMessage(
    messages: AIMessage[],
    model: string,
    apiKey?: string
  ): Promise<AIResponse> {
    const key = apiKey || process.env.PERPLEXITY_API_KEY;
    if (!key) {
      throw new Error('Perplexity API key not configured');
    }

    const response = await fetch('https://api.perplexity.ai/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${key}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: model || 'llama-3.1-sonar-small-128k-online',
        messages: messages.map(m => ({
          role: m.role,
          content: m.content
        })),
        temperature: 0.2,
        max_tokens: 2000,
        stream: false,
      }),
    });

    if (!response.ok) {
      throw new Error(`Perplexity API error: ${response.statusText}`);
    }

    const data = await response.json();
    
    return {
      message: data.choices[0].message.content || '',
      model: model || 'llama-3.1-sonar-small-128k-online',
      citations: data.citations,
      usage: {
        promptTokens: data.usage?.prompt_tokens,
        completionTokens: data.usage?.completion_tokens,
        totalTokens: data.usage?.total_tokens,
      }
    };
  }

  async analyzeCode(code: string, language: string, model: string, apiKey?: string): Promise<AIResponse> {
    const messages: AIMessage[] = [
      {
        role: 'system',
        content: 'You are a code analysis expert. Analyze the provided code for potential improvements, bugs, performance issues, and best practices.',
        timestamp: new Date().toISOString()
      },
      {
        role: 'user',
        content: `Please analyze this ${language} code:\n\n\`\`\`${language}\n${code}\n\`\`\``,
        timestamp: new Date().toISOString()
      }
    ];

    return this.sendMessage(messages, model, apiKey);
  }

  async explainCode(code: string, language: string, model: string, apiKey?: string): Promise<AIResponse> {
    const messages: AIMessage[] = [
      {
        role: 'system',
        content: 'You are a code explanation expert. Explain the provided code clearly and concisely, breaking down its functionality.',
        timestamp: new Date().toISOString()
      },
      {
        role: 'user',
        content: `Please explain this ${language} code:\n\n\`\`\`${language}\n${code}\n\`\`\``,
        timestamp: new Date().toISOString()
      }
    ];

    return this.sendMessage(messages, model, apiKey);
  }

  async refactorCode(code: string, language: string, model: string, apiKey?: string): Promise<AIResponse> {
    const messages: AIMessage[] = [
      {
        role: 'system',
        content: 'You are a code refactoring expert. Suggest improvements and provide refactored code following best practices.',
        timestamp: new Date().toISOString()
      },
      {
        role: 'user',
        content: `Please refactor this ${language} code for better performance, readability, and maintainability:\n\n\`\`\`${language}\n${code}\n\`\`\``,
        timestamp: new Date().toISOString()
      }
    ];

    return this.sendMessage(messages, model, apiKey);
  }

  private async sendAnthropicMessage(
    messages: AIMessage[],
    model: string,
    apiKey?: string
  ): Promise<AIResponse> {
    const key = apiKey || process.env.ANTHROPIC_API_KEY;
    if (!key) {
      throw new Error('Anthropic API key not configured');
    }

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${key}`,
        'Content-Type': 'application/json',
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: model,
        max_tokens: 2000,
        messages: messages.filter(m => m.role !== 'system').map(m => ({
          role: m.role,
          content: m.content
        })),
        system: messages.find(m => m.role === 'system')?.content || undefined,
      }),
    });

    if (!response.ok) {
      throw new Error(`Anthropic API error: ${response.statusText}`);
    }

    const data = await response.json();
    
    return {
      message: data.content[0].text || '',
      model: model,
      usage: {
        promptTokens: data.usage?.input_tokens,
        completionTokens: data.usage?.output_tokens,
        totalTokens: (data.usage?.input_tokens || 0) + (data.usage?.output_tokens || 0),
      }
    };
  }

  private async sendMistralMessage(
    messages: AIMessage[],
    model: string,
    apiKey?: string
  ): Promise<AIResponse> {
    const key = apiKey || process.env.MISTRAL_API_KEY;
    if (!key) {
      throw new Error('Mistral API key not configured');
    }

    const response = await fetch('https://api.mistral.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${key}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: model,
        messages: messages.map(m => ({
          role: m.role,
          content: m.content
        })),
        temperature: 0.7,
        max_tokens: 2000,
      }),
    });

    if (!response.ok) {
      throw new Error(`Mistral API error: ${response.statusText}`);
    }

    const data = await response.json();
    
    return {
      message: data.choices[0].message.content || '',
      model: model,
      usage: {
        promptTokens: data.usage?.prompt_tokens,
        completionTokens: data.usage?.completion_tokens,
        totalTokens: data.usage?.total_tokens,
      }
    };
  }
}

export const aiService = new AIService();
