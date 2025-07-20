import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { aiService } from "./services/ai";
import { insertFileSchema, insertAIConversationSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Projects
  app.get("/api/projects", async (req, res) => {
    try {
      const projects = await storage.getProjectsByUserId(1); // Default user
      res.json(projects);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch projects" });
    }
  });

  app.get("/api/projects/:id", async (req, res) => {
    try {
      const project = await storage.getProject(parseInt(req.params.id));
      if (!project) {
        return res.status(404).json({ error: "Project not found" });
      }
      res.json(project);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch project" });
    }
  });

  // Files
  app.get("/api/projects/:projectId/files", async (req, res) => {
    try {
      const files = await storage.getFilesByProjectId(parseInt(req.params.projectId));
      res.json(files);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch files" });
    }
  });

  app.get("/api/files/:id", async (req, res) => {
    try {
      const file = await storage.getFile(parseInt(req.params.id));
      if (!file) {
        return res.status(404).json({ error: "File not found" });
      }
      res.json(file);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch file" });
    }
  });

  app.post("/api/projects/:projectId/files", async (req, res) => {
    try {
      const projectId = parseInt(req.params.projectId);
      const fileData = { ...req.body, projectId };
      const validatedData = insertFileSchema.parse(fileData);
      const file = await storage.createFile(validatedData);
      res.json(file);
    } catch (error) {
      res.status(400).json({ error: "Failed to create file" });
    }
  });

  app.put("/api/files/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updates = insertFileSchema.partial().parse(req.body);
      const file = await storage.updateFile(id, updates);
      res.json(file);
    } catch (error) {
      res.status(400).json({ error: "Failed to update file" });
    }
  });

  app.delete("/api/files/:id", async (req, res) => {
    try {
      await storage.deleteFile(parseInt(req.params.id));
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete file" });
    }
  });

  // AI Chat
  app.post("/api/ai/chat", async (req, res) => {
    try {
      const { messages, model, apiKey } = req.body;
      
      if (!messages || !model) {
        return res.status(400).json({ error: "Messages and model are required" });
      }

      const response = await aiService.sendMessage(messages, model, apiKey);
      res.json(response);
    } catch (error) {
      res.status(500).json({ 
        error: error instanceof Error ? error.message : "AI service error" 
      });
    }
  });

  app.post("/api/ai/analyze", async (req, res) => {
    try {
      const { code, language, model, apiKey } = req.body;
      
      if (!code || !language || !model) {
        return res.status(400).json({ error: "Code, language, and model are required" });
      }

      const response = await aiService.analyzeCode(code, language, model, apiKey);
      res.json(response);
    } catch (error) {
      res.status(500).json({ 
        error: error instanceof Error ? error.message : "Code analysis failed" 
      });
    }
  });

  app.post("/api/ai/explain", async (req, res) => {
    try {
      const { code, language, model, apiKey } = req.body;
      
      if (!code || !language || !model) {
        return res.status(400).json({ error: "Code, language, and model are required" });
      }

      const response = await aiService.explainCode(code, language, model, apiKey);
      res.json(response);
    } catch (error) {
      res.status(500).json({ 
        error: error instanceof Error ? error.message : "Code explanation failed" 
      });
    }
  });

  app.post("/api/ai/refactor", async (req, res) => {
    try {
      const { code, language, model, apiKey } = req.body;
      
      if (!code || !language || !model) {
        return res.status(400).json({ error: "Code, language, and model are required" });
      }

      const response = await aiService.refactorCode(code, language, model, apiKey);
      res.json(response);
    } catch (error) {
      res.status(500).json({ 
        error: error instanceof Error ? error.message : "Code refactoring failed" 
      });
    }
  });

  // AI Conversations
  app.get("/api/projects/:projectId/conversations", async (req, res) => {
    try {
      const conversations = await storage.getConversationsByProjectId(parseInt(req.params.projectId));
      res.json(conversations);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch conversations" });
    }
  });

  app.post("/api/projects/:projectId/conversations", async (req, res) => {
    try {
      const projectId = parseInt(req.params.projectId);
      const conversationData = { ...req.body, projectId };
      const validatedData = insertAIConversationSchema.parse(conversationData);
      const conversation = await storage.createConversation(validatedData);
      res.json(conversation);
    } catch (error) {
      res.status(400).json({ error: "Failed to create conversation" });
    }
  });

  app.put("/api/conversations/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updates = insertAIConversationSchema.partial().parse(req.body);
      const conversation = await storage.updateConversation(id, updates);
      res.json(conversation);
    } catch (error) {
      res.status(400).json({ error: "Failed to update conversation" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
