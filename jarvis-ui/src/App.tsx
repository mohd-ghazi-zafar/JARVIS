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

const DEFAULT_SPEECHES = [
  '"Hey y\'all! Welcome to the TVA! Let\'s log your 24 hours!"',
  '"For all time. Always. Keep that timeline stable, sugar!"',
  '"Tick-tock, Variant! Don\'t let the hours slip away!"',
  '"Everything\'s runnin\' smooth on the Sacred Timeline!"',
];

export default function App() {
  const [state, setState] = useState<JarvisGlobalState>(loadState);
  const [activeTab, setActiveTab] = useState<ActiveTab>('cycle');
  const [forcedState, setForcedState] = useState<CharacterState | undefined>('idle');
  const [forcedSpeech, setForcedSpeech] = useState<string>(
    '"Hey y\'all! Welcome to the TVA! Let\'s log your 24 hours!"'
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
    setForcedSpeech('"Hot dog! Another block logged on your 24-hour timeline, sugar!"');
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
    setForcedSpeech('"Ding-dong! That\'s a wrap on this focus block! Saved right to your 24-hour cycle!"');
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
      setForcedSpeech(`"Day ${dayNumber} of our 30-day run! Let's account for every hour of today!"`);
    } else if (tab === 'timer') {
      setForcedSpeech('"Watch the clock hands tick, sugar! No branchin\' off!"');
    } else if (tab === 'vault') {
      setForcedSpeech('"The Sherlock Holmes Vault! Everything you need to analyze your 30-day habits!"');
    }
  };

  const handleTriggerWave = () => {
    setForcedState('wave');
    const randomSpeech = DEFAULT_SPEECHES[Math.floor(Math.random() * DEFAULT_SPEECHES.length)];
    setForcedSpeech(randomSpeech);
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
        backgroundColor: '#120902',
        color: '#ffaa2b',
        fontFamily: "'Share Tech Mono', monospace",
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        boxSizing: 'border-box',
      }}
    >
      {/* CRT Scanline & Vignette Overlays */}
      <div className="crt-flicker fixed inset-0 pointer-events-none z-[4]" />
      <div className="crt-overlay fixed inset-0 pointer-events-none z-[5]" />

      {/* 1. TOP STATUS HEADER (COMPACT) */}
      <header
        style={{
          flexShrink: 0,
          padding: '6px 10px 4px 10px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          maxWidth: '440px',
          width: '100%',
          margin: '0 auto',
          boxSizing: 'border-box',
          zIndex: 10,
        }}
      >
        {/* Left: TVA Identity */}
        <div
          className="tva-panel"
          style={{
            padding: '4px 8px',
            borderRadius: '10px',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
          }}
        >
          <div
            style={{
              width: '22px',
              height: '22px',
              borderRadius: '6px',
              border: '1px solid rgba(255, 136, 0, 0.6)',
              backgroundColor: 'rgba(255, 106, 0, 0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              fontSize: '10px',
              color: '#ffd080',
            }}
          >
            TVA
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span
                style={{
                  fontSize: '11.5px',
                  fontWeight: 700,
                  letterSpacing: '0.4px',
                  textTransform: 'uppercase',
                  color: '#ffffff',
                  lineHeight: '1.1',
                }}
                className="tva-glow-text"
              >
                Miss Minutes
              </span>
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
            </div>
            <div style={{ fontSize: '8.5px', color: 'rgba(255, 170, 43, 0.8)', letterSpacing: '0.3px', textTransform: 'uppercase', lineHeight: '1.1' }}>
              Day {dayNumber}/30 • 24h Cycle
            </div>
          </div>
        </div>

        {/* Right: Variance readout */}
        <div
          className="tva-panel"
          style={{
            padding: '4px 8px',
            borderRadius: '10px',
            fontSize: '9.5px',
            fontWeight: 700,
            color: '#ffd080',
          }}
        >
          0.00% [STABLE]
        </div>
      </header>

      {/* 2. COMPACT ANIMATED MISS MINUTES COMPANION CARD */}
      <section
        style={{
          flexShrink: 0,
          maxWidth: '440px',
          width: '100%',
          margin: '0 auto',
          padding: '0 10px 4px 10px',
          boxSizing: 'border-box',
          zIndex: 10,
        }}
      >
        <div
          className="tva-panel"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '5px 8px',
            borderRadius: '12px',
            backgroundColor: 'rgba(24, 12, 4, 0.85)',
            boxSizing: 'border-box',
          }}
        >
          {/* Small 3D Miss Minutes Mascot */}
          <div
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              border: '1.5px solid rgba(255, 136, 0, 0.6)',
              backgroundColor: 'rgba(18, 9, 2, 0.95)',
              boxShadow: '0 0 10px rgba(255, 106, 0, 0.35)',
              overflow: 'hidden',
              flexShrink: 0,
              position: 'relative',
              pointerEvents: 'none',
            }}
          >
            <MissMinutes3D
              compact={true}
              size="64px"
              forcedState={forcedState}
              forcedSpeech={forcedSpeech}
              hideControlDeck={true}
              hideHeader={true}
            />
          </div>

          {/* Dialogue bubble */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2px' }}>
              <span style={{ fontSize: '10px', fontWeight: 700, color: '#ffffff', letterSpacing: '0.3px', textTransform: 'uppercase' }}>
                Miss Minutes // Online
              </span>
              <button
                onClick={handleTriggerWave}
                style={{
                  fontSize: '8.5px',
                  fontWeight: 700,
                  color: '#ffd080',
                  backgroundColor: 'rgba(255, 106, 0, 0.2)',
                  border: '1px solid rgba(255, 170, 43, 0.4)',
                  borderRadius: '5px',
                  padding: '1.5px 5px',
                  cursor: 'pointer',
                  textTransform: 'uppercase',
                }}
              >
                ✦ Wave
              </button>
            </div>
            <div
              style={{
                fontSize: '10px',
                lineHeight: '1.25',
                color: '#ffeedd',
                fontStyle: 'italic',
                backgroundColor: 'rgba(0, 0, 0, 0.45)',
                padding: '4px 6px',
                borderRadius: '6px',
                border: '1px solid rgba(255, 106, 0, 0.22)',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
              }}
            >
              {forcedSpeech}
            </div>
          </div>
        </div>
      </section>

      {/* 3. MAIN DASHBOARD VIEWPORT AREA (FILLS REMAINING SPACE, ZERO PAGE-SCROLL) */}
      <main
        style={{
          flex: 1,
          minHeight: 0,
          maxWidth: '440px',
          width: '100%',
          margin: '0 auto',
          padding: '0 10px 4px 10px',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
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
            className="tva-panel"
            style={{
              padding: '12px 10px',
              borderRadius: '14px',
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

      {/* 4. FIXED THUMB-FRIENDLY BOTTOM NAVIGATION BAR */}
      <nav
        style={{
          flexShrink: 0,
          backgroundColor: 'rgba(18, 9, 2, 0.96)',
          borderTop: '1.5px solid rgba(255, 136, 0, 0.45)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          display: 'flex',
          justifyContent: 'space-around',
          alignItems: 'center',
          padding: '6px 8px calc(6px + env(safe-area-inset-bottom, 4px)) 8px',
          maxWidth: '440px',
          width: '100%',
          margin: '0 auto',
          boxSizing: 'border-box',
          zIndex: 30,
        }}
      >
        <button
          onClick={() => handleSwitchTab('cycle')}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '2px',
            fontSize: '9.5px',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.3px',
            color: activeTab === 'cycle' ? '#ffffff' : 'rgba(255, 170, 43, 0.65)',
            backgroundColor: activeTab === 'cycle' ? 'rgba(255, 106, 0, 0.28)' : 'transparent',
            border: activeTab === 'cycle' ? '1px solid rgba(255, 170, 43, 0.6)' : '1px solid transparent',
            borderRadius: '10px',
            padding: '5px 12px',
            cursor: 'pointer',
            flex: 1,
            maxWidth: '120px',
          }}
        >
          <Clock size={15} color={activeTab === 'cycle' ? '#ffaa2b' : 'rgba(255, 170, 43, 0.65)'} />
          <span>24h Cycle</span>
        </button>

        <button
          onClick={() => handleSwitchTab('timer')}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '2px',
            fontSize: '9.5px',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.3px',
            color: activeTab === 'timer' ? '#ffffff' : 'rgba(255, 170, 43, 0.65)',
            backgroundColor: activeTab === 'timer' ? 'rgba(255, 106, 0, 0.28)' : 'transparent',
            border: activeTab === 'timer' ? '1px solid rgba(255, 170, 43, 0.6)' : '1px solid transparent',
            borderRadius: '10px',
            padding: '5px 12px',
            cursor: 'pointer',
            flex: 1,
            maxWidth: '120px',
          }}
        >
          <Timer size={15} color={activeTab === 'timer' ? '#ffaa2b' : 'rgba(255, 170, 43, 0.65)'} />
          <span>Focus Timer</span>
        </button>

        <button
          onClick={() => handleSwitchTab('vault')}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '2px',
            fontSize: '9.5px',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.3px',
            color: activeTab === 'vault' ? '#ffffff' : 'rgba(255, 170, 43, 0.65)',
            backgroundColor: activeTab === 'vault' ? 'rgba(255, 106, 0, 0.28)' : 'transparent',
            border: activeTab === 'vault' ? '1px solid rgba(255, 170, 43, 0.6)' : '1px solid transparent',
            borderRadius: '10px',
            padding: '5px 12px',
            cursor: 'pointer',
            flex: 1,
            maxWidth: '120px',
          }}
        >
          <Database size={15} color={activeTab === 'vault' ? '#ffaa2b' : 'rgba(255, 170, 43, 0.65)'} />
          <span>Data Vault</span>
        </button>
      </nav>
    </div>
  );
}
