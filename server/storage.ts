import { users, projects, files, aiConversations, type User, type InsertUser, type Project, type InsertProject, type File, type InsertFile, type AIConversation, type InsertAIConversation } from "@shared/schema";

export interface IStorage {
  // User operations
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Project operations
  getProject(id: number): Promise<Project | undefined>;
  getProjectsByUserId(userId: number): Promise<Project[]>;
  createProject(project: InsertProject): Promise<Project>;
  
  // File operations
  getFile(id: number): Promise<File | undefined>;
  getFilesByProjectId(projectId: number): Promise<File[]>;
  getFileByPath(projectId: number, path: string): Promise<File | undefined>;
  createFile(file: InsertFile): Promise<File>;
  updateFile(id: number, updates: Partial<InsertFile>): Promise<File>;
  deleteFile(id: number): Promise<void>;
  
  // AI Conversation operations
  getConversation(id: number): Promise<AIConversation | undefined>;
  getConversationsByProjectId(projectId: number): Promise<AIConversation[]>;
  createConversation(conversation: InsertAIConversation): Promise<AIConversation>;
  updateConversation(id: number, updates: Partial<InsertAIConversation>): Promise<AIConversation>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User> = new Map();
  private projects: Map<number, Project> = new Map();
  private files: Map<number, File> = new Map();
  private conversations: Map<number, AIConversation> = new Map();
  private currentUserId: number = 1;
  private currentProjectId: number = 1;
  private currentFileId: number = 1;
  private currentConversationId: number = 1;

  constructor() {
    this.initializeDefaultData();
  }

  private initializeDefaultData() {
    // Create default user
    const defaultUser: User = {
      id: 1,
      username: "developer",
      password: "password"
    };
    this.users.set(1, defaultUser);

    // Create default project
    const defaultProject: Project = {
      id: 1,
      name: "my-ai-app",
      description: "AI-powered React application",
      userId: 1,
      createdAt: new Date()
    };
    this.projects.set(1, defaultProject);

    // Create default file structure
    const defaultFiles: File[] = [
      {
        id: 1,
        projectId: 1,
        name: "public",
        path: "public",
        content: "",
        language: "folder",
        isDirectory: true,
        parentId: null
      },
      {
        id: 2,
        projectId: 1,
        name: "src",
        path: "src",
        content: "",
        language: "folder",
        isDirectory: true,
        parentId: null
      },
      {
        id: 3,
        projectId: 1,
        name: "components",
        path: "src/components",
        content: "",
        language: "folder",
        isDirectory: true,
        parentId: 2
      },
      {
        id: 4,
        projectId: 1,
        name: "App.js",
        path: "src/App.js",
        content: `import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [code, setCode] = useState('');
  const [aiResponse, setAiResponse] = useState('');

  const handleAskAI = async (query) => {
    // TODO: Implement AI API integration
    console.log('Asking AI:', query);
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>AI-Powered IDE</h1>
      </header>
    </div>
  );
}

export default App;`,
        language: "javascript",
        isDirectory: false,
        parentId: 2
      },
      {
        id: 5,
        projectId: 1,
        name: "index.js",
        path: "src/index.js",
        content: `import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);`,
        language: "javascript",
        isDirectory: false,
        parentId: 2
      },
      {
        id: 6,
        projectId: 1,
        name: "App.css",
        path: "src/App.css",
        content: `.App {
  text-align: center;
}

.App-header {
  background-color: #282c34;
  padding: 20px;
  color: white;
}`,
        language: "css",
        isDirectory: false,
        parentId: 2
      },
      {
        id: 7,
        projectId: 1,
        name: "package.json",
        path: "package.json",
        content: `{
  "name": "my-ai-app",
  "version": "0.1.0",
  "private": true,
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-scripts": "5.0.1"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test",
    "eject": "react-scripts eject"
  }
}`,
        language: "json",
        isDirectory: false,
        parentId: null
      },
      {
        id: 8,
        projectId: 1,
        name: "README.md",
        path: "README.md",
        content: `# My AI App

This is an AI-powered React application built with the AI IDE.

## Getting Started

Run \`npm start\` to start the development server.`,
        language: "markdown",
        isDirectory: false,
        parentId: null
      },
      {
        id: 9,
        projectId: 1,
        name: ".gitignore",
        path: ".gitignore",
        content: `node_modules/
build/
.env
.DS_Store`,
        language: "text",
        isDirectory: false,
        parentId: null
      }
    ];

    defaultFiles.forEach(file => {
      this.files.set(file.id, file);
    });

    this.currentUserId = 2;
    this.currentProjectId = 2;
    this.currentFileId = 10;
  }

  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getProject(id: number): Promise<Project | undefined> {
    return this.projects.get(id);
  }

  async getProjectsByUserId(userId: number): Promise<Project[]> {
    return Array.from(this.projects.values()).filter(project => project.userId === userId);
  }

  async createProject(insertProject: InsertProject): Promise<Project> {
    const id = this.currentProjectId++;
    const project: Project = { 
      ...insertProject, 
      id, 
      description: insertProject.description ?? null,
      userId: insertProject.userId ?? null,
      createdAt: new Date() 
    };
    this.projects.set(id, project);
    return project;
  }

  async getFile(id: number): Promise<File | undefined> {
    return this.files.get(id);
  }

  async getFilesByProjectId(projectId: number): Promise<File[]> {
    return Array.from(this.files.values()).filter(file => file.projectId === projectId);
  }

  async getFileByPath(projectId: number, path: string): Promise<File | undefined> {
    return Array.from(this.files.values()).find(file => file.projectId === projectId && file.path === path);
  }

  async createFile(insertFile: InsertFile): Promise<File> {
    const id = this.currentFileId++;
    const file: File = { 
      ...insertFile, 
      id,
      projectId: insertFile.projectId ?? null,
      content: insertFile.content ?? "",
      language: insertFile.language ?? "text",
      isDirectory: insertFile.isDirectory ?? false,
      parentId: insertFile.parentId ?? null
    };
    this.files.set(id, file);
    return file;
  }

  async updateFile(id: number, updates: Partial<InsertFile>): Promise<File> {
    const existingFile = this.files.get(id);
    if (!existingFile) {
      throw new Error(`File with id ${id} not found`);
    }
    const updatedFile: File = { 
      ...existingFile, 
      ...updates,
      projectId: updates.projectId ?? existingFile.projectId,
      content: updates.content ?? existingFile.content,
      language: updates.language ?? existingFile.language,
      isDirectory: updates.isDirectory ?? existingFile.isDirectory,
      parentId: updates.parentId ?? existingFile.parentId
    };
    this.files.set(id, updatedFile);
    return updatedFile;
  }

  async deleteFile(id: number): Promise<void> {
    this.files.delete(id);
  }

  async getConversation(id: number): Promise<AIConversation | undefined> {
    return this.conversations.get(id);
  }

  async getConversationsByProjectId(projectId: number): Promise<AIConversation[]> {
    return Array.from(this.conversations.values()).filter(conv => conv.projectId === projectId);
  }

  async createConversation(insertConversation: InsertAIConversation): Promise<AIConversation> {
    const id = this.currentConversationId++;
    const conversation: AIConversation = { 
      ...insertConversation, 
      id, 
      projectId: insertConversation.projectId ?? null,
      messages: (insertConversation.messages as Array<{
        role: 'user' | 'assistant';
        content: string;
        timestamp: string;
        model?: string;
      }>) ?? [],
      apiKey: insertConversation.apiKey ?? null,
      createdAt: new Date() 
    };
    this.conversations.set(id, conversation);
    return conversation;
  }

  async updateConversation(id: number, updates: Partial<InsertAIConversation>): Promise<AIConversation> {
    const existingConversation = this.conversations.get(id);
    if (!existingConversation) {
      throw new Error(`Conversation with id ${id} not found`);
    }
    const updatedConversation: AIConversation = { 
      ...existingConversation, 
      ...updates,
      projectId: updates.projectId ?? existingConversation.projectId,
      messages: (updates.messages as Array<{
        role: 'user' | 'assistant';
        content: string;
        timestamp: string;
        model?: string;
      }>) ?? existingConversation.messages,
      apiKey: updates.apiKey ?? existingConversation.apiKey
    };
    this.conversations.set(id, updatedConversation);
    return updatedConversation;
  }
}

export const storage = new MemStorage();
