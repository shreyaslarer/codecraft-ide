import { cn } from '@/lib/utils';

interface ActivityBarProps {
  activeView: string;
  onViewChange: (view: string) => void;
}

const ACTIVITY_ITEMS = [
  { id: 'explorer', icon: 'fas fa-folder-open', tooltip: 'Explorer' },
  { id: 'search', icon: 'fas fa-search', tooltip: 'Search' },
  { id: 'git', icon: 'fas fa-code-branch', tooltip: 'Source Control' },
  { id: 'debug', icon: 'fas fa-bug', tooltip: 'Debug' },
  { id: 'extensions', icon: 'fas fa-cube', tooltip: 'Extensions' },
];

export function ActivityBar({ activeView, onViewChange }: ActivityBarProps) {
  return (
    <div className="w-12 bg-[var(--vscode-sidebar)] border-r border-[var(--vscode-border)] flex flex-col">
      <div className="flex flex-col">
        {ACTIVITY_ITEMS.map((item) => (
          <button
            key={item.id}
            onClick={() => onViewChange(item.id)}
            className={cn(
              'h-12 w-12 flex items-center justify-center relative transition-colors duration-200',
              'hover:bg-[var(--vscode-hover)]',
              activeView === item.id 
                ? 'text-[var(--vscode-text)] bg-[var(--vscode-active)]' 
                : 'text-[var(--vscode-muted)]'
            )}
            title={item.tooltip}
          >
            <i className={cn(item.icon, 'text-sm')}></i>
            {activeView === item.id && (
              <div className="absolute left-0 top-0 w-0.5 h-full bg-[var(--vscode-blue)]"></div>
            )}
          </button>
        ))}
      </div>
      
      <div className="flex-1"></div>
      
      <div className="flex flex-col">
        <button
          className="h-12 w-12 flex items-center justify-center text-[var(--vscode-muted)] hover:bg-[var(--vscode-hover)] hover:text-[var(--vscode-text)] transition-colors duration-200"
          title="Settings"
        >
          <i className="fas fa-cog text-sm"></i>
        </button>
      </div>
    </div>
  );
}
