import React, { useState } from 'react';
import { Plus, X, Check, Trash2, Clock } from 'lucide-react';
import type { TimelineCategory, TimelineEvent } from '../../types';
import { sound } from '../../utils/audio';

interface Daily24HourCycleProps {
  events: TimelineEvent[];
  onAddEvent: (event: Omit<TimelineEvent, 'id' | 'timestamp'>) => void;
  onDeleteEvent: (id: string) => void;
  experimentStartDate: string;
}

const QUICK_SUGGESTIONS: { label: string; title: string; category: TimelineCategory }[] = [
  { label: 'Sleep', title: 'Sleep', category: 'rest' },
  { label: 'Work', title: 'Deep Work', category: 'deep_work' },
  { label: 'Study', title: 'Study', category: 'study' },
  { label: 'Fitness', title: 'Workout', category: 'health' },
  { label: 'Living', title: 'Daily Routine', category: 'routine' },
];

export const Daily24HourCycle: React.FC<Daily24HourCycleProps> = ({
  events,
  onAddEvent,
  onDeleteEvent,
  experimentStartDate,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activityTitle, setActivityTitle] = useState('Sleep');
  const [category, setCategory] = useState<TimelineCategory>('rest');
  const [startTime, setStartTime] = useState('23:00');
  const [endTime, setEndTime] = useState('07:00');
  const [nowMs] = useState(() => Date.now());

  // Calculate day number
  const startMs = new Date(experimentStartDate).getTime();
  const dayNumber = Math.max(1, Math.min(30, Math.floor((nowMs - startMs) / 86400000) + 1));

  // Compute total logged time
  const totalMinutes = events.reduce((sum, e) => sum + e.durationMinutes, 0);
  const totalHours = (totalMinutes / 60).toFixed(1);
  const remainingMinutes = Math.max(0, 1440 - totalMinutes);
  const remainingHours = (remainingMinutes / 60).toFixed(1);
  const percentComplete = Math.min(100, Math.round((totalMinutes / 1440) * 100));

  // Helper to compute minutes between start and end (handles midnight crossing)
  const calculateDurationMinutes = (start: string, end: string) => {
    if (!start || !end) return 0;
    const [startH, startM] = start.split(':').map(Number);
    const [endH, endM] = end.split(':').map(Number);
    let startTotal = startH * 60 + (startM || 0);
    let endTotal = endH * 60 + (endM || 0);
    if (endTotal <= startTotal) {
      endTotal += 1440; // Crossed midnight
    }
    return endTotal - startTotal;
  };

  const currentDurationMinutes = calculateDurationMinutes(startTime, endTime);
  const currentDurationHours = (currentDurationMinutes / 60).toFixed(1);

  // Convert "23:00" to "11:00 PM"
  const format12h = (time24: string) => {
    if (!time24) return '';
    const [h, m] = time24.split(':').map(Number);
    const period = h >= 12 ? 'PM' : 'AM';
    const displayH = h % 12 === 0 ? 12 : h % 12;
    return `${displayH}:${String(m || 0).padStart(2, '0')} ${period}`;
  };

  const handleOpenModal = (presetTitle?: string, presetCat?: TimelineCategory, defaultStart?: string, defaultEnd?: string) => {
    if (presetTitle) setActivityTitle(presetTitle);
    if (presetCat) setCategory(presetCat);
    if (defaultStart) setStartTime(defaultStart);
    if (defaultEnd) setEndTime(defaultEnd);
    setIsModalOpen(true);
    sound.playDialClick(1300);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activityTitle.trim() || currentDurationMinutes <= 0) return;

    onAddEvent({
      title: activityTitle.trim(),
      category,
      startTime: format12h(startTime),
      endTime: format12h(endTime),
      durationMinutes: currentDurationMinutes,
      energyRating: 5,
      dayNumber,
    });

    setIsModalOpen(false);
    sound.playDialClick(1500);
  };

  return (
    <div className="w-full h-full flex flex-col gap-3 overflow-hidden select-none px-1">
      {/* 1. 24-HOUR PROGRESS SUMMARY */}
      <section className="flex flex-col gap-1.5 shrink-0 pt-1">
        <div className="flex items-baseline justify-between">
          <div>
            <span className="text-2xl font-bold text-stone-100 tracking-tight">
              {totalHours}h
            </span>
            <span className="text-xs text-stone-400 ml-1.5">of 24h logged</span>
          </div>
          <span className="text-xs text-stone-400 font-medium">
            {remainingHours}h remaining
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

      {/* 2. PRIMARY ACTION: LOG TIME */}
      <section className="flex flex-col gap-2 shrink-0">
        <button
          onClick={() => handleOpenModal('Focus Session', 'deep_work', '09:00', '13:00')}
          className="w-full py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-[0.99] text-stone-950 font-semibold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md shadow-amber-500/10 cursor-pointer"
        >
          <Plus size={15} />
          <span>+ Log Time</span>
        </button>

        {/* Quick Suggestion Chips */}
        <div className="flex items-center justify-between gap-1">
          {QUICK_SUGGESTIONS.map((sug) => (
            <button
              key={sug.label}
              onClick={() => {
                if (sug.category === 'rest') {
                  handleOpenModal(sug.title, sug.category, '23:00', '07:00');
                } else {
                  handleOpenModal(sug.title, sug.category, '10:00', '12:00');
                }
              }}
              className="flex-1 py-1.5 rounded-lg text-[10.5px] font-medium text-stone-300 bg-[#161412] hover:bg-[#201c18] active:scale-[0.97] border border-white/5 transition-all text-center cursor-pointer"
            >
              {sug.label}
            </button>
          ))}
        </div>
      </section>

      {/* 3. TODAY'S TIMELINE ENTRIES */}
      <section className="flex flex-col gap-1.5 flex-1 min-h-0 overflow-hidden pt-1">
        <div className="flex items-center justify-between pb-1 border-b border-white/5 shrink-0">
          <span className="text-xs font-semibold text-stone-300">
            Today&apos;s Schedule
          </span>
          <span className="text-[10px] text-stone-500 font-medium">
            {events.length} {events.length === 1 ? 'entry' : 'entries'}
          </span>
        </div>

        {events.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-stone-500">
            <Clock size={24} className="text-stone-600 mb-2 stroke-[1.5]" />
            <p className="text-xs font-medium text-stone-400">No entries logged yet today</p>
            <p className="text-[10.5px] text-stone-500 mt-1">Tap + Log Time to record your sleep and work hours.</p>
          </div>
        ) : (
          <div className="flex-1 flex flex-col gap-1.5 overflow-y-auto pr-0.5 min-h-0">
            {events.map((evt) => (
              <div
                key={evt.id}
                className="flex items-center justify-between py-2 px-3 bg-[#161412]/70 border border-white/5 rounded-xl shrink-0 hover:border-white/10 transition-colors"
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <span className="px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-300 font-semibold text-[10.5px] border border-amber-500/15 shrink-0">
                    {evt.durationMinutes >= 60
                      ? `${(evt.durationMinutes / 60).toFixed(1)}h`
                      : `${evt.durationMinutes}m`}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="text-stone-200 font-medium truncate text-xs">
                      {evt.title}
                    </div>
                    <div className="text-stone-400 text-[9.5px] flex items-center gap-1.5 mt-0.5">
                      <span>{evt.startTime} – {evt.endTime}</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => {
                    onDeleteEvent(evt.id);
                    sound.playDialClick(900);
                  }}
                  className="text-stone-500 hover:text-red-400 active:scale-95 p-1 transition-colors cursor-pointer"
                  title="Remove entry"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 4. CLEAN TIME-RANGE LOGGING MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 select-auto">
          <div className="w-full max-w-[340px] bg-[#161412] border border-white/10 rounded-2xl p-4 flex flex-col gap-3 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <span className="font-semibold text-xs text-stone-100">
                Log Time
              </span>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-stone-400 hover:text-stone-200 p-0.5 cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              {/* Field 1: Activity Name Input */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] text-stone-400 font-medium">
                  What did you do?
                </label>
                <input
                  type="text"
                  placeholder="e.g. Sleep, Deep Work, Coding, Workout..."
                  value={activityTitle}
                  onChange={(e) => setActivityTitle(e.target.value)}
                  required
                  autoFocus
                  className="w-full bg-[#100e0c] border border-white/10 rounded-xl px-3 py-2 text-xs text-stone-100 placeholder-stone-500 outline-none focus:border-amber-500/50 transition-colors"
                />
              </div>

              {/* Quick Preset Buttons */}
              <div className="flex flex-wrap gap-1">
                {QUICK_SUGGESTIONS.map((sug) => (
                  <button
                    key={sug.label}
                    type="button"
                    onClick={() => {
                      setActivityTitle(sug.title);
                      setCategory(sug.category);
                    }}
                    className={`px-2 py-0.5 rounded-md text-[9.5px] border transition-colors cursor-pointer ${
                      activityTitle === sug.title
                        ? 'bg-amber-500/15 border-amber-500/40 text-amber-300 font-medium'
                        : 'bg-[#100e0c] border-white/5 text-stone-400 hover:text-stone-200'
                    }`}
                  >
                    {sug.label}
                  </button>
                ))}
              </div>

              {/* Field 2 & 3: From and To Time Range */}
              <div className="grid grid-cols-2 gap-2">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] text-stone-400 font-medium">
                    From (Start):
                  </label>
                  <input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    required
                    className="w-full bg-[#100e0c] border border-white/10 rounded-xl px-2.5 py-1.5 text-xs text-stone-100 outline-none focus:border-amber-500/50 transition-colors"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] text-stone-400 font-medium">
                    To (End):
                  </label>
                  <input
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    required
                    className="w-full bg-[#100e0c] border border-white/10 rounded-xl px-2.5 py-1.5 text-xs text-stone-100 outline-none focus:border-amber-500/50 transition-colors"
                  />
                </div>
              </div>

              {/* Auto-calculated Duration Display */}
              <div className="flex items-center justify-between px-3 py-2 bg-[#100e0c] rounded-xl border border-white/5">
                <span className="text-[10px] text-stone-400 font-medium">
                  Calculated Duration:
                </span>
                <span className="text-xs font-bold text-amber-400">
                  {currentDurationHours} hours ({currentDurationMinutes}m)
                </span>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={currentDurationMinutes <= 0}
                className="w-full py-2.5 mt-1 bg-amber-500 hover:bg-amber-400 active:scale-[0.99] disabled:opacity-50 text-stone-950 font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-md shadow-amber-500/10 cursor-pointer"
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
