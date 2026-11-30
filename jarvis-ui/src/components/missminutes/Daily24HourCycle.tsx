import React, { useState, useEffect } from 'react';
import { Plus, X, Check, Trash2, Clock, Sparkles } from 'lucide-react';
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
  deep_work: '#f59e0b', // Warm amber / TVA gold for work
  study: '#38bdf8',     // Sky blue for study/learning
  health: '#34d399',    // Emerald green for fitness
  routine: '#94a3b8',   // Slate for living & routine
};

const CATEGORY_LABELS: Record<TimelineCategory, string> = {
  rest: 'Sleep & Rest',
  deep_work: 'Deep Work',
  study: 'Study / Learn',
  health: 'Fitness / Health',
  routine: 'Living Routine',
};

const QUICK_SUGGESTIONS: { label: string; title: string; category: TimelineCategory; defaultStart: string; defaultEnd: string }[] = [
  { label: 'Sleep', title: 'Night Sleep', category: 'rest', defaultStart: '23:00', defaultEnd: '07:00' },
  { label: 'Work', title: 'Deep Work', category: 'deep_work', defaultStart: '09:00', defaultEnd: '13:00' },
  { label: 'Study', title: 'Study Session', category: 'study', defaultStart: '14:00', defaultEnd: '16:00' },
  { label: 'Fitness', title: 'Daily Workout', category: 'health', defaultStart: '17:30', defaultEnd: '18:30' },
  { label: 'Living', title: 'Daily Routine', category: 'routine', defaultStart: '19:00', defaultEnd: '20:30' },
];

function timeStringToMinutes(timeStr: string): number {
  if (!timeStr) return 0;
  const match12 = timeStr.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
  if (match12) {
    let h = parseInt(match12[1], 10);
    const m = parseInt(match12[2], 10);
    const period = match12[3] ? match12[3].toUpperCase() : null;
    if (period === 'PM' && h < 12) h += 12;
    if (period === 'AM' && h === 12) h = 0;
    return (h % 24) * 60 + m;
  }
  return 0;
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  // 0 deg is at TOP (12:00 AM Midnight)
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
  const [activityTitle, setActivityTitle] = useState('Night Sleep');
  const [category, setCategory] = useState<TimelineCategory>('rest');
  const [startTime, setStartTime] = useState('23:00');
  const [endTime, setEndTime] = useState('07:00');
  const [hoveredEventId, setHoveredEventId] = useState<string | null>(null);
  const [nowDate, setNowDate] = useState(() => new Date());

  // Update current time needle every 30 seconds
  useEffect(() => {
    const timer = setInterval(() => setNowDate(new Date()), 30000);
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
    let startTotal = (startH || 0) * 60 + (startM || 0);
    let endTotal = (endH || 0) * 60 + (endM || 0);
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

  const handleQuickAdd = (title: string, cat: TimelineCategory, start: string, end: string) => {
    const durMins = calculateDurationMinutes(start, end);
    if (durMins <= 0) return;
    onAddEvent({
      title,
      category: cat,
      startTime: format12h(start),
      endTime: format12h(end),
      durationMinutes: durMins,
      energyRating: 5,
      dayNumber,
    });
    sound.playDialClick(1400);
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

  // 24h Clock Geometry: 240x240 viewBox
  const clockCenter = 120;
  const outerRadius = 88;
  const strokeWidth = 14;

  // Live Current Time needle
  const currentMinute = nowDate.getHours() * 60 + nowDate.getMinutes();
  const currentAngle = (currentMinute / 1440) * 360;
  const currentPos = polarToCartesian(clockCenter, clockCenter, outerRadius, currentAngle);

  // Digital time readout for clock center
  const liveDigitalTime = nowDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  // Hour label markers (major 3h intervals)
  const hourMarkers = [
    { label: '12a', hour: 0 },
    { label: '3a', hour: 3 },
    { label: '6a', hour: 6 },
    { label: '9a', hour: 9 },
    { label: '12p', hour: 12 },
    { label: '3p', hour: 15 },
    { label: '6p', hour: 18 },
    { label: '9p', hour: 21 },
  ];

  return (
    <div className="w-full h-full flex flex-col gap-2 overflow-hidden select-none px-1">
      {/* 1. VISUAL 24-HOUR TASK CLOCK STAGE */}
      <section className="flex flex-col items-center justify-center shrink-0 pt-0.5 relative">
        <div className="relative flex items-center justify-center">
          <svg
            viewBox="0 0 240 240"
            className="w-[195px] h-[195px] drop-shadow-md overflow-visible"
          >
            <defs>
              {/* Radial subtle ambient glow */}
              <radialGradient id="tvaDialGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#1a140e" stopOpacity="0.9" />
                <stop offset="85%" stopColor="#120e0b" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#0a0806" stopOpacity="1" />
              </radialGradient>

              {/* Day/Night visual indicators */}
              <linearGradient id="nightArcGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#6366f1" stopOpacity="0.25" />
                <stop offset="100%" stopColor="#a855f7" stopOpacity="0.15" />
              </linearGradient>
            </defs>

            {/* Base Dial Plate */}
            <circle
              cx={clockCenter}
              cy={clockCenter}
              r={outerRadius}
              fill="url(#tvaDialGlow)"
              stroke="rgba(255, 255, 255, 0.07)"
              strokeWidth="1"
            />

            {/* Night hemisphere background track (9 PM to 6 AM: 315° to 90° = 135° sweep) */}
            <path
              d={describeArc(clockCenter, clockCenter, outerRadius, 315, 135)}
              fill="none"
              stroke="rgba(99, 102, 241, 0.08)"
              strokeWidth={strokeWidth}
            />

            {/* Day hemisphere background track (6 AM to 9 PM: 90° to 315° = 225° sweep) */}
            <path
              d={describeArc(clockCenter, clockCenter, outerRadius, 90, 225)}
              fill="none"
              stroke="rgba(245, 158, 11, 0.06)"
              strokeWidth={strokeWidth}
            />

            {/* Subtle 24-hour tick marks */}
            {Array.from({ length: 24 }).map((_, i) => {
              const tickAngle = (i / 24) * 360;
              const isMajor = i % 3 === 0;
              const innerTickR = isMajor ? outerRadius - 9 : outerRadius - 5;
              const outerTickR = outerRadius + 2;
              const p1 = polarToCartesian(clockCenter, clockCenter, innerTickR, tickAngle);
              const p2 = polarToCartesian(clockCenter, clockCenter, outerTickR, tickAngle);
              return (
                <line
                  key={`tick-${i}`}
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  stroke={isMajor ? 'rgba(255, 255, 255, 0.25)' : 'rgba(255, 255, 255, 0.09)'}
                  strokeWidth={isMajor ? 1.5 : 0.8}
                />
              );
            })}

            {/* Major Hour Labels around dial perimeter */}
            {hourMarkers.map((m) => {
              const angle = (m.hour / 24) * 360;
              const pos = polarToCartesian(clockCenter, clockCenter, outerRadius + 15, angle);
              return (
                <text
                  key={m.label}
                  x={pos.x}
                  y={pos.y + 3}
                  textAnchor="middle"
                  fill="rgba(255, 255, 255, 0.45)"
                  fontSize="8.5"
                  fontWeight="600"
                  fontFamily="monospace"
                >
                  {m.label}
                </text>
              );
            })}

            {/* LOGGED TASK ARCS ON CLOCK */}
            {events.map((evt) => {
              const startM = timeStringToMinutes(evt.startTime);
              const durM = evt.durationMinutes;
              const startAngle = (startM / 1440) * 360;
              const deltaAngle = (durM / 1440) * 360;
              const isHovered = hoveredEventId === evt.id;
              const color = CATEGORY_COLORS[evt.category] || '#f59e0b';

              return (
                <path
                  key={evt.id}
                  d={describeArc(clockCenter, clockCenter, outerRadius, startAngle, deltaAngle)}
                  fill="none"
                  stroke={color}
                  strokeWidth={isHovered ? strokeWidth + 3 : strokeWidth}
                  strokeLinecap="round"
                  className="transition-all duration-200 cursor-pointer"
                  style={{
                    filter: isHovered ? `drop-shadow(0 0 6px ${color})` : `drop-shadow(0 0 2px ${color}88)`,
                    opacity: hoveredEventId && !isHovered ? 0.45 : 1,
                  }}
                  onMouseEnter={() => setHoveredEventId(evt.id)}
                  onMouseLeave={() => setHoveredEventId(null)}
                />
              );
            })}

            {/* CURRENT TIME LIVE NEEDLE */}
            <circle
              cx={currentPos.x}
              cy={currentPos.y}
              r="4.5"
              fill="#f59e0b"
              stroke="#ffffff"
              strokeWidth="1.5"
              style={{ filter: 'drop-shadow(0 0 5px #f59e0b)' }}
            />

            {/* INTERACTIVE CENTER CORE */}
            <circle
              cx={clockCenter}
              cy={clockCenter}
              r="63"
              fill="#14100c"
              stroke="rgba(255, 255, 255, 0.08)"
              strokeWidth="1"
              className="cursor-pointer hover:stroke-amber-500/50 transition-colors"
              onClick={() => handleOpenModal()}
            />

            {/* Center Text Readout */}
            <text
              x={clockCenter}
              y={clockCenter - 14}
              textAnchor="middle"
              fill="#f5f2eb"
              fontSize="13"
              fontWeight="700"
              fontFamily="monospace"
              className="pointer-events-none"
            >
              {liveDigitalTime}
            </text>

            <text
              x={clockCenter}
              y={clockCenter + 3}
              textAnchor="middle"
              fill="#f59e0b"
              fontSize="11.5"
              fontWeight="700"
              className="pointer-events-none"
            >
              {totalHours}h <tspan fill="#a8a29e" fontSize="9.5" fontWeight="400">/ 24h</tspan>
            </text>

            <text
              x={clockCenter}
              y={clockCenter + 18}
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="9"
              fontWeight="500"
              className="pointer-events-none"
            >
              {remainingHours}h left
            </text>

            <text
              x={clockCenter}
              y={clockCenter + 32}
              textAnchor="middle"
              fill="#f59e0b"
              fontSize="8.5"
              fontWeight="600"
              opacity="0.8"
              className="pointer-events-none tracking-wide"
            >
              + TAP TO LOG
            </text>
          </svg>
        </div>
      </section>

      {/* 2. PRIMARY ACTION BAR & SUGGESTION CHIPS */}
      <section className="flex flex-col gap-1.5 shrink-0 px-1">
        <button
          onClick={() => handleOpenModal('Focus Session', 'deep_work', '09:00', '13:00')}
          className="w-full py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-[0.99] text-stone-950 font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md shadow-amber-500/15 cursor-pointer"
        >
          <Plus size={15} strokeWidth={2.5} />
          <span>+ Log Activity to Clock</span>
        </button>

        {/* Quick Suggestion Chips */}
        <div className="flex items-center justify-between gap-1">
          {QUICK_SUGGESTIONS.map((sug) => (
            <button
              key={sug.label}
              onClick={() => handleOpenModal(sug.title, sug.category, sug.defaultStart, sug.defaultEnd)}
              className="flex-1 py-1 rounded-lg text-[10px] font-semibold text-stone-300 bg-[#161412] hover:bg-[#221d18] active:scale-[0.97] border border-white/5 hover:border-amber-500/30 transition-all text-center cursor-pointer"
            >
              {sug.label}
            </button>
          ))}
        </div>
      </section>

      {/* 3. TODAY'S SCHEDULE FEED (NO DEAD BLACK HOLE) */}
      <section className="flex flex-col gap-1.5 flex-1 min-h-0 overflow-hidden pt-0.5 px-1">
        <div className="flex items-center justify-between pb-1 border-b border-white/5 shrink-0 px-0.5">
          <span className="text-xs font-semibold text-stone-200">
            Today&apos;s Schedule
          </span>
          <span className="text-[10px] text-amber-400/90 font-medium font-mono">
            {events.length} {events.length === 1 ? 'task' : 'tasks'} · {totalHours}h
          </span>
        </div>

        {events.length === 0 ? (
          /* RICH QUICK-STARTER BLUEPRINT (Fills the space gracefully!) */
          <div className="flex-1 flex flex-col justify-center gap-2 p-3 bg-[#151210]/85 border border-white/5 rounded-2xl">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-stone-200 flex items-center gap-1.5">
                <Sparkles size={12} className="text-amber-400" />
                Sacred 24h Clock is Ready
              </span>
              <span className="text-[9.5px] text-stone-400 font-mono">0.0h logged</span>
            </div>
            <p className="text-[10.5px] text-stone-400 leading-snug">
              Record when and how long you slept and worked. Tap a starter below to map your day:
            </p>
            <div className="grid grid-cols-2 gap-2 mt-0.5">
              <button
                onClick={() => handleQuickAdd('Night Sleep', 'rest', '23:00', '07:00')}
                className="p-2.5 rounded-xl bg-[#1d1814] hover:bg-[#261f1a] active:scale-[0.98] border border-purple-500/20 text-left transition-all cursor-pointer group"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-purple-300 group-hover:text-purple-200">
                    🌙 Log Sleep
                  </span>
                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-purple-500/15 text-purple-300 font-mono font-bold">
                    8.0h
                  </span>
                </div>
                <span className="text-[9px] text-stone-500 mt-1 block font-mono">
                  11:00 PM – 07:00 AM
                </span>
              </button>

              <button
                onClick={() => handleQuickAdd('Deep Work', 'deep_work', '09:00', '13:00')}
                className="p-2.5 rounded-xl bg-[#1d1814] hover:bg-[#261f1a] active:scale-[0.98] border border-amber-500/20 text-left transition-all cursor-pointer group"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-amber-300 group-hover:text-amber-200">
                    ⚡ Deep Work
                  </span>
                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 font-mono font-bold">
                    4.0h
                  </span>
                </div>
                <span className="text-[9px] text-stone-500 mt-1 block font-mono">
                  09:00 AM – 01:00 PM
                </span>
              </button>
            </div>
          </div>
        ) : (
          /* SCROLLABLE TASK LIST WITH COLOR-MATCHED BARS */
          <div className="flex-1 flex flex-col gap-1.5 overflow-y-auto pr-0.5 min-h-0">
            {events.map((evt) => {
              const color = CATEGORY_COLORS[evt.category] || '#f59e0b';
              const isHovered = hoveredEventId === evt.id;

              return (
                <div
                  key={evt.id}
                  onMouseEnter={() => setHoveredEventId(evt.id)}
                  onMouseLeave={() => setHoveredEventId(null)}
                  className={`flex items-center justify-between py-2 px-3 rounded-xl shrink-0 transition-all ${
                    isHovered
                      ? 'bg-[#1f1a16] border border-amber-500/30'
                      : 'bg-[#161310]/80 border border-white/5 hover:border-white/10'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <div
                      className="w-1.5 h-7 rounded-full shrink-0"
                      style={{ backgroundColor: color }}
                    />

                    <span
                      className="px-2 py-0.5 rounded-md font-mono font-bold text-[10.5px] border shrink-0"
                      style={{
                        backgroundColor: `${color}18`,
                        color: color,
                        borderColor: `${color}30`,
                      }}
                    >
                      {evt.durationMinutes >= 60
                        ? `${(evt.durationMinutes / 60).toFixed(1)}h`
                        : `${evt.durationMinutes}m`}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="text-stone-200 font-semibold truncate text-xs">
                        {evt.title}
                      </div>
                      <div className="text-stone-400 text-[9.5px] flex items-center gap-1.5 font-mono">
                        <span>{evt.startTime} – {evt.endTime}</span>
                        <span className="text-stone-600">·</span>
                        <span className="text-stone-500">{CATEGORY_LABELS[evt.category]}</span>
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

      {/* 4. CLEAN TIME-RANGE LOGGING MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4 select-auto">
          <div className="w-full max-w-[340px] bg-[#161310] border border-white/10 rounded-2xl p-4 flex flex-col gap-3 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <span className="font-bold text-xs text-stone-100 flex items-center gap-1.5">
                <Clock size={13} className="text-amber-400" />
                Log Time to 24h Clock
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
              {/* Field 1: Custom Activity Name */}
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
                  className="w-full bg-[#100d0a] border border-white/10 rounded-xl px-3 py-2 text-xs text-stone-100 placeholder-stone-500 outline-none focus:border-amber-500/50 transition-colors"
                />
              </div>

              {/* Category Selector Chips */}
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
                        ? 'bg-amber-500/20 border-amber-500/40 text-amber-300 font-semibold'
                        : 'bg-[#100d0a] border-white/5 text-stone-400 hover:text-stone-200'
                    }`}
                  >
                    {sug.label}
                  </button>
                ))}
              </div>

              {/* Field 2 & 3: From and To Time Pickers */}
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
                    className="w-full bg-[#100d0a] border border-white/10 rounded-xl px-2.5 py-1.5 text-xs text-stone-100 outline-none focus:border-amber-500/50 transition-colors font-mono"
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
                    className="w-full bg-[#100d0a] border border-white/10 rounded-xl px-2.5 py-1.5 text-xs text-stone-100 outline-none focus:border-amber-500/50 transition-colors font-mono"
                  />
                </div>
              </div>

              {/* Calculated Duration Readout */}
              <div className="flex items-center justify-between px-3 py-2 bg-[#100d0a] rounded-xl border border-white/5">
                <span className="text-[10px] text-stone-400 font-medium">
                  Calculated Duration:
                </span>
                <span className="text-xs font-bold text-amber-400 font-mono">
                  {currentDurationHours} hours ({currentDurationMinutes}m)
                </span>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={currentDurationMinutes <= 0}
                className="w-full py-2.5 mt-1 bg-amber-500 hover:bg-amber-400 active:scale-[0.99] disabled:opacity-50 text-stone-950 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-md shadow-amber-500/15 cursor-pointer"
              >
                <Check size={14} strokeWidth={2.5} />
                <span>Save to 24h Clock</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
