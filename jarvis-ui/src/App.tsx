import { useState, useEffect } from 'react';
import { MissMinutes3D } from './components/missminutes/MissMinutes3D';
import { SacredTimelineLogger } from './components/missminutes/SacredTimelineLogger';
import { SettingsModal } from './components/SettingsModal';
import { loadState, saveState, exportSacredTimelineJSON, exportSacredTimelineCSV } from './utils/storage';
import type { JarvisGlobalState, TimelineEvent } from './types';
import { sound } from './utils/audio';
import { X, Settings as SettingsIcon } from 'lucide-react';

export default function App() {
  const [state, setState] = useState<JarvisGlobalState>(loadState);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isLoggerOpen, setIsLoggerOpen] = useState(false);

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
    sound.playDialClick();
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
    <div
      className="relative w-full h-full min-h-screen overflow-hidden"
      style={{
        backgroundColor: '#120902',
        color: '#ffaa2b',
        fontFamily: "'Share Tech Mono', monospace",
      }}
    >
      {/* 1. PRIMARY EXPERIENCE: 3D INTERACTIVE MISS MINUTES (THREE.JS + GSAP) */}
      <MissMinutes3D
        onRequestOpenLogger={() => setIsLoggerOpen(true)}
        timelineEventCount={state.timelineEvents.length}
      />

      {/* 2. SACRED TIMELINE LOGGER & DATA VAULT DRAWER / MODAL OVERLAY */}
      {isLoggerOpen && (
        <div
          className="fixed inset-0 z-20 flex justify-center items-start overflow-y-auto"
          style={{
            backgroundColor: 'rgba(12, 6, 2, 0.88)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            padding: '16px 12px 64px 12px',
          }}
        >
          <div
            className="w-full max-w-xl tva-panel rounded-2xl p-4 sm:p-6 my-auto shadow-2xl relative"
            style={{
              backgroundColor: 'rgba(24, 12, 4, 0.94)',
              border: '1.5px solid rgba(255, 136, 0, 0.55)',
            }}
          >
            {/* Drawer Header Controls */}
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-orange-500/30">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg border border-orange-400/60 bg-orange-500/20 flex items-center justify-center font-bold text-orange-300 text-xs shadow-inner">
                  TVA
                </div>
                <div>
                  <h2 className="font-bold text-sm tracking-wider text-orange-200 uppercase tva-glow-text">
                    Sacred Timeline • Logger & Vault
                  </h2>
                  <p className="text-[10px] text-orange-400/80 uppercase tracking-widest">
                    30-Day Productivity Experiment
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsSettingsOpen(true)}
                  className="tva-btn rounded-xl p-2 text-orange-300 hover:text-white"
                  title="Audio & System Settings"
                >
                  <SettingsIcon size={16} />
                </button>
                <button
                  onClick={() => setIsLoggerOpen(false)}
                  className="tva-btn rounded-xl px-3 py-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-orange-200"
                  title="Return to 3D Interface"
                >
                  <X size={15} />
                  <span>Close</span>
                </button>
              </div>
            </div>

            {/* Sacred Timeline Content */}
            <SacredTimelineLogger
              events={state.timelineEvents}
              onAddEvent={handleAddTimelineEvent}
              onDeleteEvent={handleDeleteTimelineEvent}
              onExportJSON={handleExportJSON}
              onExportCSV={handleExportCSV}
              experimentStartDate={state.experimentStartDate}
            />
          </div>
        </div>
      )}

      {/* 3. SETTINGS MODAL */}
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
