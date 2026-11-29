import React, { useState } from 'react';
import { Plus, Moon, Flame, BookOpen, Dumbbell, Coffee, Clock, Trash2, Calendar, Sparkles, CheckCircle2 } from 'lucide-react';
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
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        color: '#ffaa2b',
        boxSizing: 'border-box',
      }}
    >
      {/* 1. 24-HOUR CYCLE DIAL & PROGRESS GAUGE */}
      <div className="tva-panel" style={{ padding: '16px', borderRadius: '18px' }}>
        {/* Header Row */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid rgba(255, 106, 0, 0.25)',
            paddingBottom: '10px',
            marginBottom: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Clock size={18} color="#ff6a00" />
            <div>
              <div
                style={{
                  fontSize: '14px',
                  fontWeight: 700,
                  letterSpacing: '0.5px',
                  textTransform: 'uppercase',
                  color: '#fff',
                }}
                className="tva-glow-text"
              >
                24-Hour Cycle Monitor
              </div>
              <div style={{ fontSize: '11px', color: 'rgba(255, 170, 43, 0.8)', letterSpacing: '0.4px', textTransform: 'uppercase' }}>
                Day {dayNumber} of 30 • Total Cadence
              </div>
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '18px', fontWeight: 700, color: '#fff', fontFamily: 'monospace' }}>
              {totalHours}h <span style={{ fontSize: '12px', color: 'rgba(255, 170, 43, 0.7)', fontWeight: 400 }}>/ 24.0h</span>
            </div>
            <div
              style={{
                fontSize: '10px',
                fontWeight: 700,
                color: '#ffaa2b',
                backgroundColor: 'rgba(255, 106, 0, 0.2)',
                padding: '2px 6px',
                borderRadius: '6px',
                display: 'inline-block',
                marginTop: '2px',
              }}
            >
              {percentComplete}% Accounted
            </div>
          </div>
        </div>

        {/* Multi-segment 24-hour visual bar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '12px' }}>
          <div
            style={{
              width: '100%',
              backgroundColor: 'rgba(0, 0, 0, 0.6)',
              border: '1px solid rgba(255, 106, 0, 0.35)',
              borderRadius: '999px',
              height: '14px',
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
                      transition: 'width 0.3s ease',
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
                      transition: 'width 0.3s ease',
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
                      transition: 'width 0.3s ease',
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
                      transition: 'width 0.3s ease',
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
                      transition: 'width 0.3s ease',
                    }}
                  />
                )}
              </>
            ) : (
              <div style={{ width: '100%', height: '100%', backgroundColor: 'rgba(255, 106, 0, 0.1)' }} />
            )}
          </div>

          {/* Subtitle / remaining */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: '11px',
              color: 'rgba(255, 170, 43, 0.85)',
            }}
          >
            <span>
              {remainingMinutes > 0 ? `${remainingHours}h unlogged time remaining` : 'Full 24-hour cycle recorded!'}
            </span>
            <span style={{ fontFamily: 'monospace', color: '#ffd080' }}>
              {events.length} {events.length === 1 ? 'block' : 'blocks'} committed
            </span>
          </div>
        </div>

        {/* Category Breakdown Chips (Mobile 5-column grid) */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(5, 1fr)',
            gap: '6px',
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
                  border: '1px solid rgba(255, 106, 0, 0.25)',
                  borderRadius: '12px',
                  padding: '6px 2px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                  <span
                    style={{
                      width: '6px',
                      height: '6px',
                      borderRadius: '50%',
                      backgroundColor: config.color,
                      display: 'inline-block',
                    }}
                  />
                  <span style={{ fontSize: '9px', color: 'rgba(255, 170, 43, 0.8)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {config.label.split(' ')[0]}
                  </span>
                </div>
                <span style={{ fontFamily: 'monospace', fontWeight: 700, color: '#fff', fontSize: '11px', marginTop: '2px' }}>
                  {hrs}h
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. RAPID 1-TAP LOGGERS (SLEEP & DAILY HABITS) */}
      <div className="tva-panel" style={{ padding: '16px', borderRadius: '18px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid rgba(255, 106, 0, 0.25)',
            paddingBottom: '8px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Sparkles size={14} color="#ff6a00" />
            <span style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.4px', color: '#fff' }}>
              Instant 1-Tap Loggers
            </span>
          </div>
          <span style={{ fontSize: '10px', color: 'rgba(255, 170, 43, 0.7)' }}>One tap commits</span>
        </div>

        {/* Sleep Presets */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <div style={{ fontSize: '11px', color: '#d8b4fe', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Moon size={12} />
            <span>Overnight Sleep (Log Morning After):</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
            <button
              onClick={() => handleQuickSleep(7)}
              className="tva-btn"
              style={{
                padding: '8px 4px',
                borderRadius: '12px',
                fontSize: '11px',
                fontWeight: 700,
                color: '#e9d5ff',
                borderColor: 'rgba(192, 132, 252, 0.4)',
              }}
            >
              🌙 7h Sleep
            </button>
            <button
              onClick={() => handleQuickSleep(7.5)}
              className="tva-btn"
              style={{
                padding: '8px 4px',
                borderRadius: '12px',
                fontSize: '11px',
                fontWeight: 700,
                color: '#e9d5ff',
                borderColor: 'rgba(192, 132, 252, 0.4)',
              }}
            >
              🌙 7.5h Sleep
            </button>
            <button
              onClick={() => handleQuickSleep(8)}
              className="tva-btn active"
              style={{
                padding: '8px 4px',
                borderRadius: '12px',
                fontSize: '11px',
                fontWeight: 700,
                color: '#ffffff',
                borderColor: '#c084fc',
              }}
            >
              🌙 8h Sleep
            </button>
          </div>
        </div>

        {/* Daytime Focus & Living Presets (2x2 Grid) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '2px' }}>
          <div style={{ fontSize: '11px', color: '#ffd080', fontWeight: 700 }}>Daytime Sprints & Routines:</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
            <button
              onClick={() => handleQuickBlock('Deep Coding & Engineering', 'deep_work', 45, 5)}
              className="tva-btn"
              style={{
                padding: '10px 8px',
                borderRadius: '12px',
                fontSize: '11px',
                fontWeight: 700,
                color: '#ffedd5',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
              }}
            >
              <span>🔥</span> +45m Deep Work
            </button>

            <button
              onClick={() => handleQuickBlock('Technical Study & Research', 'study', 30, 4)}
              className="tva-btn"
              style={{
                padding: '10px 8px',
                borderRadius: '12px',
                fontSize: '11px',
                fontWeight: 700,
                color: '#dbeafe',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
              }}
            >
              <span>📚</span> +30m Study
            </button>

            <button
              onClick={() => handleQuickBlock('Workout / Physical Energy', 'health', 45, 4)}
              className="tva-btn"
              style={{
                padding: '10px 8px',
                borderRadius: '12px',
                fontSize: '11px',
                fontWeight: 700,
                color: '#d1fae5',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
              }}
            >
              <span>🏃</span> +45m Workout
            </button>

            <button
              onClick={() => handleQuickBlock('Meal & Living Routine', 'routine', 30, 3)}
              className="tva-btn"
              style={{
                padding: '10px 8px',
                borderRadius: '12px',
                fontSize: '11px',
                fontWeight: 700,
                color: '#f1f5f9',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
              }}
            >
              <span>⚙️</span> +30m Meal
            </button>
          </div>
        </div>

        {/* Action Bar: Custom Task or Open Chrono Timer */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingTop: '8px',
            borderTop: '1px solid rgba(255, 106, 0, 0.2)',
          }}
        >
          <button
            onClick={() => {
              setIsFormOpen(!isFormOpen);
              sound.playDialClick(1300);
            }}
            className="tva-btn"
            style={{
              padding: '8px 12px',
              borderRadius: '12px',
              fontSize: '11px',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <Plus size={13} />
            <span>{isFormOpen ? 'Close Custom' : 'Custom Block...'}</span>
          </button>

          {onOpenTimer && (
            <button
              onClick={onOpenTimer}
              className="tva-btn active"
              style={{
                padding: '8px 14px',
                borderRadius: '12px',
                fontSize: '11px',
                fontWeight: 700,
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <Clock size={13} />
              <span>Open Focus Timer</span>
            </button>
          )}
        </div>

        {/* Custom Form Expandable */}
        {isFormOpen && (
          <form
            onSubmit={handleCustomSubmit}
            style={{
              marginTop: '8px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
              paddingTop: '12px',
              borderTop: '1px solid rgba(255, 106, 0, 0.25)',
            }}
          >
            <input
              type="text"
              placeholder="Task name (e.g. System Design, Math Problem Set, Gym)"
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              required
              style={{
                width: '100%',
                backgroundColor: 'rgba(0, 0, 0, 0.6)',
                border: '1px solid rgba(255, 106, 0, 0.4)',
                borderRadius: '12px',
                padding: '10px 12px',
                fontSize: '13px',
                color: '#ffffff',
                outline: 'none',
                boxSizing: 'border-box',
              }}
            />

            {/* Category selection */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {(Object.keys(CATEGORY_CONFIG) as TimelineCategory[]).map((cat) => {
                const config = CATEGORY_CONFIG[cat];
                const isSelected = customCategory === cat;

                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCustomCategory(cat)}
                    style={{
                      padding: '5px 10px',
                      borderRadius: '8px',
                      fontSize: '11px',
                      fontWeight: 600,
                      backgroundColor: isSelected ? 'rgba(255, 106, 0, 0.35)' : 'rgba(0, 0, 0, 0.4)',
                      border: isSelected ? '1px solid #ff6a00' : '1px solid rgba(255, 106, 0, 0.2)',
                      color: isSelected ? '#ffffff' : 'rgba(255, 170, 43, 0.75)',
                      cursor: 'pointer',
                    }}
                  >
                    {config.label}
                  </button>
                );
              })}
            </div>

            {/* Duration Selector */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '11px' }}>
              <span style={{ color: 'rgba(255, 170, 43, 0.8)' }}>Duration:</span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                {DURATIONS.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setCustomDuration(d)}
                    style={{
                      padding: '3px 8px',
                      borderRadius: '8px',
                      fontSize: '11px',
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
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '11px' }}>
              <span style={{ color: 'rgba(255, 170, 43, 0.8)' }}>Energy Rating:</span>
              <div style={{ display: 'flex', gap: '4px' }}>
                {[1, 2, 3, 4, 5].map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setCustomEnergy(lvl)}
                    style={{
                      padding: '3px 8px',
                      borderRadius: '8px',
                      fontSize: '11px',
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
                borderRadius: '12px',
                padding: '8px 12px',
                fontSize: '12px',
                color: '#ffaa2b',
                outline: 'none',
                boxSizing: 'border-box',
              }}
            />

            <button
              type="submit"
              className="tva-btn active"
              style={{
                padding: '10px',
                borderRadius: '12px',
                fontSize: '12px',
                fontWeight: 700,
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                marginTop: '4px',
              }}
            >
              <CheckCircle2 size={14} />
              <span>Commit Block to 24-Hour Cycle</span>
            </button>
          </form>
        )}
      </div>

      {/* 3. TODAY'S CHRONOLOGICAL 24-HOUR FEED */}
      <div className="tva-panel" style={{ padding: '16px', borderRadius: '18px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid rgba(255, 106, 0, 0.25)',
            paddingBottom: '8px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Calendar size={14} color="#ff6a00" />
            <span style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.4px', color: '#fff' }}>
              Today&apos;s Timeline Chronology
            </span>
          </div>
          <span style={{ fontSize: '12px', color: '#ffd080', fontFamily: 'monospace', fontWeight: 700 }}>
            {totalHours}h / 24h
          </span>
        </div>

        {events.length === 0 ? (
          <div style={{ padding: '24px 12px', textAlign: 'center', fontSize: '12px', color: 'rgba(255, 170, 43, 0.6)', fontStyle: 'italic' }}>
            No activity blocks logged yet today. Tap <strong>7h/8h Sleep</strong> above or start a focus session!
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '280px', overflowY: 'auto' }}>
            {events.map((evt) => {
              const config = CATEGORY_CONFIG[evt.category] || CATEGORY_CONFIG.routine;

              return (
                <div
                  key={evt.id}
                  style={{
                    backgroundColor: 'rgba(0, 0, 0, 0.45)',
                    border: '1px solid rgba(255, 106, 0, 0.25)',
                    borderRadius: '14px',
                    padding: '10px 12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '10px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0, flex: 1 }}>
                    <span
                      style={{
                        fontFamily: 'monospace',
                        fontSize: '11px',
                        fontWeight: 700,
                        padding: '4px 8px',
                        borderRadius: '8px',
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
                          fontSize: '13px',
                          fontWeight: 700,
                          color: '#ffffff',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {evt.title}
                      </div>
                      <div style={{ fontSize: '10px', color: 'rgba(255, 170, 43, 0.75)', display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
                        <span>{evt.startTime} – {evt.endTime}</span>
                        <span>•</span>
                        <span style={{ color: config.color, fontWeight: 600 }}>{config.label}</span>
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
                      color: 'rgba(255, 170, 43, 0.4)',
                      padding: '6px',
                      cursor: 'pointer',
                    }}
                    title="Remove Event"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
