import { createContext, useContext, useEffect, useState } from 'react';

type Theme = 'dark' | 'light';

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

interface ThemeProviderProps {
  children: React.ReactNode;
  defaultTheme?: Theme;
}

export function ThemeProvider({ children, defaultTheme = 'dark' }: ThemeProviderProps) {
  const [theme, setThemeState] = useState<Theme>(() => {
    // Check localStorage first, then default
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('ide-theme') as Theme;
      return stored || defaultTheme;
    }
    return defaultTheme;
  });

  useEffect(() => {
    const root = document.documentElement;
    
    // Remove both classes first
    root.classList.remove('light', 'dark');
    
    // Add the current theme class
    root.classList.add(theme);
    
    // Update CSS variables based on theme
    if (theme === 'light') {
      root.style.setProperty('--vscode-bg', 'hsl(0, 0%, 100%)');
      root.style.setProperty('--vscode-sidebar', 'hsl(0, 0%, 96%)');
      root.style.setProperty('--vscode-border', 'hsl(0, 0%, 85%)');
      root.style.setProperty('--vscode-hover', 'hsl(0, 0%, 90%)');
      root.style.setProperty('--vscode-text', 'hsl(0, 0%, 20%)');
      root.style.setProperty('--vscode-muted', 'hsl(0, 0%, 45%)');
      root.style.setProperty('--vscode-panel', 'hsl(0, 0%, 93%)');
      root.style.setProperty('--vscode-active', 'hsl(0, 0%, 88%)');
      root.style.setProperty('--vscode-selection', 'hsl(207, 90%, 54%, 0.2)');
    } else {
      root.style.setProperty('--vscode-bg', 'hsl(0, 0%, 11.8%)');
      root.style.setProperty('--vscode-sidebar', 'hsl(0, 0%, 14.5%)');
      root.style.setProperty('--vscode-border', 'hsl(0, 0%, 23.5%)');
      root.style.setProperty('--vscode-hover', 'hsl(0, 0%, 17.6%)');
      root.style.setProperty('--vscode-text', 'hsl(0, 0%, 80%)');
      root.style.setProperty('--vscode-muted', 'hsl(0, 0%, 58.8%)');
      root.style.setProperty('--vscode-panel', 'hsl(0, 0%, 17.6%)');
      root.style.setProperty('--vscode-active', 'hsl(0, 0%, 21.6%)');
      root.style.setProperty('--vscode-selection', 'hsl(207, 90%, 54%, 0.3)');
    }
    
    // Store in localStorage
    localStorage.setItem('ide-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setThemeState(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}