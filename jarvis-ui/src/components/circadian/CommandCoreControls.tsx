import React, { useState, useEffect } from 'react';
import { Lock, Unlock, Shield, ShieldCheck, Sparkles, Plus } from 'lucide-react';
import type { CircadianSchedule } from '../../types';
import { sound } from '../../utils/audio';

interface CommandCoreControlsProps {
  schedule: CircadianSchedule;
  onToggleLock: () => void;
  selectedDuration: number;
  onSelectDuration: (mins: number) => void;
  isShieldActive: boolean;
  onToggleShield: () => void;
  onSelectLeadTime: (mins: 15 | 30 | 45) => void;
  onAddGrace: () => void;
  onOpenRhythmSheet: () => void;
  isSessionActive?: boolean;
}

export const CommandCoreControls: React.FC<CommandCoreControlsProps> = ({
  schedule,
  onToggleLock,
  selectedDuration,
  onSelectDuration,
  isShieldActive,
  onToggleShield,
  onSelectLeadTime,
  onAddGrace,
  onOpenRhythmSheet,
  isSessionActive = false,
}) => {
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (!schedule.graceExpiresAt) return;
    const interval = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(interval);
  }, [schedule.graceExpiresAt]);

  const graceSecondsLeft = schedule.graceExpiresAt
    ? Math.max(0, Math.floor((schedule.graceExpiresAt - nowMs) / 1000))
    : 0;

  const graceMins = Math.floor(graceSecondsLeft / 60);
  const graceSecs = graceSecondsLeft % 60;
  const graceCountdown = `${graceMins}:${String(graceSecs).padStart(2, '0')}`;

  const durations = [25, 45, 60, 90];

  const handleCycleLeadTime = () => {
    const next = schedule.windDownLeadMinutes === 15 ? 30 : schedule.windDownLeadMinutes === 30 ? 45 : 15;
    onSelectLeadTime(next as 15 | 30 | 45);
    sound.playDialClick(1300);
  };

  // 1. ZEN MODE (Active Session): Single calm status bar, zero configuration clutter
  if (isSessionActive) {
    return (
      <div
        style={{
          width: '100%',
          marginTop: '16px',
          backgroundColor: 'var(--card-alabaster)',
          borderRadius: '999px',
          padding: '8px 16px',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: '11px',
        }}
      >
        {/* Shield Toggle */}
        <button
          onClick={() => {
            onToggleShield();
            sound.playDialClick(isShieldActive ? 1100 : 1500);
          }}
          style={{
            background: 'none',
            border: 'none',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            cursor: 'pointer',
            fontSize: '11px',
            fontWeight: 600,
            color: isShieldActive ? 'var(--accent-slate-dark)' : 'var(--text-secondary)',
          }}
        >
          {isShieldActive ? <ShieldCheck size={14} color="var(--accent-slate)" /> : <Shield size={14} />}
          <span>{isShieldActive ? 'Shield Intercepting' : 'Shield Standby'}</span>
        </button>

        <span style={{ color: 'rgba(92, 114, 102, 0.25)' }}>•</span>

        {/* Bedtime Lock Status */}
        <button
          onClick={onToggleLock}
          style={{
            background: 'none',
            border: 'none',
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
            cursor: 'pointer',
            fontSize: '11px',
            fontWeight: 600,
            color: schedule.isLocked ? 'var(--accent-slate-dark)' : 'var(--text-secondary)',
          }}
        >
          {schedule.isLocked ? <Lock size={12} color="var(--accent-slate)" /> : <Unlock size={12} />}
          <span>{schedule.isLocked ? 'Bedtime Locked' : 'Bedtime Unlocked'}</span>
        </button>

        <span style={{ color: 'rgba(92, 114, 102, 0.25)' }}>•</span>

        {/* Grace Extension */}
        <button
          onClick={onAddGrace}
          disabled={schedule.isLocked && graceSecondsLeft > 0}
          style={{
            background: 'none',
            border: 'none',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            cursor: 'pointer',
            fontSize: '11px',
            fontWeight: 600,
            color: graceSecondsLeft > 0 ? 'var(--accent-slate-dark)' : 'var(--text-secondary)',
          }}
        >
          <span>{graceSecondsLeft > 0 ? `Grace: ${graceCountdown}` : '+15m Grace'}</span>
          <Plus size={11} color="var(--accent-slate)" />
        </button>
      </div>
    );
  }

  // 2. IDLE MODE: Unified, sleek minimalist control panel (No stacked box clutter)
  return (
    <div
      style={{
        width: '100%',
        marginTop: '16px',
        backgroundColor: 'var(--card-alabaster)',
        borderRadius: '20px',
        padding: '10px 14px',
        border: '1px solid var(--border-subtle)',
        boxShadow: 'var(--shadow-card)',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
      }}
    >
      {/* Row 1: Duration Selector */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span
          style={{
            fontSize: '10px',
            fontWeight: 700,
            color: 'var(--text-muted)',
            textTransform: 'uppercase',
            letterSpacing: '0.6px',
            paddingLeft: '4px',
          }}
        >
          Duration
        </span>

        <div style={{ display: 'flex', gap: '3px', backgroundColor: 'rgba(202, 214, 205, 0.35)', padding: '2px', borderRadius: '999px' }}>
          {durations.map((d) => {
            const isSelected = selectedDuration === d;
            return (
              <button
                key={d}
                onClick={() => {
                  onSelectDuration(d);
                  sound.playDialClick(1150 + d * 5);
                }}
                className="numeral"
                style={{
                  padding: '5px 12px',
                  borderRadius: '999px',
                  border: 'none',
                  backgroundColor: isSelected ? 'var(--accent-slate)' : 'transparent',
                  color: isSelected ? '#FFFFFF' : 'var(--text-secondary)',
                  fontSize: '11px',
                  fontWeight: isSelected ? 700 : 500,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                {d}m
              </button>
            );
          })}
        </div>
      </div>

      {/* Row 2: Subtle Hairline Divider & Secondary Controls */}
      <div
        style={{
          borderTop: '1px solid rgba(92, 114, 102, 0.1)',
          paddingTop: '8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: '11px',
        }}
      >
        {/* Bedtime Lock Toggle */}
        <button
          onClick={onToggleLock}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
            fontSize: '11px',
            fontWeight: 600,
            color: schedule.isLocked ? 'var(--accent-slate-dark)' : 'var(--text-secondary)',
            padding: '2px 4px',
          }}
        >
          {schedule.isLocked ? <Lock size={12} color="var(--accent-slate)" /> : <Unlock size={12} />}
          <span>{schedule.isLocked ? 'Locked' : 'Unlocked'}</span>
        </button>

        <span style={{ color: 'rgba(92, 114, 102, 0.2)' }}>•</span>

        {/* Shield Toggle */}
        <button
          onClick={() => {
            onToggleShield();
            sound.playDialClick(isShieldActive ? 1100 : 1500);
          }}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
            fontSize: '11px',
            fontWeight: 600,
            color: isShieldActive ? 'var(--accent-slate-dark)' : 'var(--text-secondary)',
            padding: '2px 4px',
          }}
        >
          {isShieldActive ? <ShieldCheck size={13} color="var(--accent-slate)" /> : <Shield size={13} />}
          <span>{isShieldActive ? 'Shield On' : 'Shield Off'}</span>
        </button>

        <span style={{ color: 'rgba(92, 114, 102, 0.2)' }}>•</span>

        {/* Wind-Down Lead */}
        <button
          onClick={handleCycleLeadTime}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            fontSize: '11px',
            fontWeight: 600,
            color: 'var(--text-secondary)',
            display: 'flex',
            alignItems: 'center',
            gap: '3px',
            padding: '2px 4px',
          }}
          title="Click to cycle lead time (15m/30m/45m)"
        >
          <span style={{ color: 'var(--text-muted)' }}>Wind-Down</span>
          <span className="numeral" style={{ fontWeight: 700, color: 'var(--accent-slate-dark)' }}>
            {schedule.windDownLeadMinutes}m
          </span>
        </button>

        <span style={{ color: 'rgba(92, 114, 102, 0.2)' }}>•</span>

        {/* Rhythm Sheet Trigger */}
        <button
          onClick={onOpenRhythmSheet}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            fontSize: '11px',
            fontWeight: 600,
            color: 'var(--accent-slate-dark)',
            display: 'flex',
            alignItems: 'center',
            gap: '3px',
            padding: '2px 4px',
          }}
        >
          <Sparkles size={11} color="var(--accent-slate)" />
          <span>Rhythm</span>
        </button>
      </div>
    </div>
  );
};
