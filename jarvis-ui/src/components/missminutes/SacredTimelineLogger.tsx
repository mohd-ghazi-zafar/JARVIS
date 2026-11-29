import React, { useState } from 'react';
import { Plus, Download, Clock, Trash2, Calendar, FileSpreadsheet, Sparkles } from 'lucide-react';
import type { TimelineCategory, TimelineEvent } from '../../types';
import { MissMinutesAvatar } from './MissMinutesAvatar';
import { sound } from '../../utils/audio';

interface SacredTimelineLoggerProps {
  events: TimelineEvent[];
  onAddEvent: (event: Omit<TimelineEvent, 'id' | 'timestamp'>) => void;
  onDeleteEvent: (id: string) => void;
  onExportJSON: () => void;
  onExportCSV: () => void;
  experimentStartDate: string;
}

export const SacredTimelineLogger: React.FC<SacredTimelineLoggerProps> = ({
  events,
  onAddEvent,
  onDeleteEvent,
  onExportJSON,
  onExportCSV,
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

  const categories: { id: TimelineCategory; label: string; color: string; bg: string }[] = [
    { id: 'deep_work', label: 'Deep Work', color: '#D46820', bg: 'rgba(212, 104, 32, 0.12)' },
    { id: 'study', label: 'Study', color: '#2B6CB0', bg: 'rgba(43, 108, 176, 0.12)' },
    { id: 'health', label: 'Health', color: '#2E8540', bg: 'rgba(46, 133, 64, 0.12)' },
    { id: 'routine', label: 'Routine', color: '#718096', bg: 'rgba(113, 128, 150, 0.12)' },
    { id: 'rest', label: 'Rest', color: '#805AD5', bg: 'rgba(128, 90, 213, 0.12)' },
  ];

  const durations = [15, 25, 45, 60, 90, 120];

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    // Approximate start/end time based on current time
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
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '14px' }}>
      {/* 1. Miss Minutes Feature Banner */}
      <div
        style={{
          backgroundColor: '#FFFDF9',
          borderRadius: '24px',
          border: '1.5px solid rgba(232, 122, 54, 0.25)',
          padding: '18px 16px 14px 16px',
          boxShadow: '0 8px 24px rgba(232, 122, 54, 0.08)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          position: 'relative',
        }}
      >
        <MissMinutesAvatar
          size={120}
          mood={events.length > 3 ? 'celebrate' : 'cheerful'}
          quote={
            events.length === 0
              ? "Hey y'all! Miss Minutes here! Let's log your first block for the Sacred Timeline!"
              : `Look at you go! Day ${dayNumber} of our 30-day run. We got ${totalHoursToday}h logged today!`
          }
        />

        {/* Experiment Progress Tracker Badge */}
        <div
          style={{
            marginTop: '10px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: 'rgba(232, 122, 54, 0.1)',
            padding: '4px 12px',
            borderRadius: '999px',
            fontSize: '11px',
            fontWeight: 700,
            color: '#ffaa2b',
          }}
        >
          <Calendar size={12} />
          <span>Day {dayNumber} of 30 • Sacred Timeline Experiment</span>
          <span style={{ color: 'rgba(255, 170, 43, 0.4)' }}>|</span>
          <span className="numeral">{events.length} Events Logged</span>
        </div>
      </div>

      {/* 2. Quick Log Action Trigger */}
      <div
        style={{
          backgroundColor: 'var(--card-alabaster)',
          borderRadius: '20px',
          padding: '12px 16px',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h3 style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
              Log Timeline Block
            </h3>
            <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
              Record every activity to build your 30-day personal intelligence dataset
            </p>
          </div>

          <button
            onClick={() => {
              setIsFormOpen(!isFormOpen);
              sound.playDialClick(1300);
            }}
            style={{
              padding: '7px 14px',
              borderRadius: '999px',
              border: 'none',
              backgroundColor: '#E87A36',
              color: '#FFFFFF',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              boxShadow: '0 3px 10px rgba(232, 122, 54, 0.3)',
              transition: 'all 0.18s ease',
            }}
          >
            <Plus size={13} strokeWidth={2.5} />
            <span>{isFormOpen ? 'Close' : 'Log Block'}</span>
          </button>
        </div>

        {/* Expandable Form */}
        {isFormOpen && (
          <form onSubmit={handleFormSubmit} style={{ marginTop: '14px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {/* Title Input */}
            <input
              type="text"
              placeholder="What did you work on? (e.g. Coding Engine, Workout, Physics)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: '12px',
                border: '1px solid var(--border-subtle)',
                backgroundColor: '#FFFDF9',
                fontSize: '13px',
                color: 'var(--text-primary)',
                outline: 'none',
              }}
            />

            {/* Category Pills */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {categories.map((c) => {
                const isSelected = category === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCategory(c.id)}
                    style={{
                      padding: '5px 12px',
                      borderRadius: '999px',
                      border: isSelected ? '1.5px solid #E87A36' : '1px solid var(--border-subtle)',
                      backgroundColor: isSelected ? '#E87A36' : c.bg,
                      color: isSelected ? '#FFFFFF' : c.color,
                      fontSize: '11px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    {c.label}
                  </button>
                );
              })}
            </div>

            {/* Duration Selector */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '2px' }}>
              <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)' }}>Duration:</span>
              <div style={{ display: 'flex', gap: '4px' }}>
                {durations.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDuration(d)}
                    className="numeral"
                    style={{
                      padding: '4px 9px',
                      borderRadius: '999px',
                      border: 'none',
                      backgroundColor: duration === d ? 'var(--accent-slate)' : 'rgba(92, 114, 102, 0.1)',
                      color: duration === d ? '#FFFFFF' : 'var(--text-secondary)',
                      fontSize: '11px',
                      fontWeight: duration === d ? 700 : 500,
                      cursor: 'pointer',
                    }}
                  >
                    {d}m
                  </button>
                ))}
              </div>
            </div>

            {/* Energy Level Selector (1-5) */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)' }}>Energy Rating:</span>
              <div style={{ display: 'flex', gap: '4px' }}>
                {[1, 2, 3, 4, 5].map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setEnergy(lvl)}
                    style={{
                      padding: '4px 8px',
                      borderRadius: '8px',
                      border: 'none',
                      backgroundColor: energy >= lvl ? 'rgba(232, 122, 54, 0.18)' : 'rgba(92, 114, 102, 0.08)',
                      color: energy >= lvl ? '#B85210' : 'var(--text-muted)',
                      fontSize: '11px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    ⚡{lvl}
                  </button>
                ))}
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              style={{
                width: '100%',
                padding: '10px',
                borderRadius: '999px',
                border: 'none',
                backgroundColor: '#E87A36',
                color: '#FFFFFF',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                marginTop: '4px',
                boxShadow: '0 4px 12px rgba(232, 122, 54, 0.25)',
              }}
            >
              <Sparkles size={13} />
              <span>Commit to Sacred Timeline</span>
            </button>
          </form>
        )}
      </div>

      {/* 3. Sacred Timeline Chronological Event Stream */}
      <div
        style={{
          backgroundColor: 'var(--card-alabaster)',
          borderRadius: '20px',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            padding: '12px 16px',
            borderBottom: '1px solid var(--border-subtle)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Clock size={13} color="var(--accent-slate)" />
            <h4 style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-primary)', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
              Sacred Timeline Feed
            </h4>
          </div>
          <span className="numeral" style={{ fontSize: '11px', fontWeight: 600, color: 'var(--accent-slate-dark)' }}>
            {totalHoursToday}h Logged Today
          </span>
        </div>

        {events.length === 0 ? (
          <div style={{ padding: '28px 16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '12px' }}>
            No timeline blocks recorded yet today. Tap <strong>Log Block</strong> to add your first!
          </div>
        ) : (
          <div>
            {events.map((evt, idx) => {
              const cat = categories.find((c) => c.id === evt.category) || categories[0];
              const isLast = idx === events.length - 1;

              return (
                <div
                  key={evt.id}
                  style={{
                    padding: '12px 16px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    borderBottom: isLast ? 'none' : '1px solid rgba(92, 114, 102, 0.08)',
                    transition: 'background-color 0.15s ease',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1, minWidth: 0 }}>
                    {/* Time duration badge */}
                    <div
                      className="numeral"
                      style={{
                        padding: '4px 8px',
                        borderRadius: '8px',
                        backgroundColor: cat.bg,
                        color: cat.color,
                        fontSize: '11px',
                        fontWeight: 700,
                        textAlign: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {evt.durationMinutes}m
                    </div>

                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div
                        style={{
                          fontSize: '13px',
                          fontWeight: 600,
                          color: 'var(--text-primary)',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {evt.title}
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '2px' }}>
                        <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
                          {evt.startTime} – {evt.endTime}
                        </span>
                        <span style={{ fontSize: '10px', color: 'rgba(92, 114, 102, 0.3)' }}>•</span>
                        <span style={{ fontSize: '10px', fontWeight: 600, color: cat.color }}>
                          {cat.label}
                        </span>
                        <span style={{ fontSize: '10px', color: 'rgba(92, 114, 102, 0.3)' }}>•</span>
                        <span style={{ fontSize: '10px', color: '#B85210' }}>
                          ⚡{evt.energyRating}/5
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Delete button */}
                  <button
                    onClick={() => {
                      onDeleteEvent(evt.id);
                      sound.playDialClick(900);
                    }}
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      padding: '6px',
                      color: 'var(--text-muted)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderRadius: '50%',
                    }}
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

      {/* 4. The Sherlock Holmes Data Vault (1-Click Export) */}
      <div
        style={{
          backgroundColor: '#FFFDF9',
          borderRadius: '20px',
          padding: '14px 16px',
          border: '1.5px solid rgba(232, 122, 54, 0.2)',
          boxShadow: 'var(--shadow-card)',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: '12px', fontWeight: 700, color: '#34261C', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Sherlock Holmes Data Vault
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
              &ldquo;Data! Data! Data! I can't make bricks without clay!&rdquo;
            </div>
          </div>

          <div
            className="numeral"
            style={{
              padding: '3px 8px',
              borderRadius: '999px',
              backgroundColor: 'rgba(232, 122, 54, 0.12)',
              color: '#B85210',
              fontSize: '11px',
              fontWeight: 700,
            }}
          >
            {events.length} Data Points
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
          <button
            onClick={() => {
              onExportJSON();
              sound.playDialClick(1400);
            }}
            style={{
              padding: '9px 12px',
              borderRadius: '12px',
              border: '1px solid rgba(232, 122, 54, 0.3)',
              backgroundColor: 'rgba(232, 122, 54, 0.08)',
              color: '#B85210',
              fontSize: '11px',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
          >
            <Download size={13} />
            <span>Export JSON</span>
          </button>

          <button
            onClick={() => {
              onExportCSV();
              sound.playDialClick(1400);
            }}
            style={{
              padding: '9px 12px',
              borderRadius: '12px',
              border: '1px solid rgba(92, 114, 102, 0.3)',
              backgroundColor: 'rgba(92, 114, 102, 0.08)',
              color: 'var(--accent-slate-dark)',
              fontSize: '11px',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
          >
            <FileSpreadsheet size={13} />
            <span>Export CSV</span>
          </button>
        </div>
      </div>
    </div>
  );
};
