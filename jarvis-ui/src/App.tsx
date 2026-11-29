import { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { SettingsModal } from './components/SettingsModal';
import { SacredTimelineLogger } from './components/missminutes/SacredTimelineLogger';
import { loadState, saveState, exportSacredTimelineJSON, exportSacredTimelineCSV } from './utils/storage';
import type { JarvisGlobalState, TimelineEvent } from './types';
import { sound } from './utils/audio';

export default function App() {
  const [state, setState] = useState<JarvisGlobalState>(loadState);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Sync to localStorage
  useEffect(() => {
    saveState(state);
  }, [state]);

  // Sync audio enabled setting
  useEffect(() => {
    sound.setSoundEnabled(state.settings.soundEnabled);
  }, [state.settings.soundEnabled]);

  // Sacred Timeline Data Operations
  const handleAddTimelineEvent = (eventData: Omit<TimelineEvent, 'id' | 'timestamp'>) => {
    const newEvent: TimelineEvent = {
      ...eventData,
      id: `evt-${Date.now()}`,
      timestamp: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      timelineEvents: [newEvent, ...prev.timelineEvents],
    }));
  };

  const handleDeleteTimelineEvent = (id: string) => {
    setState((prev) => ({
      ...prev,
      timelineEvents: prev.timelineEvents.filter((e) => e.id !== id),
    }));
  };

  const handleExportJSON = () => {
    exportSacredTimelineJSON(state);
  };

  const handleExportCSV = () => {
    exportSacredTimelineCSV(state);
  };

  return (
    <div className="app-viewport">
      {/* Top Header */}
      <Header
        title="Miss Minutes"
        onOpenSettings={() => setIsSettingsOpen(true)}
        showBack={false}
      />

      {/* SOLE INTERFACE: MISS MINUTES SACRED TIMELINE LOGGER */}
      <main style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <SacredTimelineLogger
          events={state.timelineEvents}
          onAddEvent={handleAddTimelineEvent}
          onDeleteEvent={handleDeleteTimelineEvent}
          onExportJSON={handleExportJSON}
          onExportCSV={handleExportCSV}
          experimentStartDate={state.experimentStartDate}
        />
      </main>

      {/* Settings Modal (Audio, Strictness) */}
      <SettingsModal
        isOpen={isSettingsOpen}
        settings={state.settings}
        onClose={() => setIsSettingsOpen(false)}
        onUpdateSettings={(newSettings) =>
          setState((prev) => ({ ...prev, settings: { ...prev.settings, ...newSettings } }))
        }
        onResetDefaults={() => {
          setState((prev) => ({ ...prev, timelineEvents: [] }));
        }}
      />
    </div>
  );
}
