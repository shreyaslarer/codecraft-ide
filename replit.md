# AI-Powered IDE

## Overview

This is a modern, VS Code-inspired web-based IDE application with integrated AI capabilities. The application provides a comprehensive development environment with code editing, file management, AI-powered assistance, and terminal functionality.

## User Preferences

Preferred communication style: Simple, everyday language.

## Recent Changes (January 20, 2025)

✓ Added comprehensive settings modal with API key management for 5 providers
✓ Implemented keyboard shortcuts (Ctrl+Shift+P, Ctrl+P, Ctrl+,, Ctrl+`, Ctrl+B)
✓ Created file search functionality with fuzzy matching
✓ Added drag-and-drop file upload with progress tracking
✓ Implemented multiple theme support (dark/light) with localStorage persistence
✓ Added command palette for quick actions
✓ Enhanced security with local-only API key storage
✓ Added performance optimizations (lazy loading, debounced calls)
✓ Integrated 25+ AI models from OpenAI, Google, Anthropic, Perplexity, Mistral

## System Architecture

The application follows a full-stack architecture with a clear separation between client and server components:

- **Frontend**: React 19 with TypeScript, built using Vite
- **Backend**: Express.js server with TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **UI Framework**: Radix UI components with shadcn/ui styling
- **Code Editor**: Monaco Editor (VS Code's editor)
- **Layout**: Allotment for resizable panels

## Key Components

### Frontend Architecture

1. **IDE Layout Components**:
   - `IDELayout`: Main container orchestrating all panels
   - `ActivityBar`: Left-side navigation bar with VS Code-style icons
   - `FileExplorer`: Tree-view file browser with CRUD operations
   - `CodeEditor`: Monaco-based editor with multi-tab support
   - `AIChat`: Integrated AI assistant panel
   - `Terminal`: Command-line interface simulation
   - `TopNav`: Navigation bar with AI model selection

2. **State Management**:
   - React hooks for local state (useState, useRef)
   - React Query for server state management
   - Custom hooks for specific functionality (useFiles, useAI, etc.)

3. **UI System**:
   - Radix UI primitives for accessibility
   - Tailwind CSS with VS Code dark theme variables
   - shadcn/ui component library
   - Responsive design with mobile considerations

### Backend Architecture

1. **Server Structure**:
   - Express.js with TypeScript
   - RESTful API endpoints
   - Middleware for logging and error handling
   - Development integration with Vite

2. **Storage Layer**:
   - Drizzle ORM with PostgreSQL
   - In-memory storage implementation for development
   - Abstract storage interface for flexibility

3. **AI Service Integration**:
   - Multiple AI provider support (OpenAI, Google Gemini, Perplexity)
   - Unified interface for different models
   - API key management

### Database Schema

The application uses a relational database with the following entities:

- **Users**: Basic user authentication
- **Projects**: Development projects container
- **Files**: File system with hierarchical structure
- **AI Conversations**: Chat history with AI models

## Data Flow

1. **File Operations**:
   - Client requests file operations through REST API
   - Server processes requests using storage interface
   - Real-time updates via React Query invalidation

2. **AI Integration**:
   - User inputs sent to AI service layer
   - Backend routes requests to appropriate AI provider
   - Responses streamed back to frontend chat interface

3. **Code Editing**:
   - Monaco editor manages code state locally
   - Debounced saves to backend
   - Syntax highlighting and language support

## External Dependencies

### Core Technologies
- **React 19**: Latest React with modern hooks
- **TypeScript**: Type safety across the stack
- **Vite**: Fast development and build tooling
- **Express.js**: Backend web framework

### UI and Styling
- **Radix UI**: Unstyled, accessible UI primitives
- **Tailwind CSS**: Utility-first CSS framework
- **shadcn/ui**: Pre-built component library
- **Allotment**: Resizable panel system

### Development Tools
- **Monaco Editor**: VS Code's editor as a web component
- **Drizzle ORM**: Type-safe database toolkit
- **React Query**: Server state management
- **Wouter**: Lightweight routing

### AI Providers
- **OpenAI**: GPT models integration
- **Google Gemini**: Google's AI models
- **Perplexity**: Search-augmented AI responses

## Deployment Strategy

### Development Environment
- Vite dev server for frontend with HMR
- Express server with TypeScript compilation
- Database migrations with Drizzle Kit
- Replit-specific optimizations and debugging tools

### Production Build
- Vite builds optimized static assets
- esbuild bundles server code for Node.js
- Static files served by Express
- Database provisioning via environment variables

### Environment Configuration
- Development and production environment separation
- Database URL configuration
- AI API keys management
- Build and development scripts in package.json

The architecture prioritizes developer experience with fast development cycles, type safety, and modern tooling while maintaining flexibility for different deployment scenarios and AI provider integrations.