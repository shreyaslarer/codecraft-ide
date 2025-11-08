import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

// File utility functions
export function getFileExtension(fileName) {
  return fileName.split('.').pop()?.toLowerCase() || '';
}

export function getFileLanguage(fileName) {
  const extension = getFileExtension(fileName);
  const languageMap = {
    js: 'javascript',
    jsx: 'javascript',
    ts: 'typescript',
    tsx: 'typescript',
    css: 'css',
    scss: 'scss',
    sass: 'sass',
    html: 'html',
    json: 'json',
    md: 'markdown',
    py: 'python',
    java: 'java',
    xml: 'xml',
    svg: 'xml',
  };
  return languageMap[extension] || 'plaintext';
}

export function getFileIcon(fileName, isDirectory = false) {
  if (isDirectory) {
    return 'folder';
  }
  
  const extension = getFileExtension(fileName);
  const iconMap = {
    js: 'file-code',
    jsx: 'file-code',
    ts: 'file-code',
    tsx: 'file-code',
    css: 'file-code',
    scss: 'file-code',
    sass: 'file-code',
    html: 'file-code',
    json: 'file-code',
    md: 'file-text',
    py: 'file-code',
    java: 'file-code',
    xml: 'file-code',
    svg: 'image',
    png: 'image',
    jpg: 'image',
    jpeg: 'image',
    gif: 'image',
  };
  return iconMap[extension] || 'file';
}

export function getFileIconColor(fileName, isDirectory = false) {
  if (isDirectory) {
    return 'text-yellow-500';
  }
  
  const extension = getFileExtension(fileName);
  const colorMap = {
    js: 'text-yellow-400',
    jsx: 'text-yellow-400',
    ts: 'text-blue-400',
    tsx: 'text-blue-400',
    css: 'text-blue-400',
    scss: 'text-blue-400',
    sass: 'text-blue-400',
    html: 'text-orange-400',
    json: 'text-green-400',
    md: 'text-blue-300',
    py: 'text-green-400',
    java: 'text-orange-600',
    xml: 'text-gray-400',
    svg: 'text-gray-400',
    png: 'text-gray-400',
    jpg: 'text-gray-400',
    jpeg: 'text-gray-400',
    gif: 'text-gray-400',
  };
  return colorMap[extension] || 'text-gray-400';
}

// Time formatting
export function formatTime(timestamp) {
  return new Date(timestamp).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

// Local storage helpers
export function getFromStorage(key, defaultValue = null) {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : defaultValue;
  } catch {
    return defaultValue;
  }
}

export function setToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error('Failed to save to localStorage:', error);
  }
}

// Debounce function
export function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

// Copy to clipboard
export function copyToClipboard(text) {
  if (navigator.clipboard) {
    return navigator.clipboard.writeText(text);
  } else {
    // Fallback for older browsers
    const textArea = document.createElement('textarea');
    textArea.value = text;
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    try {
      document.execCommand('copy');
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
    document.body.removeChild(textArea);
  }
}

// Fuzzy search function
export function fuzzySearch(items, query, getSearchText) {
  if (!query) return items;
  
  const searchQuery = query.toLowerCase();
  
  return items
    .map(item => {
      const text = getSearchText ? getSearchText(item) : item.toString();
      const searchText = text.toLowerCase();
      
      // Exact match gets highest score
      if (searchText === searchQuery) {
        return { item, score: 1000 };
      }
      
      // Starts with query gets high score
      if (searchText.startsWith(searchQuery)) {
        return { item, score: 900 };
      }
      
      // Contains query gets medium score
      if (searchText.includes(searchQuery)) {
        return { item, score: 500 };
      }
      
      // Fuzzy match gets lower score
      let score = 0;
      let queryIndex = 0;
      
      for (let i = 0; i < searchText.length && queryIndex < searchQuery.length; i++) {
        if (searchText[i] === searchQuery[queryIndex]) {
          score += 1;
          queryIndex++;
        }
      }
      
      if (queryIndex === searchQuery.length) {
        return { item, score: score * 10 };
      }
      
      return null;
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)
    .map(result => result.item);
}