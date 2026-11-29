import React, { useState } from 'react';
import { Plus, Clock, Trash2, Calendar, Sparkles } from 'lucide-react';
import type { TimelineCategory, TimelineEvent } from '../../types';
import { sound } from '../../utils/audio';

interface SacredTimelineLoggerProps {
  events: TimelineEvent[];
  onAddEvent: (event: Omit<TimelineEvent, 'id' | 'timestamp'>) => void;
  onDeleteEvent: (id: string) => void;
  experimentStartDate: string;
}

const CATEGORIES: { id: TimelineCategory; label: string; color: string; bg: string }[] = [
  { id: 'deep_work', label: 'Deep Work', color: '#ff6a00', bg: 'rgba(255, 106, 0, 0.15)' },
  { id: 'study', label: 'Study', color: '#60a5fa', bg: 'rgba(59, 130, 246, 0.15)' },
  { id: 'health', label: 'Health', color: '#34d399', bg: 'rgba(16, 185, 129, 0.15)' },
  { id: 'routine', label: 'Routine', color: '#cbd5e1', bg: 'rgba(148, 163, 184, 0.15)' },
  { id: 'rest', label: 'Rest', color: '#c084fc', bg: 'rgba(168, 85, 247, 0.15)' },
];

const DURATIONS = [15, 25, 45, 60, 90, 120];

export const SacredTimelineLogger: React.FC<SacredTimelineLoggerProps> = ({
  events,
  onAddEvent,
  onDeleteEvent,
  experimentStartDate,
}) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<TimelineCategory>('deep_work');
  const [duration, setDuration] = useState(45);
  const [energy, setEnergy] = useState(4);
  const [notes, setNotes] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [nowMs] = useState(() => Date.now());

  // Calculate Day X of 30
  const startMs = new Date(experimentStartDate).getTime();
  const dayNumber = Math.max(1, Math.min(30, Math.floor((nowMs - startMs) / 86400000) + 1));

  const totalMinutesToday = events.reduce((acc, e) => acc + e.durationMinutes, 0);
  const totalHoursToday = (totalMinutesToday / 60).toFixed(1);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const now = new Date();
    const endMinutes = now.getHours() * 60 + now.getMinutes();
    const startMinutes = (endMinutes - duration + 1440) % 1440;

    const formatMins = (m: number) => {
      const hrs = Math.floor(m / 60);
      const mins = m % 60;
      const period = hrs >= 12 ? 'PM' : 'AM';
      const displayHrs = hrs % 12 === 0 ? 12 : hrs % 12;
      return `${displayHrs}:${String(mins).padStart(2, '0')} ${period}`;
    };

    onAddEvent({
      title: title.trim(),
      category,
      durationMinutes: duration,
      startTime: formatMins(startMinutes),
      endTime: formatMins(endMinutes),
      energyRating: energy,
      notes: notes.trim() || undefined,
      dayNumber,
    });

    setTitle('');
    setNotes('');
    setIsFormOpen(false);
    sound.playDialClick(1500);
  };

  return (
    <div className="w-full flex flex-col gap-3.5 text-orange-200">
      {/* 1. Cadence Banner */}
      <div className="tva-panel rounded-2xl p-4 flex flex-col items-center gap-1.5 text-center">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-orange-200">
          <Calendar size={13} className="text-orange-400" />
          <span>Day {dayNumber} of 30 • Sacred Timeline Logger</span>
          <span className="text-orange-500/40">•</span>
          <span className="text-orange-300 font-mono">{events.length} Blocks Today</span>
        </div>
        <p className="text-xs text-orange-400/80">
          {events.length === 0
            ? '"Hey y\'all! Record your first block to start your timeline dataset!"'
            : `"Look at you go! We got ${totalHoursToday}h logged across ${events.length} blocks today!"`}
        </p>
      </div>

      {/* 2. Quick Log Action Trigger */}
      <div className="tva-panel rounded-2xl p-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-orange-100">
              Log Timeline Activity Block
            </h3>
            <p className="text-[11px] text-orange-400/70 mt-0.5">
              Record focused tasks to build your continuous 30-day intelligence dataset.
            </p>
          </div>

          <button
            onClick={() => {
              setIsFormOpen(!isFormOpen);
              sound.playDialClick(1300);
            }}
            className="tva-btn active rounded-xl px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-white flex items-center gap-1.5"
          >
            <Plus size={13} />
            <span>{isFormOpen ? 'Cancel' : 'Log Block'}</span>
          </button>
        </div>

        {/* Expandable Form */}
        {isFormOpen && (
          <form onSubmit={handleFormSubmit} className="mt-3.5 flex flex-col gap-2.5 pt-3 border-t border-orange-500/25">
            <input
              type="text"
              placeholder="What did you focus on? (e.g. Coding Engine, Physics Problem Set, Core Cardio)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full bg-black/40 border border-orange-500/30 rounded-xl px-3.5 py-2 text-xs sm:text-sm text-orange-100 placeholder-orange-500/50 focus:outline-none focus:border-orange-400 transition-colors"
            />

            {/* Category Selector */}
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((c) => {
                const isSelected = category === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCategory(c.id)}
                    className={`px-3 py-1 rounded-lg text-xs font-medium tracking-wide transition-all ${
                      isSelected
                        ? 'bg-orange-500/30 border border-orange-400 text-orange-100 shadow-sm'
                        : 'bg-black/30 border border-orange-500/20 text-orange-300/70 hover:text-orange-200'
                    }`}
                  >
                    {c.label}
                  </button>
                );
              })}
            </div>

            {/* Duration Selector */}
            <div className="flex items-center justify-between text-xs mt-1">
              <span className="text-orange-400/80">Duration:</span>
              <div className="flex gap-1">
                {DURATIONS.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDuration(d)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-all ${
                      duration === d
                        ? 'bg-orange-500 text-white font-bold'
                        : 'bg-black/30 border border-orange-500/20 text-orange-300/70 hover:text-orange-200'
                    }`}
                  >
                    {d}m
                  </button>
                ))}
              </div>
            </div>

            {/* Energy Level (1-5) */}
            <div className="flex items-center justify-between text-xs">
              <span className="text-orange-400/80">Energy Rating:</span>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setEnergy(lvl)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-all ${
                      energy >= lvl
                        ? 'bg-orange-500/30 border border-orange-400 text-orange-100 font-bold'
                        : 'bg-black/30 border border-orange-500/20 text-orange-400/50'
                    }`}
                  >
                    ⚡{lvl}
                  </button>
                ))}
              </div>
            </div>

            {/* Notes optional */}
            <input
              type="text"
              placeholder="Notes / key deliverables (optional)..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-black/40 border border-orange-500/30 rounded-xl px-3.5 py-1.5 text-xs text-orange-200 placeholder-orange-500/40 focus:outline-none focus:border-orange-400 transition-colors"
            />

            <button
              type="submit"
              className="tva-btn active rounded-xl py-2 px-4 flex items-center justify-center gap-1.5 text-xs font-bold uppercase tracking-wider text-white shadow-md mt-1"
            >
              <Sparkles size={13} />
              <span>Commit to Sacred Timeline</span>
            </button>
          </form>
        )}
      </div>

      {/* 3. Chronological Activity Stream */}
      <div className="tva-panel rounded-2xl p-4 flex flex-col gap-2">
        <div className="flex items-center justify-between border-b border-orange-500/25 pb-2.5">
          <div className="flex items-center gap-2">
            <Clock size={13} className="text-orange-400" />
            <h4 className="text-xs font-bold uppercase tracking-wider text-orange-100">
              Today&apos;s Chronological Feed
            </h4>
          </div>
          <span className="text-xs text-orange-300 font-mono">{totalHoursToday}h Logged</span>
        </div>

        {events.length === 0 ? (
          <div className="p-6 text-center text-xs text-orange-400/60 italic">
            No timeline blocks recorded yet today. Click <strong>Log Block</strong> above or run a focus session in the Timer!
          </div>
        ) : (
          <div className="flex flex-col gap-1.5 mt-1 max-h-72 overflow-y-auto pr-1">
            {events.map((evt) => {
              const cat = CATEGORIES.find((c) => c.id === evt.category) || CATEGORIES[0];

              return (
                <div
                  key={evt.id}
                  className="bg-black/30 border border-orange-500/20 rounded-xl p-2.5 flex items-center justify-between gap-3 hover:border-orange-500/40 transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-lg bg-orange-500/20 text-orange-300 border border-orange-400/30 shrink-0">
                      {evt.durationMinutes}m
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-orange-100 truncate">{evt.title}</p>
                      <p className="text-[10px] text-orange-400/70 flex items-center gap-1.5 mt-0.5">
                        <span>{evt.startTime} – {evt.endTime}</span>
                        <span>•</span>
                        <span style={{ color: cat.color }}>{cat.label}</span>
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
                    className="text-orange-400/50 hover:text-red-400 p-1.5 transition-colors"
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
