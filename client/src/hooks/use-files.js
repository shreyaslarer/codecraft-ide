import { useState, useCallback } from 'react';
import { useToast } from './use-toast';
import { getFileIcon, getFileIconColor } from '../lib/utils';

// Mock file system for demo purposes
const mockFiles = [
  {
    id: 1,
    projectId: 1,
    name: "src",
    path: "src",
    content: "",
    language: "folder",
    isDirectory: true,
    parentId: null
  },
  {
    id: 2,
    projectId: 1,
    name: "public",
    path: "public",
    content: "",
    language: "folder",
    isDirectory: true,
    parentId: null
  },
  {
    id: 3,
    projectId: 1,
    name: "App.jsx",
    path: "src/App.jsx",
    content: `import React, { useState } from 'react';
import './App.css';

function App() {
  const [count, setCount] = useState(0);

  return (
    <div className="App">
      <header className="App-header">
        <h1>Welcome to CodeCraft IDE</h1>
        <p>This is a demo React application.</p>
        <button onClick={() => setCount(count + 1)}>
          Count: {count}
        </button>
      </header>
    </div>
  );
}

export default App;`,
    language: "javascript",
    isDirectory: false,
    parentId: 1
  },
  {
    id: 4,
    projectId: 1,
    name: "main.jsx",
    path: "src/main.jsx",
    content: `import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);`,
    language: "javascript",
    isDirectory: false,
    parentId: 1
  },
  {
    id: 5,
    projectId: 1,
    name: "index.css",
    path: "src/index.css",
    content: `body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
    'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
    sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

.App {
  text-align: center;
}

.App-header {
  background-color: #282c34;
  padding: 20px;
  color: white;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}`,
    language: "css",
    isDirectory: false,
    parentId: 1
  },
  {
    id: 6,
    projectId: 1,
    name: "index.html",
    path: "public/index.html",
    content: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>CodeCraft IDE</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>`,
    language: "html",
    isDirectory: false,
    parentId: 2
  },
  {
    id: 7,
    projectId: 1,
    name: "package.json",
    path: "package.json",
    content: `{
  "name": "codecraft-demo",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.3.2",
    "vite": "^5.4.19"
  }
}`,
    language: "json",
    isDirectory: false,
    parentId: null
  }
];

export function useFiles(projectId) {
  const [selectedFileId, setSelectedFileId] = useState(null);
  const [files, setFiles] = useState(mockFiles);
  const { toast } = useToast();

  const getFileContent = useCallback(async (fileId) => {
    const file = files.find(f => f.id === fileId);
    if (file) {
      return file;
    }
    return null;
  }, [files]);

  const saveFileContent = useCallback(async (fileId, content) => {
    setFiles(prev => prev.map(file => 
      file.id === fileId ? { ...file, content } : file
    ));
    
    toast({
      title: 'File Saved',
      description: 'File has been saved successfully.',
    });
    
    return true;
  }, [toast]);

  const getFilesByParent = useCallback((parentId) => {
    return files.filter(file => file.parentId === parentId);
  }, [files]);

  const createFile = useCallback((fileData) => {
    const newFile = {
      ...fileData,
      id: Math.max(...files.map(f => f.id)) + 1,
      projectId: projectId,
    };
    
    setFiles(prev => [...prev, newFile]);
    
    toast({
      title: 'File Created',
      description: `${newFile.name} has been created successfully.`,
    });
  }, [files, projectId, toast]);

  const updateFile = useCallback((fileId, updates) => {
    setFiles(prev => prev.map(file => 
      file.id === fileId ? { ...file, ...updates } : file
    ));
  }, []);

  const deleteFile = useCallback((fileId) => {
    setFiles(prev => prev.filter(file => file.id !== fileId));
    
    if (selectedFileId === fileId) {
      setSelectedFileId(null);
    }
    
    toast({
      title: 'File Deleted',
      description: 'File has been deleted successfully.',
    });
  }, [selectedFileId, toast]);

  return {
    files,
    selectedFileId,
    setSelectedFileId,
    isLoading: false,
    createFile,
    updateFile,
    deleteFile,
    getFileContent,
    saveFileContent,
    getFilesByParent,
    getFileIcon,
    getFileIconColor,
    isCreating: false,
    isUpdating: false,
    isDeleting: false,
  };
}