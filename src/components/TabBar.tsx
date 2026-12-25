import { CalendarDays, Dumbbell, Settings, Sun } from 'lucide-react';
import type { TabId } from '../types';

interface TabBarProps {
  activeTab: TabId;
  onChange: (tab: TabId) => void;
}

const TABS: { id: TabId; label: string; icon: typeof Sun }[] = [
  { id: 'today', label: 'היום', icon: Sun },
  { id: 'workouts', label: 'אימונים', icon: Dumbbell },
  { id: 'history', label: 'היסטוריה', icon: CalendarDays },
  { id: 'settings', label: 'הגדרות', icon: Settings },
];

export function TabBar({ activeTab, onChange }: TabBarProps) {
  return (
    <nav className="tab-bar ios-glass" aria-label="ניווט ראשי">
      <div className="tab-bar-inner">
        {TABS.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChange(id)}
              className="flex flex-col items-center justify-center gap-1 py-1.5"
              style={{
                color: active ? 'var(--text-primary)' : 'var(--text-tertiary)',
              }}
            >
              <Icon size={21} strokeWidth={active ? 2.3 : 1.7} />
              <span className="text-[11px] font-medium">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
