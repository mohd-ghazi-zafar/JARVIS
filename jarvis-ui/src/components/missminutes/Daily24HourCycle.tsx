import React, { useState } from 'react';
import { Plus, X, Check, Timer } from 'lucide-react';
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
  { label: string; code: string; color: string }
> = {
  rest: { label: 'Rest & Sleep', code: 'REST', color: '#c084fc' },
  deep_work: { label: 'Deep Work', code: 'DEEP', color: '#ff6a00' },
  study: { label: 'Study & Skill', code: 'STUDY', color: '#38bdf8' },
  health: { label: 'Health & Vitality', code: 'HEALTH', color: '#34d399' },
  routine: { label: 'Routine & Living', code: 'ROUTINE', color: '#94a3b8' },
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

  // Day Number calculation
  const startMs = new Date(experimentStartDate).getTime();
  const dayNumber = Math.max(1, Math.min(30, Math.floor((nowMs - startMs) / 86400000) + 1));

  // Compute Category Hours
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

  // Helper to format minutes into a 12h time string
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

  // Instant 1-Tap Activity Logger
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

  // 24 Segmented Hourly Indicator Blocks
  const hourlySegments = Array.from({ length: 24 }, (_, idx) => {
    const minuteThreshold = (idx + 1) * 60;
    return totalMinutes >= minuteThreshold;
  });

  return (
    <div className="w-full h-full flex flex-col gap-2 font-mono text-[#ffaa2b] overflow-hidden select-none">
      {/* 1. 24-HOUR CYCLE MONITOR */}
      <section className="flex flex-col gap-1 pb-2 border-b border-orange-500/25 shrink-0">
        <div className="flex items-center justify-between">
          <div className="text-[12px] font-bold text-orange-200 tracking-wider">
            24-Hour Cycle Monitor
          </div>
          <div className="text-[9.5px] text-orange-400/80">
            Day {dayNumber} of 30 · Total Cadence Tracking
          </div>
        </div>

        <div className="flex items-baseline justify-between mt-0.5">
          <div className="text-[13px] font-bold text-orange-100">
            {totalHours}h / 24.0h{' '}
            <span className="text-orange-400 font-normal text-[10px]">
              {percentComplete}% Accounted
            </span>
          </div>
          <div className="text-[9.5px] text-orange-400/80">
            {remainingHours}h unlogged · {events.length} {events.length === 1 ? 'block' : 'blocks'} committed
          </div>
        </div>

        {/* 24-Hour Segmented Phosphor Bar */}
        <div className="flex flex-col gap-0.5 mt-1">
          <div className="grid grid-cols-24 gap-[2px] w-full h-[7px] bg-[#0c0502] p-[1px] border border-orange-500/30 rounded-[2px]">
            {hourlySegments.map((isFilled, idx) => (
              <div
                key={idx}
                className="h-full rounded-[1px] transition-colors"
                style={{
                  backgroundColor: isFilled ? '#ffaa2b' : 'rgba(255, 140, 0, 0.08)',
                  boxShadow: isFilled ? '0 0 4px #ffaa2b' : 'none',
                }}
              />
            ))}
          </div>
          <div className="flex justify-between text-[7.5px] text-orange-400/60 px-0.5 font-mono">
            <span>0h</span>
            <span>6h</span>
            <span>12h</span>
            <span>18h</span>
            <span>24h</span>
          </div>
        </div>

        {/* 5-Category Breakdown Monospace Grid */}
        <div className="grid grid-cols-5 gap-1 text-[9px] pt-1 text-orange-300">
          <div>
            <span className="text-orange-400/60 block text-[7.5px]">REST</span>
            <span className="font-bold">{(categoryMinutes.rest / 60).toFixed(1)}h</span>
          </div>
          <div>
            <span className="text-orange-400/60 block text-[7.5px]">DEEP</span>
            <span className="font-bold">{(categoryMinutes.deep_work / 60).toFixed(1)}h</span>
          </div>
          <div>
            <span className="text-orange-400/60 block text-[7.5px]">STUDY</span>
            <span className="font-bold">{(categoryMinutes.study / 60).toFixed(1)}h</span>
          </div>
          <div>
            <span className="text-orange-400/60 block text-[7.5px]">HEALTH</span>
            <span className="font-bold">{(categoryMinutes.health / 60).toFixed(1)}h</span>
          </div>
          <div>
            <span className="text-orange-400/60 block text-[7.5px]">ROUTINE</span>
            <span className="font-bold">{(categoryMinutes.routine / 60).toFixed(1)}h</span>
          </div>
        </div>
      </section>

      {/* 2. INSTANT 1-TAP BLOCK LOGGERS */}
      <section className="flex flex-col gap-1 pb-2 border-b border-orange-500/25 shrink-0">
        <div className="flex items-center justify-between">
          <div className="text-[11px] font-bold text-orange-200 tracking-wider">
            Instant 1-Tap Block Loggers
          </div>
          <div className="text-[9px] text-orange-400/70">
            One tap commits to timeline
          </div>
        </div>

        {/* Sleep Presets */}
        <div className="flex flex-col gap-0.5">
          <div className="text-[9px] text-orange-400/80">
            Overnight Sleep (Log Morning After):
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {[7, 7.5, 8].map((hrs) => (
              <button
                key={hrs}
                onClick={() => handleQuickSleep(hrs)}
                className="tva-term-btn"
              >
                {hrs}h Sleep
              </button>
            ))}
          </div>
        </div>

        {/* Daytime Sprints */}
        <div className="flex flex-col gap-0.5 mt-0.5">
          <div className="text-[9px] text-orange-400/80">
            Daytime Sprints & Routines:
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            <button
              onClick={() => handleQuickBlock('Code & Deep Work', 'deep_work', 45, 5)}
              className="tva-term-btn"
            >
              +45m Code
            </button>
            <button
              onClick={() => handleQuickBlock('Study & Skill', 'study', 30, 4)}
              className="tva-term-btn"
            >
              +30m Study
            </button>
            <button
              onClick={() => handleQuickBlock('Workout & Body', 'health', 45, 4)}
              className="tva-term-btn"
            >
              +45m Workout
            </button>
            <button
              onClick={() => handleQuickBlock('Meal & Routine', 'routine', 30, 3)}
              className="tva-term-btn"
            >
              +30m Meal
            </button>
          </div>
        </div>

        {/* Action Keys */}
        <div className="grid grid-cols-2 gap-1.5 mt-0.5">
          <button
            onClick={() => {
              setIsFormOpen(true);
              sound.playDialClick(1300);
            }}
            className="tva-term-btn"
            style={{ color: '#ffd080' }}
          >
            <Plus size={11} className="mr-1 inline" />
            + Custom Task Entry...
          </button>

          {onOpenTimer && (
            <button
              onClick={onOpenTimer}
              className="tva-term-btn"
              style={{ color: '#ffffff', backgroundColor: 'rgba(255, 106, 0, 0.22)' }}
            >
              <Timer size={11} className="mr-1 inline" />
              Open Live Timer
            </button>
          )}
        </div>
      </section>

      {/* 3. TODAY'S TIMELINE CHRONOLOGY (FLEX EXPANDS TO FIT REMAINING VIEWPORT) */}
      <section className="flex flex-col gap-1 flex-1 min-h-0 overflow-hidden">
        <div className="flex items-center justify-between pb-1 border-b border-orange-500/20 shrink-0">
          <div className="text-[11px] font-bold text-orange-200 tracking-wider">
            Today&apos;s Timeline Chronology
          </div>
          <div className="text-[9.5px] text-orange-400 font-bold">
            {totalHours}h / 24h
          </div>
        </div>

        {events.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-[9.5px] text-orange-400/50 italic text-center p-3">
            <div>&gt; NO TEMPORAL BLOCKS COMMITTED TODAY</div>
            <div className="text-[8px] text-orange-400/35 mt-1">
              Tap any sleep or daytime button above to record your hours
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col gap-1.5 overflow-y-auto pr-0.5 min-h-0">
            {events.map((evt) => {
              const config = CATEGORY_CONFIG[evt.category] || CATEGORY_CONFIG.routine;

              return (
                <div
                  key={evt.id}
                  className="flex items-center justify-between py-1.5 px-2 bg-orange-950/25 border border-orange-500/20 rounded-[4px] shrink-0 hover:border-orange-500/40 transition-colors"
                >
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <span
                      className="px-1.5 py-0.5 bg-orange-500/20 border border-orange-500/40 text-orange-200 font-bold text-[10px] rounded-[3px] shrink-0"
                    >
                      {evt.durationMinutes >= 60
                        ? `${(evt.durationMinutes / 60).toFixed(1)}h`
                        : `${evt.durationMinutes}m`}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="text-orange-100 font-bold truncate text-[10.5px]">
                        {evt.title}
                      </div>
                      <div className="text-orange-400/70 text-[8.5px] flex items-center gap-1.5">
                        <span>{evt.startTime} - {evt.endTime}</span>
                        <span>·</span>
                        <span style={{ color: config.color }}>{config.label}</span>
                        {evt.energyRating && (
                          <>
                            <span>·</span>
                            <span>⚡ {evt.energyRating}/5</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      onDeleteEvent(evt.id);
                      sound.playDialClick(900);
                    }}
                    className="text-orange-400/40 hover:text-red-400 active:text-red-300 p-1 text-[11px] ml-1 shrink-0 transition-colors"
                    title="Prune Block"
                  >
                    [✕]
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 4. MODAL: LOG CUSTOM ENTRY */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 select-auto">
          <div className="w-full max-w-[340px] bg-[#120703] border border-orange-500/60 rounded-lg p-3.5 flex flex-col gap-2.5 shadow-[0_0_25px_rgba(255,106,0,0.3)]">
            <div className="flex items-center justify-between border-b border-orange-500/30 pb-1.5">
              <span className="font-bold text-[11px] text-orange-100 uppercase tracking-wider">
                Log Custom Temporal Block
              </span>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="text-orange-400 hover:text-orange-200"
              >
                <X size={14} />
              </button>
            </div>

            <form onSubmit={handleCustomSubmit} className="flex flex-col gap-2">
              <input
                type="text"
                placeholder="Task Title (e.g. Architecture, Learning)"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                required
                className="w-full bg-black/80 border border-orange-500/40 rounded px-2 py-1.5 text-[11px] text-white outline-none focus:border-orange-400"
              />

              {/* Category selector */}
              <div className="flex flex-wrap gap-1">
                {(Object.keys(CATEGORY_CONFIG) as TimelineCategory[]).map((cat) => {
                  const config = CATEGORY_CONFIG[cat];
                  const isSelected = customCategory === cat;

                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCustomCategory(cat)}
                      className="px-2 py-0.5 rounded text-[8.5px] font-bold border transition-colors"
                      style={{
                        backgroundColor: isSelected ? 'rgba(255, 106, 0, 0.4)' : 'rgba(0, 0, 0, 0.6)',
                        borderColor: isSelected ? '#ffaa2b' : 'rgba(255, 106, 0, 0.25)',
                        color: isSelected ? '#ffffff' : 'rgba(255, 170, 43, 0.7)',
                      }}
                    >
                      {config.label}
                    </button>
                  );
                })}
              </div>

              {/* Duration presets */}
              <div className="flex items-center justify-between text-[9px]">
                <span className="text-orange-400/80">Duration:</span>
                <div className="flex flex-wrap gap-1">
                  {DURATIONS.map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setCustomDuration(d)}
                      className={`px-1.5 py-0.5 rounded text-[9px] border ${
                        customDuration === d
                          ? 'bg-orange-500 text-white border-orange-300 font-bold'
                          : 'bg-black/60 text-orange-400/70 border-orange-500/25'
                      }`}
                    >
                      {d >= 60 ? `${(d / 60).toFixed(0)}h` : `${d}m`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Energy Rating */}
              <div className="flex items-center justify-between text-[9px]">
                <span className="text-orange-400/80">Energy:</span>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setCustomEnergy(lvl)}
                      className={`px-2 py-0.5 rounded text-[9px] border ${
                        customEnergy >= lvl
                          ? 'bg-orange-500/40 border-orange-500 text-white font-bold'
                          : 'bg-black/60 border-orange-500/20 text-orange-400/40'
                      }`}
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
                className="w-full bg-black/80 border border-orange-500/30 rounded px-2 py-1 text-[10px] text-orange-200 outline-none"
              />

              <button
                type="submit"
                className="w-full py-1.5 mt-1 bg-orange-600 hover:bg-orange-500 active:bg-orange-700 text-white font-bold text-[10.5px] rounded border border-orange-300 flex items-center justify-center gap-1"
              >
                <Check size={12} />
                <span>COMMIT BLOCK TO TIMELINE</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
