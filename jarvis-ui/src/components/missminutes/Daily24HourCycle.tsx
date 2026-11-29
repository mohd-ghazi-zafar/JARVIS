import React, { useState } from 'react';
import { Plus, Trash2, X, Check, Timer } from 'lucide-react';
import type { TimelineCategory, TimelineEvent } from '../../types';
import { sound } from '../../utils/audio';

interface Daily24HourCycleProps {
  events: TimelineEvent[];
  onAddEvent: (event: Omit<TimelineEvent, 'id' | 'timestamp'>) => void;
  onDeleteEvent: (id: string) => void;
  experimentStartDate: string;
  onOpenTimer?: () => void;
}

const CATEGORY_CONFIG: Record<
  TimelineCategory,
  { label: string; code: string; color: string; bg: string }
> = {
  rest: { label: 'Rest & Sleep', code: 'REST', color: '#c084fc', bg: 'rgba(192, 132, 252, 0.14)' },
  deep_work: { label: 'Deep Work', code: 'WORK', color: '#ff6a00', bg: 'rgba(255, 106, 0, 0.16)' },
  study: { label: 'Study & Skill', code: 'STUDY', color: '#38bdf8', bg: 'rgba(56, 189, 248, 0.14)' },
  health: { label: 'Health & Vitality', code: 'FITNESS', color: '#34d399', bg: 'rgba(52, 211, 153, 0.14)' },
  routine: { label: 'Routine & Living', code: 'LIVING', color: '#94a3b8', bg: 'rgba(148, 163, 184, 0.14)' },
};

const DURATIONS = [15, 25, 45, 60, 90, 120, 240, 480];

export const Daily24HourCycle: React.FC<Daily24HourCycleProps> = ({
  events,
  onAddEvent,
  onDeleteEvent,
  experimentStartDate,
  onOpenTimer,
}) => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [customTitle, setCustomTitle] = useState('');
  const [customCategory, setCustomCategory] = useState<TimelineCategory>('deep_work');
  const [customDuration, setCustomDuration] = useState(45);
  const [customEnergy, setCustomEnergy] = useState(4);
  const [customNotes, setCustomNotes] = useState('');
  const [nowMs] = useState(() => Date.now());

  // Day Number
  const startMs = new Date(experimentStartDate).getTime();
  const dayNumber = Math.max(1, Math.min(30, Math.floor((nowMs - startMs) / 86400000) + 1));

  // Compute 24-Hour Cycle Minutes
  const categoryMinutes: Record<TimelineCategory, number> = {
    rest: 0,
    deep_work: 0,
    study: 0,
    health: 0,
    routine: 0,
  };

  events.forEach((e) => {
    categoryMinutes[e.category] = (categoryMinutes[e.category] || 0) + e.durationMinutes;
  });

  const totalMinutes = events.reduce((sum, e) => sum + e.durationMinutes, 0);
  const totalHours = (totalMinutes / 60).toFixed(1);
  const targetMinutes = 24 * 60; // 1440
  const remainingMinutes = Math.max(0, targetMinutes - totalMinutes);
  const remainingHours = (remainingMinutes / 60).toFixed(1);
  const percentComplete = Math.min(100, Math.round((totalMinutes / targetMinutes) * 100));

  // Helper to format minutes to 12h time string
  const formatMins = (m: number) => {
    const hrs = Math.floor(m / 60) % 24;
    const mins = m % 60;
    const period = hrs >= 12 ? 'PM' : 'AM';
    const displayHrs = hrs % 12 === 0 ? 12 : hrs % 12;
    return `${displayHrs}:${String(mins).padStart(2, '0')} ${period}`;
  };

  // Instant 1-Tap Sleep Logger
  const handleQuickSleep = (hours: number) => {
    const durationMinutes = hours * 60;
    const now = new Date();
    const endMinutes = now.getHours() * 60 + now.getMinutes();
    const startMinutes = (endMinutes - durationMinutes + 1440) % 1440;

    onAddEvent({
      title: `Overnight Sleep (${hours}h)`,
      category: 'rest',
      durationMinutes,
      startTime: formatMins(startMinutes),
      endTime: formatMins(endMinutes),
      energyRating: 5,
      dayNumber,
    });
    sound.playDialClick(1400);
  };

  // Instant 1-Tap Focus/Activity Logger
  const handleQuickBlock = (title: string, category: TimelineCategory, minutes: number, energy = 4) => {
    const now = new Date();
    const endMinutes = now.getHours() * 60 + now.getMinutes();
    const startMinutes = (endMinutes - minutes + 1440) % 1440;

    onAddEvent({
      title,
      category,
      durationMinutes: minutes,
      startTime: formatMins(startMinutes),
      endTime: formatMins(endMinutes),
      energyRating: energy,
      dayNumber,
    });
    sound.playDialClick(1400);
  };

  // Submit custom form
  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTitle.trim()) return;

    const now = new Date();
    const endMinutes = now.getHours() * 60 + now.getMinutes();
    const startMinutes = (endMinutes - customDuration + 1440) % 1440;

    onAddEvent({
      title: customTitle.trim(),
      category: customCategory,
      durationMinutes: customDuration,
      startTime: formatMins(startMinutes),
      endTime: formatMins(endMinutes),
      energyRating: customEnergy,
      notes: customNotes.trim() || undefined,
      dayNumber,
    });

    setCustomTitle('');
    setCustomNotes('');
    setIsFormOpen(false);
    sound.playDialClick(1500);
  };

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        gap: '6px',
        color: '#ffaa2b',
        boxSizing: 'border-box',
        overflow: 'hidden',
      }}
    >
      {/* 1. 24-HOUR CADENCE INSTRUMENT GAUGE */}
      <section
        style={{
          background: 'rgba(20, 10, 4, 0.7)',
          border: '1px solid rgba(255, 120, 0, 0.22)',
          borderRadius: '12px',
          padding: '8px 10px',
          display: 'flex',
          flexDirection: 'column',
          gap: '5px',
          flexShrink: 0,
        }}
      >
        {/* Metric Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: '11px', fontWeight: 700, letterSpacing: '0.6px', textTransform: 'uppercase', color: '#fff' }}>
              24-Hour Cycle Cadence
            </div>
            <div style={{ fontSize: '9px', color: 'rgba(255, 170, 43, 0.7)', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
              Day {dayNumber} of 30 • {remainingHours}h uncommitted
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <span style={{ fontFamily: "'Space Grotesk', monospace", fontSize: '15px', fontWeight: 700, color: '#ffb347' }}>
              {totalHours}h
            </span>
            <span style={{ fontSize: '10px', color: 'rgba(255, 170, 43, 0.6)', marginLeft: '3px' }}>
              / 24.0h
            </span>
            <span
              style={{
                fontSize: '8.5px',
                fontWeight: 700,
                color: '#fff',
                backgroundColor: percentComplete >= 100 ? 'rgba(52, 211, 153, 0.25)' : 'rgba(255, 106, 0, 0.25)',
                border: percentComplete >= 100 ? '1px solid rgba(52, 211, 153, 0.5)' : '1px solid rgba(255, 106, 0, 0.4)',
                padding: '1px 5px',
                borderRadius: '4px',
                marginLeft: '6px',
                display: 'inline-block',
              }}
            >
              {percentComplete}%
            </span>
          </div>
        </div>

        {/* Precision Segmented Bar */}
        <div
          style={{
            width: '100%',
            height: '6px',
            backgroundColor: 'rgba(10, 4, 1, 0.85)',
            border: '1px solid rgba(255, 120, 0, 0.3)',
            borderRadius: '4px',
            overflow: 'hidden',
            display: 'flex',
          }}
        >
          {totalMinutes > 0 ? (
            <>
              {categoryMinutes.rest > 0 && (
                <div
                  style={{
                    width: `${(categoryMinutes.rest / targetMinutes) * 100}%`,
                    backgroundColor: '#c084fc',
                    height: '100%',
                  }}
                />
              )}
              {categoryMinutes.deep_work > 0 && (
                <div
                  style={{
                    width: `${(categoryMinutes.deep_work / targetMinutes) * 100}%`,
                    backgroundColor: '#ff6a00',
                    height: '100%',
                  }}
                />
              )}
              {categoryMinutes.study > 0 && (
                <div
                  style={{
                    width: `${(categoryMinutes.study / targetMinutes) * 100}%`,
                    backgroundColor: '#38bdf8',
                    height: '100%',
                  }}
                />
              )}
              {categoryMinutes.health > 0 && (
                <div
                  style={{
                    width: `${(categoryMinutes.health / targetMinutes) * 100}%`,
                    backgroundColor: '#34d399',
                    height: '100%',
                  }}
                />
              )}
              {categoryMinutes.routine > 0 && (
                <div
                  style={{
                    width: `${(categoryMinutes.routine / targetMinutes) * 100}%`,
                    backgroundColor: '#94a3b8',
                    height: '100%',
                  }}
                />
              )}
            </>
          ) : (
            <div style={{ width: '100%', height: '100%', backgroundColor: 'rgba(255, 106, 0, 0.08)' }} />
          )}
        </div>

        {/* Minimal Telemetry Readout */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '2px' }}>
          {(Object.keys(CATEGORY_CONFIG) as TimelineCategory[]).map((catKey) => {
            const config = CATEGORY_CONFIG[catKey];
            const hrs = (categoryMinutes[catKey] / 60).toFixed(1);

            return (
              <div key={catKey} style={{ display: 'flex', alignItems: 'center', gap: '3px', fontSize: '9px' }}>
                <span style={{ width: '4px', height: '4px', borderRadius: '50%', backgroundColor: config.color }} />
                <span style={{ color: 'rgba(255, 170, 43, 0.7)', textTransform: 'uppercase' }}>{config.code}</span>
                <span style={{ fontFamily: 'monospace', fontWeight: 700, color: '#fff' }}>{hrs}h</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* 2. TACTILE PUSHBUTTON CONSOLE (SLEEP & DAYTIME SPRINTS) */}
      <section
        style={{
          background: 'rgba(20, 10, 4, 0.7)',
          border: '1px solid rgba(255, 120, 0, 0.22)',
          borderRadius: '12px',
          padding: '8px 10px',
          display: 'flex',
          flexDirection: 'column',
          gap: '5px',
          flexShrink: 0,
        }}
      >
        {/* Row 1: Sleep Presets */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: '9px', fontWeight: 700, color: '#c084fc', textTransform: 'uppercase', letterSpacing: '0.4px', width: '48px', flexShrink: 0 }}>
            Sleep
          </span>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '4px', flex: 1 }}>
            {[7, 7.5, 8].map((hrs) => (
              <button
                key={hrs}
                onClick={() => handleQuickSleep(hrs)}
                style={{
                  background: 'rgba(255, 106, 0, 0.08)',
                  border: '1px solid rgba(192, 132, 252, 0.35)',
                  borderRadius: '6px',
                  color: '#e9d5ff',
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontSize: '9.5px',
                  fontWeight: 700,
                  letterSpacing: '0.3px',
                  padding: '5px 2px',
                  cursor: 'pointer',
                  textAlign: 'center',
                }}
              >
                {hrs}H SLEEP
              </button>
            ))}
          </div>
        </div>

        {/* Row 2: Daytime Focus Sprints */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: '9px', fontWeight: 700, color: '#ffb347', textTransform: 'uppercase', letterSpacing: '0.4px', width: '48px', flexShrink: 0 }}>
            Sprint
          </span>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '4px', flex: 1 }}>
            <button
              onClick={() => handleQuickBlock('Deep Work Session', 'deep_work', 45, 5)}
              style={{
                background: 'rgba(255, 106, 0, 0.1)',
                border: '1px solid rgba(255, 106, 0, 0.35)',
                borderRadius: '6px',
                color: '#ffedd5',
                fontFamily: "'Space Grotesk', sans-serif",
                fontSize: '9px',
                fontWeight: 700,
                letterSpacing: '0.2px',
                padding: '5px 1px',
                cursor: 'pointer',
                textAlign: 'center',
              }}
            >
              45M WORK
            </button>

            <button
              onClick={() => handleQuickBlock('Study & Technical Research', 'study', 30, 4)}
              style={{
                background: 'rgba(56, 189, 248, 0.08)',
                border: '1px solid rgba(56, 189, 248, 0.35)',
                borderRadius: '6px',
                color: '#dbeafe',
                fontFamily: "'Space Grotesk', sans-serif",
                fontSize: '9px',
                fontWeight: 700,
                letterSpacing: '0.2px',
                padding: '5px 1px',
                cursor: 'pointer',
                textAlign: 'center',
              }}
            >
              30M STUDY
            </button>

            <button
              onClick={() => handleQuickBlock('Physical Fitness & Health', 'health', 45, 4)}
              style={{
                background: 'rgba(52, 211, 153, 0.08)',
                border: '1px solid rgba(52, 211, 153, 0.35)',
                borderRadius: '6px',
                color: '#d1fae5',
                fontFamily: "'Space Grotesk', sans-serif",
                fontSize: '9px',
                fontWeight: 700,
                letterSpacing: '0.2px',
                padding: '5px 1px',
                cursor: 'pointer',
                textAlign: 'center',
              }}
            >
              45M HEALTH
            </button>

            <button
              onClick={() => handleQuickBlock('Meal & Living Routine', 'routine', 30, 3)}
              style={{
                background: 'rgba(148, 163, 184, 0.08)',
                border: '1px solid rgba(148, 163, 184, 0.35)',
                borderRadius: '6px',
                color: '#f1f5f9',
                fontFamily: "'Space Grotesk', sans-serif",
                fontSize: '9px',
                fontWeight: 700,
                letterSpacing: '0.2px',
                padding: '5px 1px',
                cursor: 'pointer',
                textAlign: 'center',
              }}
            >
              30M LIVING
            </button>
          </div>
        </div>

        {/* Row 3: Action Toolbar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px', paddingTop: '2px' }}>
          <button
            onClick={() => {
              setIsFormOpen(true);
              sound.playDialClick(1300);
            }}
            style={{
              background: 'transparent',
              border: '1px solid rgba(255, 170, 43, 0.4)',
              borderRadius: '6px',
              color: '#ffd080',
              fontFamily: "'Space Grotesk', sans-serif",
              fontSize: '9.5px',
              fontWeight: 700,
              letterSpacing: '0.4px',
              padding: '4px 8px',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              cursor: 'pointer',
            }}
          >
            <Plus size={11} />
            <span>LOG CUSTOM ENTRY</span>
          </button>

          {onOpenTimer && (
            <button
              onClick={onOpenTimer}
              style={{
                background: 'rgba(255, 106, 0, 0.25)',
                border: '1px solid rgba(255, 150, 0, 0.6)',
                borderRadius: '6px',
                color: '#ffffff',
                fontFamily: "'Space Grotesk', sans-serif",
                fontSize: '9.5px',
                fontWeight: 700,
                letterSpacing: '0.4px',
                padding: '4px 10px',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                cursor: 'pointer',
              }}
            >
              <Timer size={11} />
              <span>LAUNCH CHRONO TIMER</span>
            </button>
          )}
        </div>
      </section>

      {/* 3. TIMELINE CHRONOLOGY LOG TAPE */}
      <section
        style={{
          background: 'rgba(20, 10, 4, 0.7)',
          border: '1px solid rgba(255, 120, 0, 0.22)',
          borderRadius: '12px',
          padding: '8px 10px',
          display: 'flex',
          flexDirection: 'column',
          gap: '5px',
          flex: 1,
          minHeight: 0,
          overflow: 'hidden',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(255, 120, 0, 0.15)', paddingBottom: '4px' }}>
          <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', color: '#ffedd5' }}>
            Sacred Timeline Log
          </div>
          <span style={{ fontSize: '9px', color: 'rgba(255, 170, 43, 0.7)', fontFamily: 'monospace' }}>
            {events.length} {events.length === 1 ? 'RECORD' : 'RECORDS'}
          </span>
        </div>

        {events.length === 0 ? (
          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '10px',
              color: 'rgba(255, 170, 43, 0.5)',
              fontStyle: 'italic',
              textAlign: 'center',
            }}
          >
            <span>TIMELINE NOMINAL • NO LOGS RECORDED TODAY</span>
            <span style={{ fontSize: '8.5px', color: 'rgba(255, 170, 43, 0.4)', marginTop: '2px' }}>
              Tap Sleep or Sprint to commit your hours
            </span>
          </div>
        ) : (
          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              gap: '4px',
              overflowY: 'auto',
              minHeight: 0,
              paddingRight: '2px',
            }}
          >
            {events.map((evt) => {
              const config = CATEGORY_CONFIG[evt.category] || CATEGORY_CONFIG.routine;

              return (
                <div
                  key={evt.id}
                  style={{
                    backgroundColor: 'rgba(10, 5, 2, 0.65)',
                    border: '1px solid rgba(255, 120, 0, 0.15)',
                    borderRadius: '6px',
                    padding: '5px 8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '6px',
                    flexShrink: 0,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0, flex: 1 }}>
                    <span
                      style={{
                        fontFamily: "'Space Grotesk', monospace",
                        fontSize: '9.5px',
                        fontWeight: 700,
                        padding: '1px 5px',
                        borderRadius: '4px',
                        backgroundColor: config.bg,
                        color: config.color,
                        border: `1px solid ${config.color}40`,
                        flexShrink: 0,
                      }}
                    >
                      {evt.durationMinutes >= 60
                        ? `${(evt.durationMinutes / 60).toFixed(1)}h`
                        : `${evt.durationMinutes}m`}
                    </span>

                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div
                        style={{
                          fontSize: '10.5px',
                          fontWeight: 700,
                          color: '#ffffff',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          lineHeight: '1.2',
                        }}
                      >
                        {evt.title}
                      </div>
                      <div style={{ fontSize: '8.5px', color: 'rgba(255, 170, 43, 0.65)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <span>{evt.startTime}–{evt.endTime}</span>
                        <span>•</span>
                        <span style={{ color: config.color }}>{config.code}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      onDeleteEvent(evt.id);
                      sound.playDialClick(900);
                    }}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'rgba(255, 170, 43, 0.35)',
                      padding: '3px',
                      cursor: 'pointer',
                    }}
                    title="Prune Record"
                  >
                    <Trash2 size={11} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 4. MODAL DIALOG: LOG CUSTOM ENTRY */}
      {isFormOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 100,
            backgroundColor: 'rgba(8, 3, 1, 0.88)',
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
            boxSizing: 'border-box',
          }}
        >
          <div
            style={{
              width: '100%',
              maxWidth: '360px',
              background: '#150a04',
              border: '1px solid rgba(255, 136, 0, 0.5)',
              boxShadow: '0 0 25px rgba(255, 106, 0, 0.25)',
              borderRadius: '14px',
              padding: '14px',
              boxSizing: 'border-box',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(255, 120, 0, 0.2)', paddingBottom: '6px' }}>
              <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: '12px', fontWeight: 700, color: '#fff', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                Log Custom Temporal Block
              </div>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                style={{ background: 'none', border: 'none', color: '#ffaa2b', cursor: 'pointer', padding: '3px' }}
              >
                <X size={15} />
              </button>
            </div>

            <form onSubmit={handleCustomSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <input
                type="text"
                placeholder="Block Title (e.g. System Architecture, Deep Learning)"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                required
                style={{
                  width: '100%',
                  backgroundColor: 'rgba(0, 0, 0, 0.7)',
                  border: '1px solid rgba(255, 120, 0, 0.4)',
                  borderRadius: '6px',
                  padding: '7px 9px',
                  fontSize: '11px',
                  color: '#ffffff',
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />

              {/* Category selector */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '3px' }}>
                {(Object.keys(CATEGORY_CONFIG) as TimelineCategory[]).map((cat) => {
                  const config = CATEGORY_CONFIG[cat];
                  const isSelected = customCategory === cat;

                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCustomCategory(cat)}
                      style={{
                        padding: '3px 7px',
                        borderRadius: '5px',
                        fontSize: '9px',
                        fontFamily: "'Space Grotesk', sans-serif",
                        fontWeight: 700,
                        backgroundColor: isSelected ? 'rgba(255, 106, 0, 0.35)' : 'rgba(0, 0, 0, 0.5)',
                        border: isSelected ? '1px solid #ff6a00' : '1px solid rgba(255, 106, 0, 0.2)',
                        color: isSelected ? '#ffffff' : 'rgba(255, 170, 43, 0.7)',
                        cursor: 'pointer',
                      }}
                    >
                      {config.label}
                    </button>
                  );
                })}
              </div>

              {/* Duration Selector */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '9.5px' }}>
                <span style={{ color: 'rgba(255, 170, 43, 0.75)' }}>Duration:</span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2px' }}>
                  {DURATIONS.map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setCustomDuration(d)}
                      style={{
                        padding: '2px 5px',
                        borderRadius: '4px',
                        fontSize: '9.5px',
                        fontFamily: 'monospace',
                        backgroundColor: customDuration === d ? '#ff6a00' : 'rgba(0, 0, 0, 0.5)',
                        border: customDuration === d ? '1px solid #ffaa2b' : '1px solid rgba(255, 106, 0, 0.2)',
                        color: customDuration === d ? '#ffffff' : 'rgba(255, 170, 43, 0.7)',
                        cursor: 'pointer',
                      }}
                    >
                      {d >= 60 ? `${(d / 60).toFixed(0)}h` : `${d}m`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Energy Rating */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '9.5px' }}>
                <span style={{ color: 'rgba(255, 170, 43, 0.75)' }}>Energy Rating:</span>
                <div style={{ display: 'flex', gap: '3px' }}>
                  {[1, 2, 3, 4, 5].map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setCustomEnergy(lvl)}
                      style={{
                        padding: '2px 6px',
                        borderRadius: '4px',
                        fontSize: '9.5px',
                        fontFamily: 'monospace',
                        backgroundColor: customEnergy >= lvl ? 'rgba(255, 106, 0, 0.35)' : 'rgba(0, 0, 0, 0.5)',
                        border: customEnergy >= lvl ? '1px solid #ff6a00' : '1px solid rgba(255, 106, 0, 0.2)',
                        color: customEnergy >= lvl ? '#ffffff' : 'rgba(255, 170, 43, 0.4)',
                        cursor: 'pointer',
                      }}
                    >
                      {lvl}/5
                    </button>
                  ))}
                </div>
              </div>

              {/* Notes */}
              <input
                type="text"
                placeholder="Notes / key outcome (optional)..."
                value={customNotes}
                onChange={(e) => setCustomNotes(e.target.value)}
                style={{
                  width: '100%',
                  backgroundColor: 'rgba(0, 0, 0, 0.7)',
                  border: '1px solid rgba(255, 120, 0, 0.3)',
                  borderRadius: '6px',
                  padding: '6px 9px',
                  fontSize: '10.5px',
                  color: '#ffaa2b',
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />

              <button
                type="submit"
                style={{
                  padding: '7px',
                  borderRadius: '6px',
                  fontSize: '10.5px',
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontWeight: 700,
                  color: '#ffffff',
                  backgroundColor: '#ff6a00',
                  border: '1px solid #ffaa2b',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '4px',
                  marginTop: '2px',
                  cursor: 'pointer',
                }}
              >
                <Check size={13} />
                <span>COMMIT RECORD TO TIMELINE</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
