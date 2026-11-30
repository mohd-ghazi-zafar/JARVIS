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
  { label: string; code: string; color: string; bg: string; dot: string }
> = {
  rest: { label: 'Rest & Sleep', code: 'REST', color: '#c084fc', bg: 'rgba(192, 132, 252, 0.12)', dot: '#c084fc' },
  deep_work: { label: 'Deep Work', code: 'WORK', color: '#fbbf24', bg: 'rgba(251, 191, 36, 0.12)', dot: '#f59e0b' },
  study: { label: 'Study & Skill', code: 'STUDY', color: '#38bdf8', bg: 'rgba(56, 189, 248, 0.12)', dot: '#38bdf8' },
  health: { label: 'Health & Vitality', code: 'HEALTH', color: '#34d399', bg: 'rgba(52, 211, 153, 0.12)', dot: '#34d399' },
  routine: { label: 'Routine & Living', code: 'LIVING', color: '#94a3b8', bg: 'rgba(148, 163, 184, 0.12)', dot: '#94a3b8' },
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

  return (
    <div className="w-full h-full flex flex-col gap-2 overflow-hidden select-none">
      {/* 1. 24-HOUR CADENCE MONITOR CARD */}
      <section className="soft-card flex flex-col gap-1.5 shrink-0">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[12px] font-semibold text-stone-100 tracking-tight">
              24-Hour Cadence
            </div>
            <div className="text-[9.5px] text-stone-400 font-medium">
              Day {dayNumber} of 30 · {remainingHours}h uncommitted
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-[13px] font-bold text-stone-100 tracking-tight">
              {totalHours}h
            </span>
            <span className="text-[10px] text-stone-400">/ 24h</span>
            <span className="px-2 py-0.5 rounded-full text-[9px] font-semibold bg-amber-500/10 text-amber-300 border border-amber-500/20">
              {percentComplete}%
            </span>
          </div>
        </div>

        {/* Smooth Pill Progress Track */}
        <div className="flex flex-col gap-1 mt-0.5">
          <div className="w-full h-2 bg-[#171412] p-[1.5px] rounded-full border border-white/5 overflow-hidden flex">
            {totalMinutes > 0 ? (
              <>
                {categoryMinutes.rest > 0 && (
                  <div
                    style={{
                      width: `${(categoryMinutes.rest / targetMinutes) * 100}%`,
                      backgroundColor: '#c084fc',
                    }}
                    className="h-full first:rounded-l-full last:rounded-r-full transition-all"
                  />
                )}
                {categoryMinutes.deep_work > 0 && (
                  <div
                    style={{
                      width: `${(categoryMinutes.deep_work / targetMinutes) * 100}%`,
                      backgroundColor: '#f59e0b',
                    }}
                    className="h-full first:rounded-l-full last:rounded-r-full transition-all"
                  />
                )}
                {categoryMinutes.study > 0 && (
                  <div
                    style={{
                      width: `${(categoryMinutes.study / targetMinutes) * 100}%`,
                      backgroundColor: '#38bdf8',
                    }}
                    className="h-full first:rounded-l-full last:rounded-r-full transition-all"
                  />
                )}
                {categoryMinutes.health > 0 && (
                  <div
                    style={{
                      width: `${(categoryMinutes.health / targetMinutes) * 100}%`,
                      backgroundColor: '#34d399',
                    }}
                    className="h-full first:rounded-l-full last:rounded-r-full transition-all"
                  />
                )}
                {categoryMinutes.routine > 0 && (
                  <div
                    style={{
                      width: `${(categoryMinutes.routine / targetMinutes) * 100}%`,
                      backgroundColor: '#94a3b8',
                    }}
                    className="h-full first:rounded-l-full last:rounded-r-full transition-all"
                  />
                )}
              </>
            ) : (
              <div className="w-full h-full bg-white/[0.03] rounded-full" />
            )}
          </div>
          <div className="flex justify-between text-[8px] text-stone-500 font-medium px-1">
            <span>0h</span>
            <span>6h</span>
            <span>12h</span>
            <span>18h</span>
            <span>24h</span>
          </div>
        </div>

        {/* 5-Category Soft Tags Grid */}
        <div className="grid grid-cols-5 gap-1 pt-1 border-t border-white/5 text-[9px]">
          {(Object.keys(CATEGORY_CONFIG) as TimelineCategory[]).map((catKey) => {
            const config = CATEGORY_CONFIG[catKey];
            const hrs = (categoryMinutes[catKey] / 60).toFixed(1);

            return (
              <div key={catKey} className="flex flex-col">
                <span className="text-stone-400 text-[8px] flex items-center gap-1 font-medium">
                  <span
                    className="w-1.5 h-1.5 rounded-full shrink-0"
                    style={{ backgroundColor: config.dot }}
                  />
                  <span>{config.code}</span>
                </span>
                <span className="font-semibold text-stone-200 mt-0.5">{hrs}h</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* 2. INSTANT 1-TAP QUICK LOGGERS */}
      <section className="soft-card flex flex-col gap-1.5 shrink-0">
        {/* Sleep Presets */}
        <div className="flex flex-col gap-1">
          <div className="text-[9px] text-stone-400 font-medium flex items-center justify-between">
            <span>Overnight Sleep (Log Morning After):</span>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {[7, 7.5, 8].map((hrs) => (
              <button
                key={hrs}
                onClick={() => handleQuickSleep(hrs)}
                className="soft-btn"
              >
                {hrs}h Sleep
              </button>
            ))}
          </div>
        </div>

        {/* Daytime Focus Sprints */}
        <div className="flex flex-col gap-1 mt-0.5">
          <div className="text-[9px] text-stone-400 font-medium flex items-center justify-between">
            <span>Daytime Focus & Sprints:</span>
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            <button
              onClick={() => handleQuickBlock('Deep Work Session', 'deep_work', 45, 5)}
              className="soft-btn"
            >
              45m Work
            </button>
            <button
              onClick={() => handleQuickBlock('Study & Technical Skill', 'study', 30, 4)}
              className="soft-btn"
            >
              30m Study
            </button>
            <button
              onClick={() => handleQuickBlock('Physical Fitness', 'health', 45, 4)}
              className="soft-btn"
            >
              45m Health
            </button>
            <button
              onClick={() => handleQuickBlock('Meal & Living Routine', 'routine', 30, 3)}
              className="soft-btn"
            >
              30m Living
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
            className="soft-btn"
          >
            <Plus size={11} className="mr-1 inline text-amber-400" />
            + Custom Entry
          </button>

          {onOpenTimer && (
            <button
              onClick={onOpenTimer}
              className="soft-btn soft-btn-accent"
            >
              <Timer size={11} className="mr-1 inline" />
              Focus Timer
            </button>
          )}
        </div>
      </section>

      {/* 3. TODAY'S TIMELINE CHRONOLOGY */}
      <section className="soft-card flex flex-col gap-1.5 flex-1 min-h-0 overflow-hidden">
        <div className="flex items-center justify-between pb-1 border-b border-white/5 shrink-0">
          <div className="text-[11px] font-semibold text-stone-200">
            Today&apos;s Timeline
          </div>
          <div className="text-[9.5px] text-stone-400 font-medium">
            {totalHours}h logged · {events.length} {events.length === 1 ? 'block' : 'blocks'}
          </div>
        </div>

        {events.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-[10px] text-stone-500 italic text-center p-3">
            <div>No temporal blocks logged today</div>
            <div className="text-[8.5px] text-stone-600 mt-0.5">
              Tap any quick button above to log your hours
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col gap-1.5 overflow-y-auto pr-0.5 min-h-0">
            {events.map((evt) => {
              const config = CATEGORY_CONFIG[evt.category] || CATEGORY_CONFIG.routine;

              return (
                <div
                  key={evt.id}
                  className="flex items-center justify-between py-1.5 px-2 bg-stone-900/40 border border-white/5 rounded-xl shrink-0 hover:border-white/10 transition-colors"
                >
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <span className="px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-300 font-semibold text-[10px] border border-amber-500/15 shrink-0">
                      {evt.durationMinutes >= 60
                        ? `${(evt.durationMinutes / 60).toFixed(1)}h`
                        : `${evt.durationMinutes}m`}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="text-stone-200 font-medium truncate text-[11px]">
                        {evt.title}
                      </div>
                      <div className="text-stone-400 text-[8.5px] flex items-center gap-1.5 mt-0.5">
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
                    className="text-stone-500 hover:text-red-400 active:scale-95 p-1 text-[11px] ml-1 shrink-0 transition-colors"
                    title="Remove Block"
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
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-3 select-auto">
          <div className="w-full max-w-[340px] bg-[#161412] border border-white/10 rounded-2xl p-4 flex flex-col gap-3 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <span className="font-semibold text-xs text-stone-100">
                Log Custom Block
              </span>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="text-stone-400 hover:text-stone-200 p-0.5"
              >
                <X size={15} />
              </button>
            </div>

            <form onSubmit={handleCustomSubmit} className="flex flex-col gap-2.5">
              <input
                type="text"
                placeholder="Block Title (e.g. System Design, Book Reading)"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                required
                className="w-full bg-[#100e0c] border border-white/10 rounded-xl px-3 py-2 text-xs text-stone-100 placeholder-stone-500 outline-none focus:border-amber-500/50 transition-colors"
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
                      className={`px-2.5 py-1 rounded-lg text-[9px] font-medium border transition-colors ${
                        isSelected
                          ? 'bg-amber-500/15 border-amber-500/40 text-amber-300 font-semibold'
                          : 'bg-black/30 border-white/5 text-stone-400 hover:text-stone-200'
                      }`}
                    >
                      {config.label}
                    </button>
                  );
                })}
              </div>

              {/* Duration presets */}
              <div className="flex items-center justify-between text-[9.5px]">
                <span className="text-stone-400 font-medium">Duration:</span>
                <div className="flex flex-wrap gap-1">
                  {DURATIONS.map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setCustomDuration(d)}
                      className={`px-2 py-0.5 rounded-lg text-[9.5px] border transition-colors ${
                        customDuration === d
                          ? 'bg-amber-500 text-stone-950 font-bold border-amber-400'
                          : 'bg-black/40 text-stone-400 border-white/5 hover:text-stone-200'
                      }`}
                    >
                      {d >= 60 ? `${(d / 60).toFixed(0)}h` : `${d}m`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Energy Rating */}
              <div className="flex items-center justify-between text-[9.5px]">
                <span className="text-stone-400 font-medium">Energy:</span>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setCustomEnergy(lvl)}
                      className={`px-2.5 py-0.5 rounded-lg text-[9.5px] border transition-colors ${
                        customEnergy >= lvl
                          ? 'bg-amber-500/20 border-amber-500/40 text-amber-300 font-semibold'
                          : 'bg-black/30 border-white/5 text-stone-500'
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
                placeholder="Optional notes or key takeaways..."
                value={customNotes}
                onChange={(e) => setCustomNotes(e.target.value)}
                className="w-full bg-[#100e0c] border border-white/10 rounded-xl px-3 py-1.5 text-xs text-stone-200 placeholder-stone-500 outline-none focus:border-amber-500/50 transition-colors"
              />

              <button
                type="submit"
                className="w-full py-2 mt-1 bg-amber-500 hover:bg-amber-400 active:bg-amber-600 text-stone-950 font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors shadow-lg shadow-amber-500/10"
              >
                <Check size={14} />
                <span>Commit Block to Timeline</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
