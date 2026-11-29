import { useState, useEffect } from 'react';
import { MissMinutes3D, type CharacterState } from './components/missminutes/MissMinutes3D';
import { Daily24HourCycle } from './components/missminutes/Daily24HourCycle';
import { TemporalTimer } from './components/missminutes/TemporalTimer';
import { DataVault } from './components/missminutes/DataVault';
import { loadState, saveState, exportSacredTimelineJSON, exportSacredTimelineCSV } from './utils/storage';
import type { JarvisGlobalState, TimelineEvent, TimelineCategory } from './types';
import { sound } from './utils/audio';

type ActiveTab = 'cycle' | 'timer' | 'mascot' | 'vault';

export default function App() {
  const [state, setState] = useState<JarvisGlobalState>(loadState);
  const [activeTab, setActiveTab] = useState<ActiveTab>('cycle');
  const [forcedState, setForcedState] = useState<CharacterState | undefined>(undefined);
  const [forcedSpeech, setForcedSpeech] = useState<string | undefined>(undefined);
  const [nowMs] = useState(() => Date.now());

  // Sync to localStorage
  useEffect(() => {
    saveState(state);
  }, [state]);

  // Sync audio enabled setting
  useEffect(() => {
    sound.setSoundEnabled(state.settings.soundEnabled);
  }, [state.settings.soundEnabled]);

  // Calculate Day X of 30
  const startMs = new Date(state.experimentStartDate).getTime();
  const dayNumber = Math.max(1, Math.min(30, Math.floor((nowMs - startMs) / 86400000) + 1));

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

    // Trigger Miss Minutes celebratory reaction
    setForcedState('wave');
    setForcedSpeech('"Hot dog! Another block logged on your 24-hour timeline, sugar!"');
    sound.playDialClick(1400);
  };

  const handleDeleteTimelineEvent = (id: string) => {
    setState((prev) => ({
      ...prev,
      timelineEvents: prev.timelineEvents.filter((e) => e.id !== id),
    }));
  };

  // When timer completes a focus block
  const handleSessionComplete = (durationMinutes: number, title: string, category: TimelineCategory) => {
    const now = new Date();
    const endMinutes = now.getHours() * 60 + now.getMinutes();
    const startMinutes = (endMinutes - durationMinutes + 1440) % 1440;

    const formatMins = (m: number) => {
      const hrs = Math.floor(m / 60);
      const mins = m % 60;
      const period = hrs >= 12 ? 'PM' : 'AM';
      const displayHrs = hrs % 12 === 0 ? 12 : hrs % 12;
      return `${displayHrs}:${String(mins).padStart(2, '0')} ${period}`;
    };

    handleAddTimelineEvent({
      title: title.trim() || 'Focus Block',
      category,
      durationMinutes,
      startTime: formatMins(startMinutes),
      endTime: formatMins(endMinutes),
      energyRating: 5,
      dayNumber,
    });

    setForcedState('spin');
    setForcedSpeech('"Ding-dong! That\'s a wrap on this focus block! Saved right to your 24-hour cycle!"');
  };

  const handleExportJSON = () => {
    exportSacredTimelineJSON(state);
    setForcedSpeech('"Clay for the bricks! JSON archive successfully downloaded, sugar!"');
  };

  const handleExportCSV = () => {
    exportSacredTimelineCSV(state);
    setForcedSpeech('"Sacred Timeline CSV spreadsheet exported and ready for analysis!"');
  };

  const handleSwitchTab = (tab: ActiveTab) => {
    setActiveTab(tab);
    sound.playDialClick(1200);

    if (tab === 'cycle') {
      setForcedState('wander');
      setForcedSpeech(`"Day ${dayNumber} of our 30-day run! Let's account for every hour of today!"`);
    } else if (tab === 'timer') {
      setForcedSpeech('"Watch the clock hands tick, sugar! No branchin\' off!"');
    } else if (tab === 'mascot') {
      setForcedState('wander');
      setForcedSpeech('"Welcome to the interactive stage, Variant! Drag, poke, or let me wander!"');
    } else if (tab === 'vault') {
      setForcedSpeech('"The Sherlock Holmes Vault! Everything you need to analyze your 30-day habits!"');
    }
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
      {/* 1. LIVING 3D MISS MINUTES MASCOT (THREE.JS + GSAP) */}
      <MissMinutes3D
        hideHeader={true}
        hideControlDeck={activeTab !== 'mascot'}
        forcedState={forcedState}
        forcedSpeech={forcedSpeech}
      />

      {/* 2. TOP UNIFIED TVA COMMAND DECK & NAVIGATION */}
      <header className="fixed top-0 left-0 right-0 z-20 p-2.5 sm:p-4 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        {/* Left: TVA Identity */}
        <div className="tva-panel rounded-xl px-3.5 py-2 flex items-center gap-2.5 pointer-events-auto">
          <div className="w-7 h-7 rounded-lg border border-orange-400/60 bg-orange-500/20 flex items-center justify-center font-bold text-orange-300 text-xs shadow-inner">
            TVA
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="font-bold text-xs sm:text-sm tracking-wider text-orange-200 uppercase tva-glow-text">
                Miss Minutes
              </h1>
              <span className="w-1.5 h-1.5 rounded-full bg-orange-400 animate-ping" />
            </div>
            <p className="text-[10px] text-orange-400/80 uppercase tracking-widest">
              Day {dayNumber}/30 • 24h Cycle
            </p>
          </div>
        </div>

        {/* Center: Module Navigation Switcher */}
        <nav className="tva-panel rounded-xl p-1 flex items-center gap-1 pointer-events-auto overflow-x-auto max-w-full">
          <button
            onClick={() => handleSwitchTab('cycle')}
            className={`tva-btn px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 ${
              activeTab === 'cycle' ? 'active text-white' : 'text-orange-300/80 hover:text-white'
            }`}
          >
            <span>⏱ 24h Cycle</span>
            <span className="bg-orange-500/30 border border-orange-400/40 px-1 rounded text-[10px]">
              {state.timelineEvents.length}
            </span>
          </button>

          <button
            onClick={() => handleSwitchTab('timer')}
            className={`tva-btn px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 ${
              activeTab === 'timer' ? 'active text-white' : 'text-orange-300/80 hover:text-white'
            }`}
          >
            <span>⏲ Focus Timer</span>
          </button>

          <button
            onClick={() => handleSwitchTab('mascot')}
            className={`tva-btn px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
              activeTab === 'mascot' ? 'active text-white' : 'text-orange-300/80 hover:text-white'
            }`}
          >
            <span>✦ 3D Mascot</span>
          </button>

          <button
            onClick={() => handleSwitchTab('vault')}
            className={`tva-btn px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 ${
              activeTab === 'vault' ? 'active text-white' : 'text-orange-300/80 hover:text-white'
            }`}
          >
            <span>💾 Data Vault</span>
          </button>
        </nav>

        {/* Right: Telemetry Variance */}
        <div className="tva-panel rounded-xl px-3 py-1.5 hidden lg:flex items-center gap-3 text-xs pointer-events-auto">
          <div>
            <span className="text-orange-500/80 block text-[9px]">TIMELINE VARIANCE</span>
            <span className="text-orange-200 font-bold">0.00% [STABLE]</span>
          </div>
        </div>
      </header>

      {/* 3. ACTIVE DASHBOARD VIEWS (FLOATING TVA GLASS PANELS) */}
      {activeTab !== 'mascot' && (
        <div
          className="fixed inset-0 z-10 flex justify-center items-start overflow-y-auto pointer-events-auto"
          style={{
            padding: '76px 12px 32px 12px',
            backgroundColor: 'rgba(18, 9, 2, 0.55)',
            backdropFilter: 'blur(4px)',
            WebkitBackdropFilter: 'blur(4px)',
          }}
        >
          <div className="w-full max-w-xl my-auto animate-in fade-in zoom-in-95 duration-200">
            {activeTab === 'cycle' && (
              <Daily24HourCycle
                events={state.timelineEvents}
                onAddEvent={handleAddTimelineEvent}
                onDeleteEvent={handleDeleteTimelineEvent}
                experimentStartDate={state.experimentStartDate}
                onOpenTimer={() => handleSwitchTab('timer')}
              />
            )}

            {activeTab === 'timer' && (
              <TemporalTimer
                onSessionComplete={handleSessionComplete}
                onTimerStart={() => setForcedState('idle')}
              />
            )}

            {activeTab === 'vault' && (
              <DataVault
                events={state.timelineEvents}
                onExportJSON={handleExportJSON}
                onExportCSV={handleExportCSV}
                experimentStartDate={state.experimentStartDate}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
