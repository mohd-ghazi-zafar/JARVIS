import { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, CheckCircle, Clock } from 'lucide-react';
import type { TimelineCategory } from '../../types';
import { sound } from '../../utils/audio';

interface TemporalTimerProps {
  onSessionComplete: (durationMinutes: number, title: string, category: TimelineCategory) => void;
  onTimerStart?: () => void;
}

const PRESETS = [
  { label: '15m Sprint', minutes: 15 },
  { label: '25m Focus', minutes: 25 },
  { label: '45m Deep', minutes: 45 },
  { label: '60m Block', minutes: 60 },
  { label: '90m Flow', minutes: 90 },
];

const CATEGORIES: { id: TimelineCategory; label: string; color: string }[] = [
  { id: 'deep_work', label: 'Deep Work', color: '#ff6a00' },
  { id: 'study', label: 'Study', color: '#3b82f6' },
  { id: 'health', label: 'Health', color: '#10b981' },
  { id: 'routine', label: 'Routine', color: '#94a3b8' },
  { id: 'rest', label: 'Rest', color: '#a855f7' },
];

export function TemporalTimer({ onSessionComplete, onTimerStart }: TemporalTimerProps) {
  const [selectedMinutes, setSelectedMinutes] = useState<number>(25);
  const [timeLeft, setTimeLeft] = useState<number>(25 * 60);
  const [totalSeconds, setTotalSeconds] = useState<number>(25 * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [category, setCategory] = useState<TimelineCategory>('deep_work');
  const [taskName, setTaskName] = useState<string>('Deep Focus Block');
  const [isCompleted, setIsCompleted] = useState<boolean>(false);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Formatting MM:SS
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const timeFormatted = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  const progressPercent = Math.max(0, Math.min(100, ((totalSeconds - timeLeft) / totalSeconds) * 100));

  // Timer countdown
  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current!);
            setIsRunning(false);
            setIsCompleted(true);
            sound.playFocusBell();
            onSessionComplete(selectedMinutes, taskName, category);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [category, isRunning, onSessionComplete, selectedMinutes, taskName, timeLeft]);

  const handleStart = () => {
    setIsRunning(true);
    setIsCompleted(false);
    sound.playDialClick(1400);
    onTimerStart?.();
  };

  const handlePause = () => {
    setIsRunning(false);
    sound.playDialClick(900);
  };

  const handleReset = (mins = selectedMinutes) => {
    setIsRunning(false);
    setIsCompleted(false);
    setTimeLeft(mins * 60);
    setTotalSeconds(mins * 60);
    sound.playDialClick(1100);
  };

  const handleSelectPreset = (mins: number) => {
    setSelectedMinutes(mins);
    handleReset(mins);
  };

  return (
    <div className="w-full flex flex-col items-center gap-3 text-center">
      {/* Timer Header */}
      <div className="flex items-center gap-2 text-[11px] text-stone-400 font-medium">
        <Clock size={13} className="text-amber-400" />
        <span className="text-stone-300 font-semibold">Chrono Timer</span>
        <span className="text-stone-600">•</span>
        <span className={isRunning ? 'text-emerald-400 font-medium' : 'text-stone-400'}>
          {isCompleted ? 'Block Completed' : isRunning ? 'Session Active' : 'Standby'}
        </span>
      </div>

      {/* Main Glowing Digital Clock Display Card */}
      <div className="soft-card relative flex flex-col items-center justify-center p-4 w-full max-w-sm">
        {/* Progress Bar Background */}
        <div className="w-full bg-[#171412] rounded-full h-1.5 mb-3 overflow-hidden border border-white/5">
          <div
            className="bg-amber-400 h-full rounded-full transition-all duration-1000 ease-linear"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Digital Clock */}
        <div className="text-5xl sm:text-6xl font-bold tracking-tight text-stone-100 tabular-nums select-none">
          {timeFormatted}
        </div>

        {/* Focus Task Name Input */}
        <div className="w-full mt-3">
          <input
            type="text"
            value={taskName}
            onChange={(e) => setTaskName(e.target.value)}
            disabled={isRunning}
            placeholder="Focus block title..."
            className="w-full bg-[#12100e] border border-white/10 rounded-xl px-3 py-1.5 text-center text-xs text-stone-200 placeholder-stone-500 focus:outline-none focus:border-amber-500/50 transition-colors"
          />
        </div>
      </div>

      {/* Preset Duration Pills */}
      <div className="flex flex-wrap items-center justify-center gap-1.5 max-w-md">
        {PRESETS.map((p) => (
          <button
            key={p.minutes}
            onClick={() => handleSelectPreset(p.minutes)}
            disabled={isRunning}
            className={`soft-btn text-[10.5px] px-3 py-1 rounded-lg ${
              selectedMinutes === p.minutes ? 'soft-btn-accent' : ''
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap items-center justify-center gap-1.5 max-w-md">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => {
              setCategory(cat.id);
              sound.playDialClick(1300);
            }}
            disabled={isRunning}
            className={`px-2.5 py-1 rounded-lg text-[10px] font-medium transition-all ${
              category === cat.id
                ? 'bg-amber-500/15 border border-amber-500/35 text-amber-300 font-semibold'
                : 'bg-[#181512] border border-white/5 text-stone-400 hover:text-stone-200'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Action Controls: Start / Pause / Reset */}
      <div className="flex items-center gap-2 mt-1">
        {!isRunning ? (
          <button
            onClick={handleStart}
            className="soft-btn soft-btn-accent px-5 py-2 rounded-xl text-xs font-semibold gap-1.5"
          >
            <Play size={13} fill="currentColor" />
            <span>Start Session</span>
          </button>
        ) : (
          <button
            onClick={handlePause}
            className="soft-btn px-5 py-2 rounded-xl text-xs font-semibold gap-1.5"
          >
            <Pause size={13} fill="currentColor" />
            <span>Pause Sync</span>
          </button>
        )}

        <button
          onClick={() => handleReset()}
          className="soft-btn px-3 py-2 rounded-xl text-xs gap-1"
          title="Reset Timer"
        >
          <RotateCcw size={12} />
          <span>Reset</span>
        </button>

        {isCompleted && (
          <button
            onClick={() => onSessionComplete(selectedMinutes, taskName, category)}
            className="soft-btn px-3 py-2 rounded-xl text-xs text-emerald-300 gap-1"
          >
            <CheckCircle size={13} />
            <span>Log Block</span>
          </button>
        )}
      </div>
    </div>
  );
}
