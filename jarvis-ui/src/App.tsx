import { useState, useEffect } from 'react';
import { MissMinutes3D, type CharacterState } from './components/missminutes/MissMinutes3D';
import { Daily24HourCycle } from './components/missminutes/Daily24HourCycle';
import { TemporalTimer } from './components/missminutes/TemporalTimer';
import { DataVault } from './components/missminutes/DataVault';
import { loadState, saveState, exportSacredTimelineJSON, exportSacredTimelineCSV } from './utils/storage';
import type { JarvisGlobalState, TimelineEvent, TimelineCategory } from './types';
import { sound } from './utils/audio';
import { Clock, Timer, Database } from 'lucide-react';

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
    <div className="tva-cockpit">
      {/* Retro CRT Scanline & Subtle Flicker */}
      <div className="crt-flicker fixed inset-0 pointer-events-none z-[4]" />
      <div className="crt-overlay fixed inset-0 pointer-events-none z-[5]" />

      {/* 1. TOP STATUS BAR */}
      <header className="tva-top-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span
            style={{
              padding: '2px 5px',
              borderRadius: '4px',
              backgroundColor: 'rgba(255, 106, 0, 0.25)',
              border: '1px solid rgba(255, 136, 0, 0.6)',
              fontSize: '9.5px',
              fontWeight: 700,
              fontFamily: "'Space Grotesk', sans-serif",
              color: '#ffd080',
              letterSpacing: '0.5px',
            }}
          >
            TVA
          </span>
          <span
            style={{
              fontFamily: "'Space Grotesk', sans-serif",
              fontSize: '10.5px',
              fontWeight: 700,
              letterSpacing: '0.6px',
              textTransform: 'uppercase',
              color: '#ffffff',
            }}
          >
            Temporal Monitor
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
          <span
            style={{
              width: '5px',
              height: '5px',
              borderRadius: '50%',
              backgroundColor: '#ff6a00',
              boxShadow: '0 0 5px #ff6a00',
              display: 'inline-block',
            }}
          />
          <span
            style={{
              fontFamily: 'monospace',
              fontSize: '9.5px',
              fontWeight: 700,
              color: '#ffd080',
              letterSpacing: '0.4px',
            }}
          >
            DAY {dayNumber}/30 • 0.00% VARIANCE
          </span>
        </div>
      </header>

      {/* 2. LIVING 3D MISS MINUTES MASCOT (SEAMLESS COMPACT STAGE) */}
      <div className="tva-mascot-viewport" onClick={handleMascotPoke} title="Tap to interact with Miss Minutes">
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

        {/* Vintage TVA Teleprompter Dialogue Bubble */}
        <div className="tva-dialogue-chip">
          <p
            style={{
              fontSize: '10px',
              fontStyle: 'italic',
              color: '#ffe4c4',
              letterSpacing: '0.2px',
              textShadow: '0 0 6px rgba(255, 120, 0, 0.4)',
              margin: 0,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {forcedSpeech}
          </p>
        </div>
      </div>

      {/* 3. MAIN COCKPIT DECK (ZERO PAGE-SCROLL) */}
      <main className="tva-main-deck">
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

      {/* 4. INTEGRATED INDUSTRIAL NAVIGATION DOCK */}
      <nav className="tva-nav-dock">
        <button
          onClick={() => handleSwitchTab('cycle')}
          className={`tva-dock-btn ${activeTab === 'cycle' ? 'active' : ''}`}
        >
          <Clock size={13} color={activeTab === 'cycle' ? '#ffaa2b' : 'rgba(255, 170, 43, 0.65)'} />
          <span>24H CYCLE</span>
        </button>

        <button
          onClick={() => handleSwitchTab('timer')}
          className={`tva-dock-btn ${activeTab === 'timer' ? 'active' : ''}`}
        >
          <Timer size={13} color={activeTab === 'timer' ? '#ffaa2b' : 'rgba(255, 170, 43, 0.65)'} />
          <span>CHRONO TIMER</span>
        </button>

        <button
          onClick={() => handleSwitchTab('vault')}
          className={`tva-dock-btn ${activeTab === 'vault' ? 'active' : ''}`}
        >
          <Database size={13} color={activeTab === 'vault' ? '#ffaa2b' : 'rgba(255, 170, 43, 0.65)'} />
          <span>DATA VAULT</span>
        </button>
      </nav>
    </div>
  );
}
