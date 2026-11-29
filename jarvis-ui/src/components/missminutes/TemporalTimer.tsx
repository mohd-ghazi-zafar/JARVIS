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
    <div className="w-full flex flex-col items-center gap-4 text-center">
      {/* Timer Header */}
      <div className="flex items-center gap-2 text-xs text-orange-400/80 tracking-widest uppercase">
        <Clock size={14} className="text-orange-400" />
        <span>TVA Temporal Chronometer</span>
        <span className="text-orange-500/40">•</span>
        <span className={`font-bold ${isRunning ? 'text-green-400 animate-pulse' : 'text-orange-300'}`}>
          {isCompleted ? 'Block Pruned & Completed' : isRunning ? 'Chrono-Sync Active' : 'Stationary Standby'}
        </span>
      </div>

      {/* Main Glowing Digital Clock Display */}
      <div className="relative flex flex-col items-center justify-center p-6 sm:p-8 rounded-3xl tva-panel w-full max-w-sm border-orange-400/50 shadow-2xl">
        {/* Progress Bar Background */}
        <div className="w-full bg-orange-950/40 rounded-full h-1.5 mb-4 overflow-hidden border border-orange-500/20">
          <div
            className="bg-gradient-to-r from-orange-500 to-amber-300 h-full transition-all duration-1000 ease-linear"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Digital Clock */}
        <div className="text-6xl sm:text-7xl font-bold tracking-tight text-orange-100 tva-glow-text tabular-nums select-none font-mono">
          {timeFormatted}
        </div>

        {/* Focus Task Name Input */}
        <div className="w-full mt-3">
          <input
            type="text"
            value={taskName}
            onChange={(e) => setTaskName(e.target.value)}
            disabled={isRunning}
            placeholder="Name your focus block..."
            className="w-full bg-black/40 border border-orange-500/30 rounded-xl px-3 py-1.5 text-center text-xs sm:text-sm text-orange-200 focus:outline-none focus:border-orange-400 transition-colors"
          />
        </div>

        {/* Status indicator */}
        <p className="text-[11px] text-orange-400/70 mt-2 tracking-wider">
          {isRunning
            ? '"Tick-tock, Variant! Keep that timeline stable!"'
            : isCompleted
              ? '"Ta-da! Another clean block recorded for the Sacred Timeline!"'
              : '"Pick your duration and let\'s get to work, sugar!"'}
        </p>
      </div>

      {/* Preset Duration Pills */}
      <div className="flex flex-wrap items-center justify-center gap-1.5 max-w-md">
        {PRESETS.map((p) => (
          <button
            key={p.minutes}
            onClick={() => handleSelectPreset(p.minutes)}
            disabled={isRunning}
            className={`tva-btn px-3 py-1.5 rounded-xl text-xs font-bold tracking-wider uppercase transition-all ${
              selectedMinutes === p.minutes ? 'active border-orange-300 text-white' : 'opacity-80'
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
            className={`px-3 py-1 rounded-lg text-xs font-medium tracking-wide transition-all ${
              category === cat.id
                ? 'bg-orange-500/30 border border-orange-400 text-orange-100 shadow-sm'
                : 'bg-black/30 border border-orange-500/20 text-orange-300/70 hover:text-orange-200'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Action Controls: Start / Pause / Reset */}
      <div className="flex items-center gap-3 mt-1">
        {!isRunning ? (
          <button
            onClick={handleStart}
            className="tva-btn active rounded-2xl px-6 py-2.5 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-white shadow-lg"
          >
            <Play size={16} fill="currentColor" />
            <span>Start Chrono-Sync</span>
          </button>
        ) : (
          <button
            onClick={handlePause}
            className="tva-btn rounded-2xl px-6 py-2.5 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-orange-200"
          >
            <Pause size={16} fill="currentColor" />
            <span>Pause Sync</span>
          </button>
        )}

        <button
          onClick={() => handleReset()}
          className="tva-btn rounded-2xl px-4 py-2.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-orange-300/80"
          title="Reset Timer"
        >
          <RotateCcw size={14} />
          <span>Reset</span>
        </button>

        {isCompleted && (
          <button
            onClick={() => onSessionComplete(selectedMinutes, taskName, category)}
            className="tva-btn active rounded-2xl px-4 py-2.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-green-300"
          >
            <CheckCircle size={14} />
            <span>Log Block</span>
          </button>
        )}
      </div>
    </div>
  );
}
