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

  return (
    <div style={{ width: '100%', marginTop: '18px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
      {/* 1. Focus Duration Segmented Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: 'var(--card-alabaster)',
          borderRadius: '999px',
          padding: '4px',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', paddingLeft: '14px', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
          Block Length
        </div>
        <div style={{ display: 'flex', gap: '4px' }}>
          {durations.map((d) => {
            const isSelected = selectedDuration === d;
            return (
              <button
                key={d}
                onClick={() => {
                  onSelectDuration(d);
                  sound.playDialClick(1150 + d * 5);
                }}
                disabled={isSessionActive}
                className="numeral"
                style={{
                  padding: '7px 14px',
                  borderRadius: '999px',
                  border: 'none',
                  backgroundColor: isSelected ? 'var(--accent-slate)' : 'transparent',
                  color: isSelected ? '#FFFFFF' : 'var(--text-secondary)',
                  fontSize: '12px',
                  fontWeight: isSelected ? 700 : 600,
                  cursor: isSessionActive ? 'default' : 'pointer',
                  transition: 'all 0.18s cubic-bezier(0.16, 1, 0.3, 1)',
                  opacity: isSessionActive && !isSelected ? 0.4 : 1,
                }}
              >
                {d}m
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Primary 2-Card Execution Bar */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
        {/* Bedtime Lock Enforcer */}
        <button
          onClick={onToggleLock}
          style={{
            backgroundColor: schedule.isLocked ? 'var(--accent-slate-dark)' : 'var(--card-alabaster)',
            color: schedule.isLocked ? 'var(--white)' : 'var(--text-primary)',
            border: schedule.isLocked ? 'none' : '1px solid var(--border-subtle)',
            borderRadius: '999px',
            padding: '12px 16px',
            fontSize: '12px',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            cursor: 'pointer',
            boxShadow: 'var(--shadow-card)',
            transition: 'all 0.18s ease',
          }}
        >
          {schedule.isLocked ? <Lock size={14} /> : <Unlock size={14} color="var(--accent-slate)" />}
          <span>{schedule.isLocked ? 'Bedtime Locked' : 'Bedtime Unlocked'}</span>
        </button>

        {/* Distraction Shield Toggle */}
        <button
          onClick={() => {
            onToggleShield();
            sound.playDialClick(isShieldActive ? 1100 : 1500);
          }}
          style={{
            backgroundColor: isShieldActive ? 'rgba(92, 114, 102, 0.18)' : 'var(--card-alabaster)',
            border: isShieldActive ? '1.5px solid var(--accent-slate)' : '1px solid var(--border-subtle)',
            borderRadius: '999px',
            padding: '12px 16px',
            fontSize: '12px',
            fontWeight: 600,
            color: isShieldActive ? 'var(--accent-slate-dark)' : 'var(--text-secondary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            boxShadow: 'var(--shadow-card)',
            cursor: 'pointer',
            transition: 'all 0.18s ease',
          }}
        >
          {isShieldActive ? <ShieldCheck size={15} color="var(--accent-slate-dark)" /> : <Shield size={15} />}
          <span>{isShieldActive ? 'Shield Intercepting' : 'Shield Standby'}</span>
        </button>
      </div>

      {/* 3. Quiet Secondary Schedule Strip */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '6px 12px',
          backgroundColor: 'rgba(244, 241, 234, 0.65)',
          borderRadius: '999px',
          border: '1px solid var(--border-subtle)',
          fontSize: '11px',
          color: 'var(--text-secondary)',
        }}
      >
        {/* Wind-Down Lead Cycle */}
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
            gap: '4px',
            padding: '4px 6px',
          }}
          title="Click to cycle lead time (15m/30m/45m)"
        >
          <span style={{ color: 'var(--text-muted)' }}>Wind-Down:</span>
          <span className="numeral" style={{ fontWeight: 700, color: 'var(--accent-slate-dark)' }}>
            {schedule.windDownLeadMinutes}m
          </span>
        </button>

        <span style={{ color: 'rgba(92, 114, 102, 0.25)' }}>•</span>

        {/* Grace Trigger */}
        <button
          onClick={onAddGrace}
          disabled={schedule.isLocked && graceSecondsLeft > 0}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            fontSize: '11px',
            fontWeight: 600,
            color: graceSecondsLeft > 0 ? 'var(--accent-slate-dark)' : 'var(--text-secondary)',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            padding: '4px 6px',
          }}
        >
          <span style={{ color: 'var(--text-muted)' }}>Grace:</span>
          <span className="numeral" style={{ fontWeight: 700 }}>
            {graceSecondsLeft > 0 ? graceCountdown : '+15m'}
          </span>
          <Plus size={11} color="var(--accent-slate)" />
        </button>

        <span style={{ color: 'rgba(92, 114, 102, 0.25)' }}>•</span>

        {/* Weekly Rhythm Sheet Trigger */}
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
            gap: '4px',
            padding: '4px 6px',
          }}
        >
          <Sparkles size={11} color="var(--accent-slate)" />
          <span>Rhythm</span>
        </button>
      </div>
    </div>
  );
};
