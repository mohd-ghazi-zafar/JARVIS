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
  '"For all time. Always. Keep that timeline stable, sugar!"',
  '"Hey y\'all! Welcome to the TVA! Let\'s log your 24 hours!"',
  '"Tick-tock, Variant! Don\'t let those hours slip away!"',
  '"Everything\'s runnin\' smooth on the Sacred Timeline!"',
  '"Hot dog! Pretty spry for a timeless clock, ain\'t I?"',
];

export default function App() {
  const [state, setState] = useState<JarvisGlobalState>(loadState);
  const [activeTab, setActiveTab] = useState<ActiveTab>('cycle');
  const [forcedState, setForcedState] = useState<CharacterState>('idle');
  const [forcedSpeech, setForcedSpeech] = useState<string>(
    '"For all time. Always. Log your 24-hour cycle, sugar!"'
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
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100dvh',
        maxHeight: '100dvh',
        overflow: 'hidden',
        backgroundColor: '#0c0502',
        color: '#ffaa2b',
        fontFamily: "'Share Tech Mono', monospace",
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        maxWidth: '440px',
        margin: '0 auto',
        padding: '6px 8px calc(6px + env(safe-area-inset-bottom, 2px)) 8px',
        boxSizing: 'border-box',
      }}
    >
      {/* Retro CRT Scanline & Flicker Overlays */}
      <div className="crt-flicker fixed inset-0 pointer-events-none z-[4]" />
      <div className="crt-overlay fixed inset-0 pointer-events-none z-[5]" />

      {/* 1. HERO TVA CRT MONITOR: MISS MINUTES 3D (NON-INTERACTIVE, ANIMATED MASCOT) */}
      <section
        onClick={handleMascotPoke}
        style={{
          position: 'relative',
          width: '100%',
          height: '136px',
          flexShrink: 0,
          background: 'radial-gradient(ellipse at center, rgba(35, 16, 5, 0.95) 0%, rgba(12, 5, 1, 0.98) 100%)',
          border: '1.5px solid rgba(255, 120, 0, 0.38)',
          boxShadow: 'inset 0 0 20px rgba(255, 90, 0, 0.15), 0 3px 12px rgba(0, 0, 0, 0.6)',
          borderRadius: '14px',
          overflow: 'hidden',
          cursor: 'pointer',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '6px 10px',
          boxSizing: 'border-box',
          zIndex: 10,
        }}
        title="Tap to interact with Miss Minutes"
      >
        {/* CRT HUD Header Bar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', zIndex: 12, pointerEvents: 'none' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <span style={{ width: '5px', height: '5px', borderRadius: '50%', backgroundColor: '#ff6a00', boxShadow: '0 0 6px #ff6a00' }} />
            <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: '9.5px', fontWeight: 700, letterSpacing: '0.8px', textTransform: 'uppercase', color: '#ffeedd' }}>
              TVA MONITRON // UNIT 01
            </span>
          </div>

          <div style={{ fontFamily: "'Space Grotesk', monospace", fontSize: '9px', fontWeight: 700, color: '#ffd080', letterSpacing: '0.5px' }}>
            DAY {dayNumber}/30 • 0.00% VARIANCE
          </div>
        </div>

        {/* 3D Miss Minutes WebGL Scene (Zero pointer-events, perfectly centered) */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
            zIndex: 1,
          }}
        >
          <MissMinutes3D
            compact={true}
            size="100%"
            forcedState={forcedState}
            forcedSpeech={forcedSpeech}
            hideControlDeck={true}
            hideHeader={true}
          />
        </div>

        {/* CRT Amber Phosphor Teleprompter Subtitle */}
        <div
          style={{
            zIndex: 12,
            pointerEvents: 'none',
            textAlign: 'center',
            backgroundColor: 'rgba(10, 4, 1, 0.65)',
            border: '1px solid rgba(255, 120, 0, 0.2)',
            borderRadius: '6px',
            padding: '3px 8px',
            backdropFilter: 'blur(4px)',
          }}
        >
          <p
            style={{
              fontSize: '10px',
              fontStyle: 'italic',
              color: '#ffe4c4',
              letterSpacing: '0.3px',
              textShadow: '0 0 6px rgba(255, 120, 0, 0.5)',
              margin: 0,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {forcedSpeech}
          </p>
        </div>
      </section>

      {/* 2. MAIN CONSOLE STAGE (FILLS ALL REMAINING VIEWPORT HEIGHT, ZERO PAGE-SCROLL) */}
      <main
        style={{
          flex: 1,
          minHeight: 0,
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          margin: '6px 0',
          boxSizing: 'border-box',
          zIndex: 10,
        }}
      >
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
              background: 'rgba(20, 10, 4, 0.7)',
              border: '1px solid rgba(255, 120, 0, 0.22)',
              borderRadius: '12px',
              padding: '12px 10px',
              flex: 1,
              minHeight: 0,
              overflowY: 'auto',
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

      {/* 3. TACTILE INDUSTRIAL NAVIGATION DOCK */}
      <nav
        style={{
          flexShrink: 0,
          background: 'rgba(18, 9, 3, 0.95)',
          border: '1px solid rgba(255, 120, 0, 0.3)',
          borderRadius: '10px',
          display: 'flex',
          justifyContent: 'space-around',
          alignItems: 'center',
          padding: '3px 4px',
          width: '100%',
          boxSizing: 'border-box',
          zIndex: 30,
        }}
      >
        <button
          onClick={() => handleSwitchTab('cycle')}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '5px',
            fontFamily: "'Space Grotesk', sans-serif",
            fontSize: '9.5px',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
            color: activeTab === 'cycle' ? '#ffffff' : 'rgba(255, 170, 43, 0.65)',
            backgroundColor: activeTab === 'cycle' ? 'rgba(255, 106, 0, 0.25)' : 'transparent',
            border: activeTab === 'cycle' ? '1px solid rgba(255, 170, 43, 0.6)' : '1px solid transparent',
            borderRadius: '6px',
            padding: '6px 12px',
            cursor: 'pointer',
            flex: 1,
          }}
        >
          <Clock size={13} color={activeTab === 'cycle' ? '#ffaa2b' : 'rgba(255, 170, 43, 0.65)'} />
          <span>24H CYCLE</span>
        </button>

        <button
          onClick={() => handleSwitchTab('timer')}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '5px',
            fontFamily: "'Space Grotesk', sans-serif",
            fontSize: '9.5px',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
            color: activeTab === 'timer' ? '#ffffff' : 'rgba(255, 170, 43, 0.65)',
            backgroundColor: activeTab === 'timer' ? 'rgba(255, 106, 0, 0.25)' : 'transparent',
            border: activeTab === 'timer' ? '1px solid rgba(255, 170, 43, 0.6)' : '1px solid transparent',
            borderRadius: '6px',
            padding: '6px 12px',
            cursor: 'pointer',
            flex: 1,
          }}
        >
          <Timer size={13} color={activeTab === 'timer' ? '#ffaa2b' : 'rgba(255, 170, 43, 0.65)'} />
          <span>CHRONO TIMER</span>
        </button>

        <button
          onClick={() => handleSwitchTab('vault')}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '5px',
            fontFamily: "'Space Grotesk', sans-serif",
            fontSize: '9.5px',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
            color: activeTab === 'vault' ? '#ffffff' : 'rgba(255, 170, 43, 0.65)',
            backgroundColor: activeTab === 'vault' ? 'rgba(255, 106, 0, 0.25)' : 'transparent',
            border: activeTab === 'vault' ? '1px solid rgba(255, 170, 43, 0.6)' : '1px solid transparent',
            borderRadius: '6px',
            padding: '6px 12px',
            cursor: 'pointer',
            flex: 1,
          }}
        >
          <Database size={13} color={activeTab === 'vault' ? '#ffaa2b' : 'rgba(255, 170, 43, 0.65)'} />
          <span>DATA VAULT</span>
        </button>
      </nav>
    </div>
  );
}
