import { cn } from '../../lib/utils';
import { FolderOpen, Search, GitBranch, Bug, Package, Settings } from 'lucide-react';

// Activity items with Lucide React icons
const ACTIVITY_ITEMS = [
  { id: 'explorer', icon: FolderOpen, tooltip: 'Explorer' },
  { id: 'search', icon: Search, tooltip: 'Search' },
  { id: 'git', icon: GitBranch, tooltip: 'Source Control' },
  { id: 'debug', icon: Bug, tooltip: 'Debug' },
  { id: 'extensions', icon: Package, tooltip: 'Extensions' },
];

export function ActivityBar({ activeView, onViewChange }) {
  return (
    <div className="w-12 bg-[var(--bg-sidebar)] border-r border-[var(--accent-border)] flex flex-col min-h-full">
      <div className="flex flex-col pt-2">
        {ACTIVITY_ITEMS.map((item) => {
          const IconComponent = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={cn(
                'h-12 w-12 flex items-center justify-center relative',
                'hover:bg-[var(--bg-hover)]',
                isActive && 'before:absolute before:left-0 before:top-0 before:w-0.5 before:h-full before:bg-[var(--accent-primary)]',
                isActive ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'
              )}
              title={item.tooltip}
            >
              <IconComponent className="w-5 h-5" />
            </button>
          );
        })}
      </div>

      <div className="flex-1" />
      
      <div className="flex flex-col pb-2">
        <button
          className="h-12 w-12 flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
          title="Settings"
        >
          <Settings className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}