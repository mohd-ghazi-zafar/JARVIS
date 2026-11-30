import React, { useState, useEffect } from 'react';
import { Plus, X, Check, Trash2 } from 'lucide-react';
import type { TimelineCategory, TimelineEvent } from '../../types';
import { sound } from '../../utils/audio';

interface Daily24HourCycleProps {
  events: TimelineEvent[];
  onAddEvent: (event: Omit<TimelineEvent, 'id' | 'timestamp'>) => void;
  onDeleteEvent: (id: string) => void;
  experimentStartDate: string;
}

const CATEGORY_COLORS: Record<TimelineCategory, string> = {
  rest: '#c084fc',      // Soft purple / lavender for sleep
  deep_work: '#f59e0b', // Warm amber / gold for work
  study: '#38bdf8',     // Sky blue for learning
  health: '#34d399',    // Emerald for fitness
  routine: '#94a3b8',   // Slate for living / routine
};

const QUICK_SUGGESTIONS: { label: string; title: string; category: TimelineCategory }[] = [
  { label: 'Sleep', title: 'Sleep', category: 'rest' },
  { label: 'Work', title: 'Deep Work', category: 'deep_work' },
  { label: 'Study', title: 'Study', category: 'study' },
  { label: 'Fitness', title: 'Workout', category: 'health' },
  { label: 'Living', title: 'Daily Routine', category: 'routine' },
];

function timeStringToMinutes(timeStr: string): number {
  if (!timeStr) return 0;
  const match12 = timeStr.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (match12) {
    let h = parseInt(match12[1], 10);
    const m = parseInt(match12[2], 10);
    const p = match12[3].toUpperCase();
    if (p === 'PM' && h < 12) h += 12;
    if (p === 'AM' && h === 12) h = 0;
    return h * 60 + m;
  }
  const match24 = timeStr.match(/^(\d{1,2}):(\d{2})$/);
  if (match24) {
    const h = parseInt(match24[1], 10);
    const m = parseInt(match24[2], 10);
    return h * 60 + m;
  }
  return 0;
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180.0;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeArc(cx: number, cy: number, r: number, startAngle: number, deltaAngle: number) {
  if (deltaAngle <= 0) return '';
  const clampedDelta = Math.min(deltaAngle, 359.99);
  const start = polarToCartesian(cx, cy, r, startAngle);
  const end = polarToCartesian(cx, cy, r, startAngle + clampedDelta);
  const largeArcFlag = clampedDelta > 180 ? 1 : 0;

  return [
    'M', start.x, start.y,
    'A', r, r, 0, largeArcFlag, 1, end.x, end.y,
  ].join(' ');
}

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
  const [nowDate, setNowDate] = useState(() => new Date());

  // Keep current time needle updated
  useEffect(() => {
    const timer = setInterval(() => setNowDate(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const startMs = new Date(experimentStartDate).getTime();
  const dayNumber = Math.max(1, Math.min(30, Math.floor((nowDate.getTime() - startMs) / 86400000) + 1));

  // Compute total logged time
  const totalMinutes = events.reduce((sum, e) => sum + e.durationMinutes, 0);
  const totalHours = (totalMinutes / 60).toFixed(1);
  const remainingMinutes = Math.max(0, 1440 - totalMinutes);
  const remainingHours = (remainingMinutes / 60).toFixed(1);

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

  // Clock Geometry: 240x240 viewBox
  const clockCenter = 120;
  const clockRadius = 86;
  const strokeWidth = 14;

  // Current time position on 24-hour clock
  const currentMinutesOfDay = nowDate.getHours() * 60 + nowDate.getMinutes();
  const currentAngle = (currentMinutesOfDay / 1440) * 360;
  const currentPos = polarToCartesian(clockCenter, clockCenter, clockRadius, currentAngle);

  // Hour markers: 12a (0h), 6a (6h), 12p (12h), 6p (18h)
  const hourMarkers = [
    { label: '12a', angle: 0 },
    { label: '3a', angle: 45 },
    { label: '6a', angle: 90 },
    { label: '9a', angle: 135 },
    { label: '12p', angle: 180 },
    { label: '3p', angle: 225 },
    { label: '6p', angle: 270 },
    { label: '9p', angle: 315 },
  ];

  return (
    <div className="w-full h-full flex flex-col gap-2 overflow-hidden select-none px-1">
      {/* 1. VISUAL 24-HOUR TASK CLOCK */}
      <section className="flex flex-col items-center justify-center shrink-0 relative py-1">
        <div className="relative w-[215px] h-[215px] flex items-center justify-center">
          <svg
            viewBox="0 0 240 240"
            className="w-full h-full transform -rotate-0 overflow-visible"
          >
            {/* Background Clock Track (Empty 24 hours) */}
            <circle
              cx={clockCenter}
              cy={clockCenter}
              r={clockRadius}
              fill="none"
              stroke="rgba(255, 255, 255, 0.05)"
              strokeWidth={strokeWidth}
            />

            {/* Hour Markers & Ticks */}
            {hourMarkers.map((m) => {
              const tickOuter = polarToCartesian(clockCenter, clockCenter, clockRadius + 9, m.angle);
              const tickInner = polarToCartesian(clockCenter, clockCenter, clockRadius + 4, m.angle);
              const labelPos = polarToCartesian(clockCenter, clockCenter, clockRadius + 18, m.angle);
              const isMajor = m.angle % 90 === 0;

              return (
                <g key={m.angle}>
                  <line
                    x1={tickInner.x}
                    y1={tickInner.y}
                    x2={tickOuter.x}
                    y2={tickOuter.y}
                    stroke={isMajor ? 'rgba(255, 255, 255, 0.3)' : 'rgba(255, 255, 255, 0.12)'}
                    strokeWidth={isMajor ? 1.5 : 1}
                  />
                  {isMajor && (
                    <text
                      x={labelPos.x}
                      y={labelPos.y}
                      fill="rgba(168, 162, 158, 0.65)"
                      fontSize="9"
                      fontWeight="600"
                      textAnchor="middle"
                      dominantBaseline="central"
                    >
                      {m.label}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Task Time Slices (Arcs along the 24-hour rim) */}
            {events.map((evt) => {
              const startMins = timeStringToMinutes(evt.startTime);
              const startAngle = (startMins / 1440) * 360;
              const deltaAngle = (evt.durationMinutes / 1440) * 360;
              const color = CATEGORY_COLORS[evt.category] || '#f59e0b';
              const arcPath = describeArc(clockCenter, clockCenter, clockRadius, startAngle, deltaAngle);

              if (!arcPath) return null;

              return (
                <path
                  key={evt.id}
                  d={arcPath}
                  fill="none"
                  stroke={color}
                  strokeWidth={strokeWidth - 1}
                  strokeLinecap="round"
                  opacity={0.9}
                  className="transition-all duration-300"
                />
              );
            })}

            {/* Real-Time "NOW" Indicator Dot on the 24-Hour Clock */}
            <circle
              cx={currentPos.x}
              cy={currentPos.y}
              r={5}
              fill="#fbbf24"
              className="animate-pulse"
            />
            <circle
              cx={currentPos.x}
              cy={currentPos.y}
              r={2}
              fill="#ffffff"
            />
          </svg>

          {/* Center of the Clock: Quick Metric & Log Button */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-auto">
            <span className="text-2xl font-bold tracking-tight text-stone-100 font-display">
              {totalHours}h
            </span>
            <span className="text-[10px] text-stone-400 font-medium">
              of 24h logged
            </span>
            <span className="text-[9.5px] text-amber-400/90 font-medium mt-0.5">
              {remainingHours}h left
            </span>

            <button
              onClick={() => handleOpenModal('Focus Session', 'deep_work', '09:00', '13:00')}
              className="mt-1 px-3 py-1 rounded-full bg-amber-500 hover:bg-amber-400 active:scale-95 text-stone-950 font-semibold text-[10.5px] flex items-center gap-1 shadow-md shadow-amber-500/10 cursor-pointer transition-transform"
            >
              <Plus size={12} />
              <span>Log Time</span>
            </button>
          </div>
        </div>

        {/* Quick Category Suggestion Pills */}
        <div className="flex items-center justify-center gap-1.5 mt-2 w-full max-w-[340px]">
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
              className="flex-1 py-1 rounded-lg text-[10px] font-medium text-stone-300 bg-[#161412] hover:bg-[#201c18] active:scale-[0.97] border border-white/5 transition-all text-center cursor-pointer"
            >
              {sug.label}
            </button>
          ))}
        </div>
      </section>

      {/* 2. TODAY'S SCHEDULE FEED */}
      <section className="flex flex-col gap-1 flex-1 min-h-0 overflow-hidden pt-1">
        <div className="flex items-center justify-between pb-1 border-b border-white/5 shrink-0 px-1">
          <span className="text-xs font-semibold text-stone-300">
            Today&apos;s Schedule
          </span>
          <span className="text-[10px] text-stone-500 font-medium">
            {events.length} {events.length === 1 ? 'task' : 'tasks'}
          </span>
        </div>

        {events.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-4 text-stone-500">
            <p className="text-xs font-medium text-stone-400">Clock is clear</p>
            <p className="text-[10.5px] text-stone-500 mt-0.5">Tap Log Time to place tasks on your 24h clock.</p>
          </div>
        ) : (
          <div className="flex-1 flex flex-col gap-1.5 overflow-y-auto pr-0.5 min-h-0">
            {events.map((evt) => {
              const color = CATEGORY_COLORS[evt.category] || '#f59e0b';

              return (
                <div
                  key={evt.id}
                  className="flex items-center justify-between py-2 px-3 bg-[#161412]/70 border border-white/5 rounded-xl shrink-0 hover:border-white/10 transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <span
                      style={{
                        backgroundColor: `${color}15`,
                        borderColor: `${color}30`,
                        color: color,
                      }}
                      className="px-2 py-0.5 rounded-md font-semibold text-[10.5px] border shrink-0"
                    >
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
                    title="Remove task"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 3. CLEAN TIME-RANGE LOGGING MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 select-auto">
          <div className="w-full max-w-[340px] bg-[#161412] border border-white/10 rounded-2xl p-4 flex flex-col gap-3 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <span className="font-semibold text-xs text-stone-100">
                Log Time to Clock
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
              {/* Activity Name */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] text-stone-400 font-medium">
                  Activity Name:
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

              {/* Quick Category Chips */}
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

              {/* From and To Times */}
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

              {/* Calculated Duration Readout */}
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
                <span>Save to Clock</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
