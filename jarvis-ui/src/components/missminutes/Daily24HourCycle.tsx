import React, { useState } from 'react';
import { Plus, Moon, Flame, BookOpen, Dumbbell, Coffee, Clock, Trash2, Calendar, Sparkles, CheckCircle2, X } from 'lucide-react';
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
  { label: string; color: string; bg: string; icon: typeof Flame }
> = {
  rest: { label: 'Rest & Sleep', color: '#c084fc', bg: 'rgba(192, 132, 252, 0.18)', icon: Moon },
  deep_work: { label: 'Deep Work', color: '#ff6a00', bg: 'rgba(255, 106, 0, 0.18)', icon: Flame },
  study: { label: 'Study & Skill', color: '#60a5fa', bg: 'rgba(96, 165, 250, 0.18)', icon: BookOpen },
  health: { label: 'Health & Vitality', color: '#34d399', bg: 'rgba(52, 211, 153, 0.18)', icon: Dumbbell },
  routine: { label: 'Routine & Living', color: '#cbd5e1', bg: 'rgba(203, 213, 225, 0.18)', icon: Coffee },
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
      title: `Overnight Sleep & Recovery (${hours}h)`,
      category: 'rest',
      durationMinutes,
      startTime: formatMins(startMinutes),
      endTime: formatMins(endMinutes),
      energyRating: 5,
      notes: 'Logged via 1-tap sleep preset',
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
        gap: '8px',
        color: '#ffaa2b',
        boxSizing: 'border-box',
        overflow: 'hidden',
      }}
    >
      {/* 1. COMPACT 24-HOUR CYCLE DIAL & PROGRESS GAUGE */}
      <div
        className="tva-panel"
        style={{
          padding: '8px 10px',
          borderRadius: '14px',
          display: 'flex',
          flexDirection: 'column',
          gap: '6px',
          flexShrink: 0,
        }}
      >
        {/* Header Row */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Clock size={15} color="#ff6a00" />
            <div>
              <div
                style={{
                  fontSize: '12px',
                  fontWeight: 700,
                  letterSpacing: '0.4px',
                  textTransform: 'uppercase',
                  color: '#fff',
                  lineHeight: '1.2',
                }}
                className="tva-glow-text"
              >
                24-Hour Cycle
              </div>
              <div style={{ fontSize: '9px', color: 'rgba(255, 170, 43, 0.8)', letterSpacing: '0.3px', textTransform: 'uppercase' }}>
                Day {dayNumber} of 30 • Cadence
              </div>
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '14px', fontWeight: 700, color: '#fff', fontFamily: 'monospace', lineHeight: '1.2' }}>
              {totalHours}h <span style={{ fontSize: '10px', color: 'rgba(255, 170, 43, 0.7)', fontWeight: 400 }}>/ 24.0h</span>
            </div>
            <div
              style={{
                fontSize: '9px',
                fontWeight: 700,
                color: '#ffaa2b',
                backgroundColor: 'rgba(255, 106, 0, 0.25)',
                padding: '1px 5px',
                borderRadius: '5px',
                display: 'inline-block',
                marginTop: '1px',
              }}
            >
              {percentComplete}% Logged ({remainingHours}h left)
            </div>
          </div>
        </div>

        {/* Multi-segment 24-hour visual bar */}
        <div
          style={{
            width: '100%',
            backgroundColor: 'rgba(0, 0, 0, 0.6)',
            border: '1px solid rgba(255, 106, 0, 0.35)',
            borderRadius: '999px',
            height: '8px',
            overflow: 'hidden',
            display: 'flex',
          }}
        >
          {totalMinutes > 0 ? (
            <>
              {categoryMinutes.rest > 0 && (
                <div
                  title={`Rest: ${(categoryMinutes.rest / 60).toFixed(1)}h`}
                  style={{
                    width: `${(categoryMinutes.rest / targetMinutes) * 100}%`,
                    backgroundColor: '#c084fc',
                    height: '100%',
                  }}
                />
              )}
              {categoryMinutes.deep_work > 0 && (
                <div
                  title={`Deep Work: ${(categoryMinutes.deep_work / 60).toFixed(1)}h`}
                  style={{
                    width: `${(categoryMinutes.deep_work / targetMinutes) * 100}%`,
                    backgroundColor: '#ff6a00',
                    height: '100%',
                  }}
                />
              )}
              {categoryMinutes.study > 0 && (
                <div
                  title={`Study: ${(categoryMinutes.study / 60).toFixed(1)}h`}
                  style={{
                    width: `${(categoryMinutes.study / targetMinutes) * 100}%`,
                    backgroundColor: '#60a5fa',
                    height: '100%',
                  }}
                />
              )}
              {categoryMinutes.health > 0 && (
                <div
                  title={`Health: ${(categoryMinutes.health / 60).toFixed(1)}h`}
                  style={{
                    width: `${(categoryMinutes.health / targetMinutes) * 100}%`,
                    backgroundColor: '#34d399',
                    height: '100%',
                  }}
                />
              )}
              {categoryMinutes.routine > 0 && (
                <div
                  title={`Routine: ${(categoryMinutes.routine / 60).toFixed(1)}h`}
                  style={{
                    width: `${(categoryMinutes.routine / targetMinutes) * 100}%`,
                    backgroundColor: '#cbd5e1',
                    height: '100%',
                  }}
                />
              )}
            </>
          ) : (
            <div style={{ width: '100%', height: '100%', backgroundColor: 'rgba(255, 106, 0, 0.1)' }} />
          )}
        </div>

        {/* Category Breakdown Chips (5-column compact row) */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(5, 1fr)',
            gap: '4px',
            textAlign: 'center',
          }}
        >
          {(Object.keys(CATEGORY_CONFIG) as TimelineCategory[]).map((catKey) => {
            const config = CATEGORY_CONFIG[catKey];
            const mins = categoryMinutes[catKey];
            const hrs = (mins / 60).toFixed(1);

            return (
              <div
                key={catKey}
                style={{
                  backgroundColor: 'rgba(0, 0, 0, 0.45)',
                  border: '1px solid rgba(255, 106, 0, 0.2)',
                  borderRadius: '8px',
                  padding: '3px 1px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
                  <span
                    style={{
                      width: '5px',
                      height: '5px',
                      borderRadius: '50%',
                      backgroundColor: config.color,
                      display: 'inline-block',
                    }}
                  />
                  <span style={{ fontSize: '8px', color: 'rgba(255, 170, 43, 0.8)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {config.label.split(' ')[0]}
                  </span>
                </div>
                <span style={{ fontFamily: 'monospace', fontWeight: 700, color: '#fff', fontSize: '10px' }}>
                  {hrs}h
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. INSTANT 1-TAP ACTION LOGGERS */}
      <div
        className="tva-panel"
        style={{
          padding: '8px 10px',
          borderRadius: '14px',
          display: 'flex',
          flexDirection: 'column',
          gap: '6px',
          flexShrink: 0,
        }}
      >
        {/* Sleep Presets Row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ fontSize: '10px', color: '#d8b4fe', fontWeight: 700, width: '42px', flexShrink: 0 }}>
            🌙 Sleep:
          </span>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '4px', flex: 1 }}>
            <button
              onClick={() => handleQuickSleep(7)}
              className="tva-btn"
              style={{
                padding: '5px 2px',
                borderRadius: '8px',
                fontSize: '10px',
                fontWeight: 700,
                color: '#e9d5ff',
                borderColor: 'rgba(192, 132, 252, 0.4)',
                textAlign: 'center',
              }}
            >
              7h Sleep
            </button>
            <button
              onClick={() => handleQuickSleep(7.5)}
              className="tva-btn"
              style={{
                padding: '5px 2px',
                borderRadius: '8px',
                fontSize: '10px',
                fontWeight: 700,
                color: '#e9d5ff',
                borderColor: 'rgba(192, 132, 252, 0.4)',
                textAlign: 'center',
              }}
            >
              7.5h Sleep
            </button>
            <button
              onClick={() => handleQuickSleep(8)}
              className="tva-btn active"
              style={{
                padding: '5px 2px',
                borderRadius: '8px',
                fontSize: '10px',
                fontWeight: 700,
                color: '#ffffff',
                borderColor: '#c084fc',
                textAlign: 'center',
              }}
            >
              8h Sleep
            </button>
          </div>
        </div>

        {/* Daytime Focus Blocks (4-column row) */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ fontSize: '10px', color: '#ffd080', fontWeight: 700, width: '42px', flexShrink: 0 }}>
            ⚡ Day:
          </span>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '4px', flex: 1 }}>
            <button
              onClick={() => handleQuickBlock('Deep Coding & Work', 'deep_work', 45, 5)}
              className="tva-btn"
              style={{
                padding: '5px 2px',
                borderRadius: '8px',
                fontSize: '9.5px',
                fontWeight: 700,
                color: '#ffedd5',
                textAlign: 'center',
              }}
            >
              🔥 +45m Deep
            </button>

            <button
              onClick={() => handleQuickBlock('Technical Study', 'study', 30, 4)}
              className="tva-btn"
              style={{
                padding: '5px 2px',
                borderRadius: '8px',
                fontSize: '9.5px',
                fontWeight: 700,
                color: '#dbeafe',
                textAlign: 'center',
              }}
            >
              📚 +30m Study
            </button>

            <button
              onClick={() => handleQuickBlock('Workout & Health', 'health', 45, 4)}
              className="tva-btn"
              style={{
                padding: '5px 2px',
                borderRadius: '8px',
                fontSize: '9.5px',
                fontWeight: 700,
                color: '#d1fae5',
                textAlign: 'center',
              }}
            >
              🏃 +45m Gym
            </button>

            <button
              onClick={() => handleQuickBlock('Meal & Routine', 'routine', 30, 3)}
              className="tva-btn"
              style={{
                padding: '5px 2px',
                borderRadius: '8px',
                fontSize: '9.5px',
                fontWeight: 700,
                color: '#f1f5f9',
                textAlign: 'center',
              }}
            >
              ⚙️ +30m Meal
            </button>
          </div>
        </div>

        {/* Action Row: Custom Block / Timer */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px', paddingTop: '2px' }}>
          <button
            onClick={() => {
              setIsFormOpen(true);
              sound.playDialClick(1300);
            }}
            className="tva-btn"
            style={{
              padding: '5px 8px',
              borderRadius: '8px',
              fontSize: '10px',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <Plus size={11} />
            <span>+ Custom Block</span>
          </button>

          {onOpenTimer && (
            <button
              onClick={onOpenTimer}
              className="tva-btn active"
              style={{
                padding: '5px 10px',
                borderRadius: '8px',
                fontSize: '10px',
                fontWeight: 700,
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              <Clock size={11} />
              <span>Open Focus Timer</span>
            </button>
          )}
        </div>
      </div>

      {/* 3. TODAY'S CHRONOLOGICAL 24-HOUR FEED (FILLS REMAINING SINGLE VIEWPORT SPACE) */}
      <div
        className="tva-panel"
        style={{
          padding: '8px 10px',
          borderRadius: '14px',
          display: 'flex',
          flexDirection: 'column',
          gap: '6px',
          flex: 1,
          minHeight: 0,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid rgba(255, 106, 0, 0.25)',
            paddingBottom: '4px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <Calendar size={12} color="#ff6a00" />
            <span style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.4px', color: '#fff' }}>
              Today&apos;s Timeline
            </span>
          </div>
          <span style={{ fontSize: '11px', color: '#ffd080', fontFamily: 'monospace', fontWeight: 700 }}>
            {totalHours}h / 24h ({events.length} {events.length === 1 ? 'block' : 'blocks'})
          </span>
        </div>

        {events.length === 0 ? (
          <div
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '11px',
              color: 'rgba(255, 170, 43, 0.6)',
              fontStyle: 'italic',
              textAlign: 'center',
              padding: '10px',
            }}
          >
            No blocks logged yet today. Tap 7h/8h Sleep or +45m Deep Work above!
          </div>
        ) : (
          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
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
                    backgroundColor: 'rgba(0, 0, 0, 0.45)',
                    border: '1px solid rgba(255, 106, 0, 0.22)',
                    borderRadius: '10px',
                    padding: '6px 8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '8px',
                    flexShrink: 0,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, flex: 1 }}>
                    <span
                      style={{
                        fontFamily: 'monospace',
                        fontSize: '10px',
                        fontWeight: 700,
                        padding: '2px 6px',
                        borderRadius: '6px',
                        backgroundColor: config.bg,
                        color: config.color,
                        border: `1px solid ${config.color}50`,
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
                          fontSize: '11px',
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
                      <div style={{ fontSize: '9px', color: 'rgba(255, 170, 43, 0.75)', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '1px' }}>
                        <span>{evt.startTime}–{evt.endTime}</span>
                        <span>•</span>
                        <span style={{ color: config.color, fontWeight: 600 }}>{config.label.split(' ')[0]}</span>
                        <span>•</span>
                        <span>⚡{evt.energyRating}/5</span>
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
                      color: 'rgba(255, 170, 43, 0.45)',
                      padding: '4px',
                      cursor: 'pointer',
                    }}
                    title="Remove Event"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 4. MODAL OVERLAY FOR CUSTOM TASK ENTRY (PREVENTS SINGLE VIEWPORT COLLAPSE) */}
      {isFormOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 100,
            backgroundColor: 'rgba(10, 4, 1, 0.82)',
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
            className="tva-panel"
            style={{
              width: '100%',
              maxWidth: '380px',
              padding: '16px',
              borderRadius: '18px',
              boxSizing: 'border-box',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(255, 106, 0, 0.25)', paddingBottom: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Sparkles size={14} color="#ff6a00" />
                <span style={{ fontSize: '13px', fontWeight: 700, color: '#fff', textTransform: 'uppercase' }}>
                  Log Custom Block
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                style={{ background: 'none', border: 'none', color: '#ffaa2b', cursor: 'pointer', padding: '4px' }}
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleCustomSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <input
                type="text"
                placeholder="Task name (e.g. System Design, Problem Set)"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                required
                style={{
                  width: '100%',
                  backgroundColor: 'rgba(0, 0, 0, 0.6)',
                  border: '1px solid rgba(255, 106, 0, 0.4)',
                  borderRadius: '10px',
                  padding: '8px 10px',
                  fontSize: '12px',
                  color: '#ffffff',
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />

              {/* Category selection */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                {(Object.keys(CATEGORY_CONFIG) as TimelineCategory[]).map((cat) => {
                  const config = CATEGORY_CONFIG[cat];
                  const isSelected = customCategory === cat;

                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCustomCategory(cat)}
                      style={{
                        padding: '4px 8px',
                        borderRadius: '6px',
                        fontSize: '10px',
                        fontWeight: 600,
                        backgroundColor: isSelected ? 'rgba(255, 106, 0, 0.35)' : 'rgba(0, 0, 0, 0.4)',
                        border: isSelected ? '1px solid #ff6a00' : '1px solid rgba(255, 106, 0, 0.2)',
                        color: isSelected ? '#ffffff' : 'rgba(255, 170, 43, 0.75)',
                        cursor: 'pointer',
                      }}
                    >
                      {config.label.split(' ')[0]}
                    </button>
                  );
                })}
              </div>

              {/* Duration Selector */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '10px' }}>
                <span style={{ color: 'rgba(255, 170, 43, 0.8)' }}>Duration:</span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '3px' }}>
                  {DURATIONS.map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setCustomDuration(d)}
                      style={{
                        padding: '2px 6px',
                        borderRadius: '6px',
                        fontSize: '10px',
                        fontFamily: 'monospace',
                        backgroundColor: customDuration === d ? '#ff6a00' : 'rgba(0, 0, 0, 0.4)',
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

              {/* Energy Level */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '10px' }}>
                <span style={{ color: 'rgba(255, 170, 43, 0.8)' }}>Energy Rating:</span>
                <div style={{ display: 'flex', gap: '3px' }}>
                  {[1, 2, 3, 4, 5].map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setCustomEnergy(lvl)}
                      style={{
                        padding: '2px 6px',
                        borderRadius: '6px',
                        fontSize: '10px',
                        fontFamily: 'monospace',
                        backgroundColor: customEnergy >= lvl ? 'rgba(255, 106, 0, 0.35)' : 'rgba(0, 0, 0, 0.4)',
                        border: customEnergy >= lvl ? '1px solid #ff6a00' : '1px solid rgba(255, 106, 0, 0.2)',
                        color: customEnergy >= lvl ? '#ffffff' : 'rgba(255, 170, 43, 0.4)',
                        cursor: 'pointer',
                      }}
                    >
                      ⚡{lvl}
                    </button>
                  ))}
                </div>
              </div>

              {/* Notes */}
              <input
                type="text"
                placeholder="Notes / key output (optional)..."
                value={customNotes}
                onChange={(e) => setCustomNotes(e.target.value)}
                style={{
                  width: '100%',
                  backgroundColor: 'rgba(0, 0, 0, 0.6)',
                  border: '1px solid rgba(255, 106, 0, 0.3)',
                  borderRadius: '10px',
                  padding: '6px 10px',
                  fontSize: '11px',
                  color: '#ffaa2b',
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />

              <button
                type="submit"
                className="tva-btn active"
                style={{
                  padding: '8px',
                  borderRadius: '10px',
                  fontSize: '11px',
                  fontWeight: 700,
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '5px',
                  marginTop: '2px',
                }}
              >
                <CheckCircle2 size={13} />
                <span>Commit Block to 24-Hour Cycle</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
