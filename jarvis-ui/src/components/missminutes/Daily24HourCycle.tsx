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
  rest: { label: 'Rest & Sleep', color: '#c084fc', bg: 'rgba(192, 132, 252, 0.2)', icon: Moon },
  deep_work: { label: 'Deep Work', color: '#ff6a00', bg: 'rgba(255, 106, 0, 0.2)', icon: Flame },
  study: { label: 'Study & Skill', color: '#60a5fa', bg: 'rgba(96, 165, 250, 0.2)', icon: BookOpen },
  health: { label: 'Health & Vitality', color: '#34d399', bg: 'rgba(52, 211, 153, 0.2)', icon: Dumbbell },
  routine: { label: 'Routine & Living', color: '#cbd5e1', bg: 'rgba(203, 213, 225, 0.2)', icon: Coffee },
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
    <div className="w-full flex flex-col gap-3.5 text-orange-200">
      {/* 1. 24-HOUR CYCLE DIAL & PROGRESS GAUGE */}
      <div className="tva-panel rounded-2xl p-4 sm:p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between border-b border-orange-500/25 pb-3">
          <div className="flex items-center gap-2">
            <Clock size={16} className="text-orange-400" />
            <div>
              <h3 className="font-bold text-xs sm:text-sm tracking-wider uppercase text-orange-100 tva-glow-text">
                24-Hour Cycle Monitor
              </h3>
              <p className="text-[10px] text-orange-400/80 uppercase tracking-widest">
                Day {dayNumber} of 30 • Total Cadence Tracking
              </p>
            </div>
          </div>

          <div className="text-right">
            <span className="font-mono text-base sm:text-lg font-bold text-orange-100">
              {totalHours}h <span className="text-xs text-orange-400/70 font-normal">/ 24.0h</span>
            </span>
            <span className="block text-[10px] text-orange-300 font-bold">
              {percentComplete}% Accounted
            </span>
          </div>
        </div>

        {/* Multi-segment 24-hour visual bar */}
        <div className="flex flex-col gap-1.5 mt-1">
          <div className="w-full bg-black/60 border border-orange-500/30 rounded-full h-3 overflow-hidden flex">
            {totalMinutes > 0 ? (
              <>
                {categoryMinutes.rest > 0 && (
                  <div
                    title={`Rest: ${(categoryMinutes.rest / 60).toFixed(1)}h`}
                    style={{
                      width: `${(categoryMinutes.rest / targetMinutes) * 100}%`,
                      backgroundColor: '#c084fc',
                    }}
                    className="h-full transition-all"
                  />
                )}
                {categoryMinutes.deep_work > 0 && (
                  <div
                    title={`Deep Work: ${(categoryMinutes.deep_work / 60).toFixed(1)}h`}
                    style={{
                      width: `${(categoryMinutes.deep_work / targetMinutes) * 100}%`,
                      backgroundColor: '#ff6a00',
                    }}
                    className="h-full transition-all"
                  />
                )}
                {categoryMinutes.study > 0 && (
                  <div
                    title={`Study: ${(categoryMinutes.study / 60).toFixed(1)}h`}
                    style={{
                      width: `${(categoryMinutes.study / targetMinutes) * 100}%`,
                      backgroundColor: '#60a5fa',
                    }}
                    className="h-full transition-all"
                  />
                )}
                {categoryMinutes.health > 0 && (
                  <div
                    title={`Health: ${(categoryMinutes.health / 60).toFixed(1)}h`}
                    style={{
                      width: `${(categoryMinutes.health / targetMinutes) * 100}%`,
                      backgroundColor: '#34d399',
                    }}
                    className="h-full transition-all"
                  />
                )}
                {categoryMinutes.routine > 0 && (
                  <div
                    title={`Routine: ${(categoryMinutes.routine / 60).toFixed(1)}h`}
                    style={{
                      width: `${(categoryMinutes.routine / targetMinutes) * 100}%`,
                      backgroundColor: '#cbd5e1',
                    }}
                    className="h-full transition-all"
                  />
                )}
              </>
            ) : (
              <div className="w-full h-full bg-orange-950/40" />
            )}
          </div>

          {/* Subtitle / remaining */}
          <div className="flex items-center justify-between text-[11px] text-orange-400/80">
            <span>
              {remainingMinutes > 0 ? `${remainingHours}h unlogged time remaining` : 'Full 24-hour cycle recorded!'}
            </span>
            <span className="font-mono">{events.length} blocks committed</span>
          </div>
        </div>

        {/* Category Breakdown Chips */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 pt-1 text-center text-[10px]">
          {(Object.keys(CATEGORY_CONFIG) as TimelineCategory[]).map((catKey) => {
            const config = CATEGORY_CONFIG[catKey];
            const mins = categoryMinutes[catKey];
            const hrs = (mins / 60).toFixed(1);

            return (
              <div
                key={catKey}
                className="bg-black/40 border border-orange-500/20 rounded-xl p-1.5 flex flex-col items-center"
              >
                <div className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: config.color }} />
                  <span className="text-orange-300/80 truncate">{config.label.split(' ')[0]}</span>
                </div>
                <span className="font-mono font-bold text-orange-100 text-xs mt-0.5">{hrs}h</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. RAPID 1-TAP LOGGERS (SLEEP & DAILY HABITS) */}
      <div className="tva-panel rounded-2xl p-4 flex flex-col gap-2.5">
        <div className="flex items-center justify-between border-b border-orange-500/25 pb-2">
          <div className="flex items-center gap-2">
            <Sparkles size={14} className="text-orange-400" />
            <h4 className="text-xs font-bold uppercase tracking-wider text-orange-100">
              Instant 1-Tap Block Loggers
            </h4>
          </div>
          <span className="text-[10px] text-orange-400/70">One tap commits to timeline</span>
        </div>

        {/* Sleep Presets */}
        <div className="flex flex-col gap-1">
          <span className="text-[11px] text-purple-300 font-bold flex items-center gap-1.5">
            <Moon size={12} />
            <span>Overnight Sleep (Log Morning After):</span>
          </span>
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => handleQuickSleep(7)}
              className="tva-btn rounded-xl py-2 px-2 text-xs font-bold uppercase tracking-wide flex items-center justify-center gap-1 text-purple-200 border-purple-500/40"
            >
              <span>🌙</span> 7h Sleep
            </button>
            <button
              onClick={() => handleQuickSleep(7.5)}
              className="tva-btn rounded-xl py-2 px-2 text-xs font-bold uppercase tracking-wide flex items-center justify-center gap-1 text-purple-200 border-purple-500/40"
            >
              <span>🌙</span> 7.5h Sleep
            </button>
            <button
              onClick={() => handleQuickSleep(8)}
              className="tva-btn active rounded-xl py-2 px-2 text-xs font-bold uppercase tracking-wide flex items-center justify-center gap-1 text-white border-purple-400"
            >
              <span>🌙</span> 8h Sleep
            </button>
          </div>
        </div>

        {/* Daytime Focus & Living Presets */}
        <div className="flex flex-col gap-1 mt-1">
          <span className="text-[11px] text-orange-400/90 font-bold">Daytime Sprints & Routines:</span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            <button
              onClick={() => handleQuickBlock('Deep Coding & Building', 'deep_work', 45, 5)}
              className="tva-btn rounded-xl p-2 text-xs font-bold uppercase tracking-tight flex items-center justify-center gap-1.5 text-orange-200"
            >
              <span>🔥</span> +45m Code
            </button>

            <button
              onClick={() => handleQuickBlock('Technical Study & Reading', 'study', 30, 4)}
              className="tva-btn rounded-xl p-2 text-xs font-bold uppercase tracking-tight flex items-center justify-center gap-1.5 text-blue-200"
            >
              <span>📚</span> +30m Study
            </button>

            <button
              onClick={() => handleQuickBlock('Workout / Physical Energy', 'health', 45, 4)}
              className="tva-btn rounded-xl p-2 text-xs font-bold uppercase tracking-tight flex items-center justify-center gap-1.5 text-green-200"
            >
              <span>🏃</span> +45m Workout
            </button>

            <button
              onClick={() => handleQuickBlock('Meal & Living Routine', 'routine', 30, 3)}
              className="tva-btn rounded-xl p-2 text-xs font-bold uppercase tracking-tight flex items-center justify-center gap-1.5 text-slate-200"
            >
              <span>⚙️</span> +30m Meal
            </button>
          </div>
        </div>

        {/* Action Bar: Custom Task or Open Chrono Timer */}
        <div className="flex items-center justify-between pt-2 border-t border-orange-500/20 mt-1">
          <button
            onClick={() => {
              setIsFormOpen(!isFormOpen);
              sound.playDialClick(1300);
            }}
            className="tva-btn rounded-xl px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-orange-200 flex items-center gap-1.5"
          >
            <Plus size={13} />
            <span>{isFormOpen ? 'Close Custom' : 'Custom Task Entry...'}</span>
          </button>

          {onOpenTimer && (
            <button
              onClick={onOpenTimer}
              className="tva-btn active rounded-xl px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-white flex items-center gap-1.5"
            >
              <Clock size={13} />
              <span>Open Live Timer</span>
            </button>
          )}
        </div>

        {/* Custom Form Expandable */}
        {isFormOpen && (
          <form
            onSubmit={handleCustomSubmit}
            className="mt-2 flex flex-col gap-2.5 pt-3 border-t border-orange-500/25 animate-in fade-in duration-150"
          >
            <input
              type="text"
              placeholder="Task name (e.g. System Design, Calculus, Walking the Dog)"
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              required
              className="w-full bg-black/50 border border-orange-500/30 rounded-xl px-3.5 py-2 text-xs sm:text-sm text-orange-100 placeholder-orange-500/40 focus:outline-none focus:border-orange-400 transition-colors"
            />

            {/* Category selection */}
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(CATEGORY_CONFIG) as TimelineCategory[]).map((cat) => {
                const config = CATEGORY_CONFIG[cat];
                const isSelected = customCategory === cat;

                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCustomCategory(cat)}
                    className={`px-3 py-1 rounded-lg text-xs font-medium tracking-wide transition-all ${
                      isSelected
                        ? 'bg-orange-500/30 border border-orange-400 text-orange-100 shadow-sm'
                        : 'bg-black/30 border border-orange-500/20 text-orange-300/70 hover:text-orange-200'
                    }`}
                  >
                    {config.label}
                  </button>
                );
              })}
            </div>

            {/* Duration Selector */}
            <div className="flex items-center justify-between text-xs">
              <span className="text-orange-400/80">Duration:</span>
              <div className="flex flex-wrap gap-1">
                {DURATIONS.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setCustomDuration(d)}
                    className={`px-2 py-0.5 rounded-lg text-xs font-mono transition-all ${
                      customDuration === d
                        ? 'bg-orange-500 text-white font-bold'
                        : 'bg-black/30 border border-orange-500/20 text-orange-300/70'
                    }`}
                  >
                    {d >= 60 ? `${(d / 60).toFixed(0)}h` : `${d}m`}
                  </button>
                ))}
              </div>
            </div>

            {/* Energy Level */}
            <div className="flex items-center justify-between text-xs">
              <span className="text-orange-400/80">Energy Rating:</span>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setCustomEnergy(lvl)}
                    className={`px-2 py-0.5 rounded-lg text-xs font-mono transition-all ${
                      customEnergy >= lvl
                        ? 'bg-orange-500/30 border border-orange-400 text-orange-100 font-bold'
                        : 'bg-black/30 border border-orange-500/20 text-orange-400/50'
                    }`}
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
              className="w-full bg-black/50 border border-orange-500/30 rounded-xl px-3 py-1.5 text-xs text-orange-200 placeholder-orange-500/30 focus:outline-none focus:border-orange-400"
            />

            <button
              type="submit"
              className="tva-btn active rounded-xl py-2 px-4 flex items-center justify-center gap-1.5 text-xs font-bold uppercase tracking-wider text-white shadow-md mt-1"
            >
              <CheckCircle2 size={13} />
              <span>Commit Block to 24-Hour Cycle</span>
            </button>
          </form>
        )}
      </div>

      {/* 3. TODAY'S CHRONOLOGICAL 24-HOUR FEED */}
      <div className="tva-panel rounded-2xl p-4 flex flex-col gap-2">
        <div className="flex items-center justify-between border-b border-orange-500/25 pb-2">
          <div className="flex items-center gap-2">
            <Calendar size={13} className="text-orange-400" />
            <h4 className="text-xs font-bold uppercase tracking-wider text-orange-100">
              Today&apos;s Timeline Chronology
            </h4>
          </div>
          <span className="text-xs text-orange-300 font-mono font-bold">{totalHours}h / 24h</span>
        </div>

        {events.length === 0 ? (
          <div className="p-6 text-center text-xs text-orange-400/60 italic">
            No activity blocks logged yet today. Tap <strong>7h/8h Sleep</strong> or log your first focus sprint above!
          </div>
        ) : (
          <div className="flex flex-col gap-1.5 max-h-64 overflow-y-auto pr-1">
            {events.map((evt) => {
              const config = CATEGORY_CONFIG[evt.category] || CATEGORY_CONFIG.routine;

              return (
                <div
                  key={evt.id}
                  className="bg-black/30 border border-orange-500/20 rounded-xl p-2.5 flex items-center justify-between gap-3 hover:border-orange-500/40 transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <span
                      className="font-mono text-xs font-bold px-2 py-0.5 rounded-lg shrink-0 border"
                      style={{
                        backgroundColor: config.bg,
                        color: config.color,
                        borderColor: `${config.color}40`,
                      }}
                    >
                      {evt.durationMinutes >= 60
                        ? `${(evt.durationMinutes / 60).toFixed(1)}h`
                        : `${evt.durationMinutes}m`}
                    </span>

                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-orange-100 truncate">{evt.title}</p>
                      <p className="text-[10px] text-orange-400/70 flex items-center gap-1.5 mt-0.5">
                        <span>{evt.startTime} – {evt.endTime}</span>
                        <span>•</span>
                        <span style={{ color: config.color }}>{config.label}</span>
                        <span>•</span>
                        <span>⚡{evt.energyRating}/5</span>
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      onDeleteEvent(evt.id);
                      sound.playDialClick(900);
                    }}
                    className="text-orange-400/40 hover:text-red-400 p-1.5 transition-colors"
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
