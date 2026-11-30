import React, { useState } from 'react';
import { Plus, X, Check } from 'lucide-react';
import type { TimelineCategory, TimelineEvent } from '../../types';
import { sound } from '../../utils/audio';

interface Daily24HourCycleProps {
  events: TimelineEvent[];
  onAddEvent: (event: Omit<TimelineEvent, 'id' | 'timestamp'>) => void;
  onDeleteEvent: (id: string) => void;
  experimentStartDate: string;
  onOpenTimer?: () => void;
}

const CATEGORIES: { id: TimelineCategory; label: string; color: string }[] = [
  { id: 'rest', label: 'Sleep', color: '#c084fc' },
  { id: 'deep_work', label: 'Deep Work', color: '#f59e0b' },
  { id: 'study', label: 'Study', color: '#38bdf8' },
  { id: 'health', label: 'Fitness', color: '#34d399' },
  { id: 'routine', label: 'Living', color: '#94a3b8' },
];

const QUICK_DURATIONS = [
  { label: '30m', minutes: 30 },
  { label: '45m', minutes: 45 },
  { label: '1h', minutes: 60 },
  { label: '2h', minutes: 120 },
  { label: '4h', minutes: 240 },
  { label: '7h', minutes: 420 },
  { label: '8h', minutes: 480 },
];

export const Daily24HourCycle: React.FC<Daily24HourCycleProps> = ({
  events,
  onAddEvent,
  onDeleteEvent,
  experimentStartDate,
}) => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<TimelineCategory>('deep_work');
  const [selectedDuration, setSelectedDuration] = useState<number>(60);
  const [title, setTitle] = useState('');
  const [nowMs] = useState(() => Date.now());

  // Day Number
  const startMs = new Date(experimentStartDate).getTime();
  const dayNumber = Math.max(1, Math.min(30, Math.floor((nowMs - startMs) / 86400000) + 1));

  // Compute total logged
  const totalMinutes = events.reduce((sum, e) => sum + e.durationMinutes, 0);
  const totalHours = (totalMinutes / 60).toFixed(1);
  const remainingMinutes = Math.max(0, 1440 - totalMinutes);
  const remainingHours = (remainingMinutes / 60).toFixed(1);
  const percentComplete = Math.min(100, Math.round((totalMinutes / 1440) * 100));

  const formatMins = (m: number) => {
    const hrs = Math.floor(m / 60) % 24;
    const mins = m % 60;
    const period = hrs >= 12 ? 'PM' : 'AM';
    const displayHrs = hrs % 12 === 0 ? 12 : hrs % 12;
    return `${displayHrs}:${String(mins).padStart(2, '0')} ${period}`;
  };

  const handleOpenQuickLog = (category: TimelineCategory) => {
    setSelectedCategory(category);
    // Sensible default duration based on category
    if (category === 'rest') {
      setSelectedDuration(480); // 8h
      setTitle('Overnight Sleep');
    } else if (category === 'deep_work') {
      setSelectedDuration(60); // 1h
      setTitle('Focus Session');
    } else if (category === 'study') {
      setSelectedDuration(45); // 45m
      setTitle('Learning & Study');
    } else if (category === 'health') {
      setSelectedDuration(45); // 45m
      setTitle('Workout');
    } else {
      setSelectedDuration(30); // 30m
      setTitle('Daily Routine');
    }
    setIsFormOpen(true);
    sound.playDialClick(1300);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalTitle = title.trim() || CATEGORIES.find((c) => c.id === selectedCategory)?.label || 'Activity';

    const now = new Date();
    const endMinutes = now.getHours() * 60 + now.getMinutes();
    const startMinutes = (endMinutes - selectedDuration + 1440) % 1440;

    onAddEvent({
      title: finalTitle,
      category: selectedCategory,
      durationMinutes: selectedDuration,
      startTime: formatMins(startMinutes),
      endTime: formatMins(endMinutes),
      energyRating: 5,
      dayNumber,
    });

    setTitle('');
    setIsFormOpen(false);
    sound.playDialClick(1500);
  };

  return (
    <div className="w-full h-full flex flex-col gap-3 overflow-hidden select-none px-1">
      {/* 1. 24-HOUR MINIMAL PROGRESS */}
      <section className="flex flex-col gap-1.5 shrink-0 pt-1">
        <div className="flex items-baseline justify-between">
          <div>
            <span className="text-2xl font-bold text-stone-100 tracking-tight">
              {totalHours}h
            </span>
            <span className="text-xs text-stone-400 ml-1.5">of 24h logged</span>
          </div>
          <span className="text-xs text-stone-400 font-medium">
            {remainingHours}h left today
          </span>
        </div>

        {/* Smooth Continuous Progress Pill */}
        <div className="w-full h-2.5 bg-[#171412] p-[1.5px] rounded-full border border-white/5 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${Math.max(0, percentComplete)}%`,
              backgroundColor: '#f59e0b',
            }}
          />
        </div>
      </section>

      {/* 2. LOG ACTIVITY INTERACTION */}
      <section className="flex flex-col gap-2 shrink-0">
        {/* Primary Action Button */}
        <button
          onClick={() => {
            setTitle('');
            setIsFormOpen(true);
            sound.playDialClick(1300);
          }}
          className="w-full py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-[0.99] text-stone-950 font-semibold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md shadow-amber-500/10 cursor-pointer"
        >
          <Plus size={15} />
          <span>Log Activity</span>
        </button>

        {/* 5 Clean Quick Category Chips */}
        <div className="flex items-center justify-between gap-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => handleOpenQuickLog(cat.id)}
              className="flex-1 py-1.5 rounded-lg text-[10.5px] font-medium text-stone-300 bg-[#161412] hover:bg-[#201c18] active:scale-[0.97] border border-white/5 transition-all text-center cursor-pointer"
            >
              {cat.label}
            </button>
          ))}
        </div>
      </section>

      {/* 3. TODAY'S TIMELINE FEED */}
      <section className="flex flex-col gap-1.5 flex-1 min-h-0 overflow-hidden pt-1">
        <div className="flex items-center justify-between pb-1 border-b border-white/5 shrink-0">
          <span className="text-xs font-semibold text-stone-300">
            Today&apos;s Timeline
          </span>
          <span className="text-[10px] text-stone-500 font-medium">
            {events.length} {events.length === 1 ? 'entry' : 'entries'}
          </span>
        </div>

        {events.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-stone-500">
            <p className="text-xs">Your day is open.</p>
            <p className="text-[10.5px] text-stone-600 mt-1">Tap Log Activity to record your hours.</p>
          </div>
        ) : (
          <div className="flex-1 flex flex-col gap-1.5 overflow-y-auto pr-0.5 min-h-0">
            {events.map((evt) => {
              const catConfig = CATEGORIES.find((c) => c.id === evt.category);

              return (
                <div
                  key={evt.id}
                  className="flex items-center justify-between py-2 px-3 bg-[#161412]/70 border border-white/5 rounded-xl shrink-0 hover:border-white/10 transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <span className="px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-300 font-semibold text-[10px] border border-amber-500/15 shrink-0">
                      {evt.durationMinutes >= 60
                        ? `${(evt.durationMinutes / 60).toFixed(1)}h`
                        : `${evt.durationMinutes}m`}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="text-stone-200 font-medium truncate text-xs">
                        {evt.title}
                      </div>
                      <div className="text-stone-400 text-[9px] flex items-center gap-1.5 mt-0.5">
                        <span>{evt.startTime} – {evt.endTime}</span>
                        <span>·</span>
                        <span style={{ color: catConfig?.color }}>{catConfig?.label || 'General'}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      onDeleteEvent(evt.id);
                      sound.playDialClick(900);
                    }}
                    className="text-stone-500 hover:text-red-400 active:scale-95 p-1 transition-colors cursor-pointer"
                    title="Remove"
                  >
                    <X size={13} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 4. CLEAN LOG ACTIVITY SHEET / MODAL */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 select-auto">
          <div className="w-full max-w-[340px] bg-[#161412] border border-white/10 rounded-2xl p-4 flex flex-col gap-3 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <span className="font-semibold text-xs text-stone-100">
                Log Activity
              </span>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="text-stone-400 hover:text-stone-200 p-0.5 cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              {/* Activity Category Selection */}
              <div className="flex flex-wrap gap-1">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`flex-1 py-1.5 px-2 rounded-lg text-[10px] font-medium border transition-colors cursor-pointer ${
                      selectedCategory === cat.id
                        ? 'bg-amber-500/15 border-amber-500/40 text-amber-300 font-semibold'
                        : 'bg-[#100e0c] border-white/5 text-stone-400 hover:text-stone-200'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              {/* Title Input */}
              <input
                type="text"
                placeholder="What did you work on? (optional)"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-[#100e0c] border border-white/10 rounded-xl px-3 py-2 text-xs text-stone-100 placeholder-stone-500 outline-none focus:border-amber-500/50 transition-colors"
              />

              {/* Duration Presets */}
              <div className="flex flex-col gap-1.5">
                <span className="text-[10px] text-stone-400 font-medium">Duration:</span>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_DURATIONS.map((d) => (
                    <button
                      key={d.minutes}
                      type="button"
                      onClick={() => setSelectedDuration(d.minutes)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] border transition-colors cursor-pointer ${
                        selectedDuration === d.minutes
                          ? 'bg-amber-500 text-stone-950 font-bold border-amber-400'
                          : 'bg-[#100e0c] text-stone-400 border-white/5 hover:text-stone-200'
                      }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full py-2.5 mt-1 bg-amber-500 hover:bg-amber-400 active:scale-[0.99] text-stone-950 font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-md shadow-amber-500/10 cursor-pointer"
              >
                <Check size={14} />
                <span>Save Entry</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
