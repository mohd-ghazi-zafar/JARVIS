import { useState, useEffect } from 'react';
import { MissMinutes3D, type CharacterState } from './components/missminutes/MissMinutes3D';
import { Daily24HourCycle } from './components/missminutes/Daily24HourCycle';
import { TemporalTimer } from './components/missminutes/TemporalTimer';
import { DataVault } from './components/missminutes/DataVault';
import { loadState, saveState, exportSacredTimelineJSON, exportSacredTimelineCSV } from './utils/storage';
import type { JarvisGlobalState, TimelineEvent, TimelineCategory } from './types';
import { sound } from './utils/audio';
import { Clock, Timer, Sparkles, Database } from 'lucide-react';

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
      style={{
        position: 'relative',
        width: '100%',
        minHeight: '100vh',
        backgroundColor: '#120902',
        color: '#ffaa2b',
        fontFamily: "'Share Tech Mono', monospace",
        overflowX: 'hidden',
      }}
    >
      {/* 1. LIVING 3D MISS MINUTES MASCOT (THREE.JS + GSAP) */}
      <MissMinutes3D
        hideHeader={true}
        hideControlDeck={activeTab !== 'mascot'}
        forcedState={forcedState}
        forcedSpeech={forcedSpeech}
      />

      {/* 2. FIXED MOBILE TOP BAR */}
      <header
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 25,
          padding: '8px 12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          maxWidth: '480px',
          margin: '0 auto',
          pointerEvents: 'none',
          boxSizing: 'border-box',
        }}
      >
        {/* Left: TVA Identity */}
        <div
          className="tva-panel"
          style={{
            padding: '6px 10px',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            pointerEvents: 'auto',
          }}
        >
          <div
            style={{
              width: '26px',
              height: '26px',
              borderRadius: '8px',
              border: '1px solid rgba(255, 136, 0, 0.6)',
              backgroundColor: 'rgba(255, 106, 0, 0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              fontSize: '11px',
              color: '#ffd080',
            }}
          >
            TVA
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span
                style={{
                  fontSize: '13px',
                  fontWeight: 700,
                  letterSpacing: '0.4px',
                  textTransform: 'uppercase',
                  color: '#ffffff',
                }}
                className="tva-glow-text"
              >
                Miss Minutes
              </span>
              <span
                style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  backgroundColor: '#ff6a00',
                  boxShadow: '0 0 6px #ff6a00',
                  display: 'inline-block',
                }}
              />
            </div>
            <div style={{ fontSize: '9px', color: 'rgba(255, 170, 43, 0.8)', letterSpacing: '0.5px', textTransform: 'uppercase' }}>
              Day {dayNumber}/30 • 24h Cycle
            </div>
          </div>
        </div>

        {/* Right: Variance readout */}
        <div
          className="tva-panel"
          style={{
            padding: '6px 10px',
            borderRadius: '12px',
            fontSize: '10px',
            fontWeight: 700,
            color: '#ffd080',
            pointerEvents: 'auto',
          }}
        >
          0.00% [STABLE]
        </div>
      </header>

      {/* 3. MAIN MOBILE CONTENT CONTAINER */}
      {activeTab !== 'mascot' && (
        <main
          style={{
            position: 'relative',
            zIndex: 10,
            width: '100%',
            maxWidth: '480px',
            margin: '0 auto',
            paddingTop: '60px',
            paddingBottom: '96px',
            paddingLeft: '12px',
            paddingRight: '12px',
            boxSizing: 'border-box',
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
            <div className="tva-panel" style={{ padding: '20px 16px', borderRadius: '20px' }}>
              <TemporalTimer
                onSessionComplete={handleSessionComplete}
                onTimerStart={() => setForcedState('idle')}
              />
            </div>
          )}

          {activeTab === 'vault' && (
            <DataVault
              events={state.timelineEvents}
              onExportJSON={handleExportJSON}
              onExportCSV={handleExportCSV}
              experimentStartDate={state.experimentStartDate}
            />
          )}
        </main>
      )}

      {/* 4. FIXED MOBILE BOTTOM NAVIGATION BAR (THUMB-FRIENDLY) */}
      <nav
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 30,
          backgroundColor: 'rgba(18, 9, 2, 0.95)',
          borderTop: '1.5px solid rgba(255, 136, 0, 0.5)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          display: 'flex',
          justifyContent: 'space-around',
          alignItems: 'center',
          padding: '8px 6px calc(8px + env(safe-area-inset-bottom, 8px)) 6px',
          maxWidth: '480px',
          margin: '0 auto',
          boxSizing: 'border-box',
        }}
      >
        <button
          onClick={() => handleSwitchTab('cycle')}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '3px',
            fontSize: '10px',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.4px',
            color: activeTab === 'cycle' ? '#ffffff' : 'rgba(255, 170, 43, 0.65)',
            backgroundColor: activeTab === 'cycle' ? 'rgba(255, 106, 0, 0.3)' : 'transparent',
            border: activeTab === 'cycle' ? '1px solid rgba(255, 170, 43, 0.6)' : '1px solid transparent',
            borderRadius: '12px',
            padding: '6px 10px',
            cursor: 'pointer',
            flex: 1,
            maxWidth: '100px',
          }}
        >
          <Clock size={16} color={activeTab === 'cycle' ? '#ffaa2b' : 'rgba(255, 170, 43, 0.65)'} />
          <span>24h Cycle</span>
        </button>

        <button
          onClick={() => handleSwitchTab('timer')}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '3px',
            fontSize: '10px',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.4px',
            color: activeTab === 'timer' ? '#ffffff' : 'rgba(255, 170, 43, 0.65)',
            backgroundColor: activeTab === 'timer' ? 'rgba(255, 106, 0, 0.3)' : 'transparent',
            border: activeTab === 'timer' ? '1px solid rgba(255, 170, 43, 0.6)' : '1px solid transparent',
            borderRadius: '12px',
            padding: '6px 10px',
            cursor: 'pointer',
            flex: 1,
            maxWidth: '100px',
          }}
        >
          <Timer size={16} color={activeTab === 'timer' ? '#ffaa2b' : 'rgba(255, 170, 43, 0.65)'} />
          <span>Timer</span>
        </button>

        <button
          onClick={() => handleSwitchTab('mascot')}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '3px',
            fontSize: '10px',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.4px',
            color: activeTab === 'mascot' ? '#ffffff' : 'rgba(255, 170, 43, 0.65)',
            backgroundColor: activeTab === 'mascot' ? 'rgba(255, 106, 0, 0.3)' : 'transparent',
            border: activeTab === 'mascot' ? '1px solid rgba(255, 170, 43, 0.6)' : '1px solid transparent',
            borderRadius: '12px',
            padding: '6px 10px',
            cursor: 'pointer',
            flex: 1,
            maxWidth: '100px',
          }}
        >
          <Sparkles size={16} color={activeTab === 'mascot' ? '#ffaa2b' : 'rgba(255, 170, 43, 0.65)'} />
          <span>3D Mascot</span>
        </button>

        <button
          onClick={() => handleSwitchTab('vault')}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '3px',
            fontSize: '10px',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.4px',
            color: activeTab === 'vault' ? '#ffffff' : 'rgba(255, 170, 43, 0.65)',
            backgroundColor: activeTab === 'vault' ? 'rgba(255, 106, 0, 0.3)' : 'transparent',
            border: activeTab === 'vault' ? '1px solid rgba(255, 170, 43, 0.6)' : '1px solid transparent',
            borderRadius: '12px',
            padding: '6px 10px',
            cursor: 'pointer',
            flex: 1,
            maxWidth: '100px',
          }}
        >
          <Database size={16} color={activeTab === 'vault' ? '#ffaa2b' : 'rgba(255, 170, 43, 0.65)'} />
          <span>Vault</span>
        </button>
      </nav>
    </div>
  );
}
