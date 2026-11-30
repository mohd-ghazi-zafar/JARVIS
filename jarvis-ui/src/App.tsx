import { useState, useEffect } from 'react';
import { MissMinutes3D, type CharacterState } from './components/missminutes/MissMinutes3D';
import { Daily24HourCycle } from './components/missminutes/Daily24HourCycle';
import { TemporalTimer } from './components/missminutes/TemporalTimer';
import { DataVault } from './components/missminutes/DataVault';
import { loadState, saveState, exportSacredTimelineJSON, exportSacredTimelineCSV } from './utils/storage';
import type { JarvisGlobalState, TimelineEvent, TimelineCategory } from './types';
import { sound } from './utils/audio';

type ActiveTab = 'cycle' | 'timer' | 'vault';

const VOICELINES = [
  '"For all time. Always. Log your day on the timeline, sugar!"',
  '"Hey y\'all! Welcome to the Time Variance Authority!"',
  '"Tick-tock, Variant! Don\'t let those hours slip away!"',
  '"Hot dog! Another clean block recorded for the Sacred Timeline!"',
  '"Everything\'s runnin\' smooth as clockwork today!"',
];

export default function App() {
  const [state, setState] = useState<JarvisGlobalState>(loadState);
  const [activeTab, setActiveTab] = useState<ActiveTab>('cycle');
  const [forcedState, setForcedState] = useState<CharacterState>('idle');
  const [forcedSpeech, setForcedSpeech] = useState<string>(
    '"For all time. Always. Log your day on the timeline, sugar!"'
  );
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
    setForcedSpeech('"Hot dog! Another block committed to the Sacred Timeline, sugar!"');
    sound.playDialClick(1400);

    setTimeout(() => {
      setForcedState('idle');
    }, 3200);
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
    setForcedSpeech('"Ding-dong! That\'s a wrap on this focus block! Saved to your timeline!"');
    setTimeout(() => setForcedState('idle'), 3500);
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
      setForcedState('idle');
      setForcedSpeech(`"Day ${dayNumber} of our 30-day run! Let's account for every hour, sugar!"`);
    } else if (tab === 'timer') {
      setForcedSpeech('"Watch the clock hands tick! No branchin\' off now!"');
    } else if (tab === 'vault') {
      setForcedSpeech('"The Sherlock Holmes Vault! Everything you need to analyze your habits!"');
    }
  };

  const handleMascotPoke = () => {
    setForcedState('wave');
    const randomLine = VOICELINES[Math.floor(Math.random() * VOICELINES.length)];
    setForcedSpeech(randomLine);
    sound.playDialClick(1400);
    setTimeout(() => setForcedState('idle'), 3000);
  };

  return (
    <div className="soft-cockpit">
      {/* Subtle Ambient Vignette */}
      <div className="crt-overlay" />

      {/* 1. TOP MINIMALIST HEADER */}
      <header className="soft-top-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span
            style={{
              fontSize: '13px',
              fontWeight: 600,
              color: '#f5f2eb',
              letterSpacing: '0.2px',
            }}
          >
            Miss Minutes
          </span>
          <span
            style={{
              fontSize: '11px',
              color: '#a3998e',
            }}
          >
            Day {dayNumber}/30
          </span>
        </div>

        {/* Minimal Tab Switcher (Zero Clutter) */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <button
            onClick={() => handleSwitchTab('cycle')}
            className={`text-xs transition-colors cursor-pointer ${
              activeTab === 'cycle' ? 'text-amber-400 font-semibold' : 'text-stone-400 hover:text-stone-200'
            }`}
          >
            24h Cycle
          </button>
          <button
            onClick={() => handleSwitchTab('timer')}
            className={`text-xs transition-colors cursor-pointer ${
              activeTab === 'timer' ? 'text-amber-400 font-semibold' : 'text-stone-400 hover:text-stone-200'
            }`}
          >
            Timer
          </button>
          <button
            onClick={() => handleSwitchTab('vault')}
            className={`text-xs transition-colors cursor-pointer ${
              activeTab === 'vault' ? 'text-amber-400 font-semibold' : 'text-stone-400 hover:text-stone-200'
            }`}
          >
            Vault
          </button>
        </div>
      </header>

      {/* 2. LIVING 3D MISS MINUTES MASCOT (SMOOTH FLOATING STAGE) */}
      <div
        className="soft-mascot-viewport"
        onClick={handleMascotPoke}
        title="Tap Miss Minutes to interact"
      >
        {/* 3D WebGL Canvas Layer (Zero pointer interception) */}
        <div style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
          <MissMinutes3D
            compact={true}
            size="100%"
            forcedState={forcedState}
            forcedSpeech={forcedSpeech}
            hideControlDeck={true}
            hideHeader={true}
          />
        </div>

        {/* Soft Frosted Glass Dialogue Chip */}
        <div className="soft-dialogue-chip">
          <span style={{ color: '#fbbf24', fontWeight: 600, marginRight: '6px', fontStyle: 'normal' }}>
            Miss Minutes:
          </span>
          <span>{forcedSpeech}</span>
        </div>
      </div>

      {/* 3. MAIN SMOOTH DECK (ZERO PAGE-SCROLL) */}
      <main className="soft-main-deck">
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
          <div
            style={{
              flex: 1,
              minHeight: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <TemporalTimer
              onSessionComplete={handleSessionComplete}
              onTimerStart={() => setForcedState('idle')}
            />
          </div>
        )}

        {activeTab === 'vault' && (
          <div
            style={{
              flex: 1,
              minHeight: 0,
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <DataVault
              events={state.timelineEvents}
              onExportJSON={handleExportJSON}
              onExportCSV={handleExportCSV}
              experimentStartDate={state.experimentStartDate}
            />
          </div>
        )}
      </main>
    </div>
  );
}
