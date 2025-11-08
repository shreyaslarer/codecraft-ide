# CodeCraft - Clean React + Tailwind IDE

A clean, simplified version of the AI-powered IDE built with React and Tailwind CSS.

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## ✨ What's Included

### 🎨 **Clean Tech Stack**
- **React 18** - Modern React with hooks
- **Tailwind CSS** - Utility-first styling
- **Vite** - Fast development and build tool
- **Lucide React** - Beautiful icons
- **Radix UI** - Accessible UI primitives

### 💻 **IDE Features**
- **VS Code-like Interface** - Professional dark theme
- **Monaco Code Editor** - Full-featured code editing
- **File Explorer** - Tree view with mock file system
- **Resizable Panels** - Drag to resize any panel
- **AI Chat Interface** - Demo AI assistant (mock responses)
- **Terminal** - Built-in command line interface
- **Multi-tab Editor** - Open multiple files

### ⌨️ **Keyboard Shortcuts**
- `Ctrl+Shift+P` - Command Palette
- `Ctrl+P` - File Search
- `Ctrl+,` - Settings
- `Ctrl+`` - Toggle Terminal
- `Ctrl+B` - Toggle Sidebar
- `Ctrl+S` - Save File

## 📁 Project Structure

```
CodeCraft/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── IDE/           # Main IDE components
│   │   │   └── ui/            # Reusable UI components
│   │   ├── hooks/             # Custom React hooks
│   │   ├── lib/               # Utility functions
│   │   ├── pages/             # Application pages
│   │   ├── types/             # Constants and configurations
│   │   ├── App.jsx            # Main app component
│   │   ├── main.jsx           # Entry point
│   │   └── index.css          # Global styles
│   └── index.html             # HTML template
├── package.json               # Dependencies
├── vite.config.js             # Vite configuration
├── tailwind.config.js         # Tailwind configuration
└── postcss.config.js          # PostCSS configuration
```

## 🎯 Key Components

### IDE Components
- **IDELayout** - Main layout orchestrator
- **ActivityBar** - Left sidebar navigation
- **FileExplorer** - File tree with mock data
- **CodeEditor** - Monaco editor with syntax highlighting
- **AIChat** - AI assistant interface (demo mode)
- **Terminal** - Command line interface
- **TopNav** - Navigation bar

### Advanced Features
- **CommandPalette** - Quick action launcher
- **FileSearch** - Fuzzy file finder
- **SettingsModal** - Configuration management
- **FileUpload** - Drag & drop file handling
- **ThemeProvider** - Theme management

## 🛠️ Customization

### Adding Real AI Integration
To connect real AI services, update `hooks/use-ai.js`:

```javascript
// Replace mock responses with real API calls
const response = await fetch('https://api.openai.com/v1/chat/completions', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${apiKey}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    model: 'gpt-4',
    messages: messages,
  }),
});
```

### Adding Backend
To add a backend server:
1. Create a `server/` folder
2. Add Express.js routes
3. Update `hooks/use-files.js` to use real API calls
4. Configure database integration

### Styling
- Modify `tailwind.config.js` for custom themes
- Update CSS variables in `index.css`
- Add new UI components in `components/ui/`

## 🎨 Themes

The IDE uses a VS Code-inspired dark theme with CSS variables:
- Professional dark color scheme
- Consistent spacing and typography
- Smooth animations and transitions
- Responsive design

## 📦 Dependencies

### Core
- `react` - UI library
- `react-dom` - React DOM renderer
- `@tanstack/react-query` - State management
- `wouter` - Lightweight routing

### UI & Styling
- `tailwindcss` - CSS framework
- `@radix-ui/*` - UI primitives
- `lucide-react` - Icons
- `class-variance-authority` - Component variants
- `clsx` & `tailwind-merge` - Utility functions

### IDE Features
- `@monaco-editor/react` - Code editor
- `allotment` - Resizable panels
- `react-dropzone` - File upload

## 🚀 Development

### Available Scripts
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

### Development Server
- Runs on `http://localhost:3000`
- Hot module replacement enabled
- Auto-opens in browser

## 🎯 What Was Removed

From the original TypeScript version, I removed:
- ❌ All TypeScript files and configurations
- ❌ Server-side code (Express.js backend)
- ❌ Database integration (Drizzle ORM)
- ❌ Real AI API integrations
- ❌ Unused UI components
- ❌ Complex build configurations
- ❌ Replit-specific code

## ✅ What Remains

Clean, focused React + Tailwind application with:
- ✅ Full IDE interface and UX
- ✅ Mock file system for demo
- ✅ Demo AI chat responses
- ✅ All keyboard shortcuts
- ✅ Resizable panels
- ✅ Professional styling
- ✅ Modern React patterns

## 🎉 Ready to Use

This is now a clean, lightweight React + Tailwind CSS application that demonstrates a professional IDE interface without the complexity of backend services or TypeScript configurations.

Perfect for:
- Learning React and Tailwind CSS
- Building upon for your own IDE
- Demonstrating UI/UX concepts
- Rapid prototyping

**Start coding with `npm run dev`!** 🚀