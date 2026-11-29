import React from 'react';
import { Compass, Moon, Target, BarChart3 } from 'lucide-react';
import { sound } from '../utils/audio';

export type ActiveTab = 'core' | 'circadian' | 'tasks' | 'analytics';

interface NavigationProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
}

export const Navigation: React.FC<NavigationProps> = ({ activeTab, onTabChange }) => {
  const tabs: { id: ActiveTab; label: string; icon: React.ReactNode }[] = [
    { id: 'core', label: 'Core', icon: <Compass size={15} /> },
    { id: 'circadian', label: 'Circadian', icon: <Moon size={15} /> },
    { id: 'tasks', label: 'Prioritizer', icon: <Target size={15} /> },
    { id: 'analytics', label: 'Analytics', icon: <BarChart3 size={15} /> },
  ];

  return (
    <nav
      style={{
        position: 'fixed',
        bottom: '22px',
        left: '50%',
        transform: 'translateX(-50%)',
        width: 'calc(100% - 32px)',
        maxWidth: '390px',
        backgroundColor: 'rgba(244, 241, 234, 0.94)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        padding: '5px',
        borderRadius: '999px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '4px',
        boxShadow: '0 8px 30px rgba(35, 50, 40, 0.12), 0 2px 6px rgba(35, 50, 40, 0.04)',
        border: '1px solid rgba(255, 255, 255, 0.8)',
        zIndex: 50,
      }}
    >
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => {
              onTabChange(tab.id);
              sound.playDialClick(1350);
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              padding: '8px 10px',
              borderRadius: '999px',
              border: 'none',
              backgroundColor: isActive ? 'var(--accent-slate)' : 'transparent',
              color: isActive ? '#FFFFFF' : 'var(--text-secondary)',
              fontSize: '11px',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
              flex: 1,
            }}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
