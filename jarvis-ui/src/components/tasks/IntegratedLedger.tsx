import React from 'react';
import { Plus, Play, Pause, Check, MoreVertical } from 'lucide-react';
import type { TaskItem } from '../../types';
import { sound } from '../../utils/audio';

interface IntegratedLedgerProps {
  tasks: TaskItem[];
  activeTaskId: string | null;
  isSessionActive: boolean;
  isSessionPaused: boolean;
  onToggleTaskComplete: (id: string) => void;
  onStartFocusOnTask: (task: TaskItem) => void;
  onOpenActions: (task: TaskItem) => void;
  onOpenAddTask: () => void;
}

export const IntegratedLedger: React.FC<IntegratedLedgerProps> = ({
  tasks,
  activeTaskId,
  isSessionActive,
  isSessionPaused,
  onToggleTaskComplete,
  onStartFocusOnTask,
  onOpenActions,
  onOpenAddTask,
}) => {
  const pendingCount = tasks.filter((t) => !t.completed).length;

  const getPriorityBadge = (priority: TaskItem['priority']) => {
    switch (priority) {
      case 'deep_focus':
        return { label: 'Deep Focus', color: 'var(--accent-slate-dark)', bg: 'rgba(92, 114, 102, 0.12)' };
      case 'quick_win':
        return { label: 'Quick Win', color: '#3A6351', bg: 'rgba(58, 99, 81, 0.12)' };
      case 'backburner':
        return { label: 'Backburner', color: 'var(--text-muted)', bg: 'rgba(126, 144, 134, 0.12)' };
    }
  };

  return (
    <div style={{ width: '100%', marginTop: '20px' }}>
      {/* Ledger Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '8px',
          padding: '0 4px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
          <h2
            style={{
              fontSize: '11px',
              fontWeight: 700,
              color: 'var(--accent-slate-dark)',
              textTransform: 'uppercase',
              letterSpacing: '0.6px',
            }}
          >
            Directives
          </h2>
          <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
            {pendingCount} active
          </span>
        </div>

        <button
          onClick={() => {
            onOpenAddTask();
            sound.playDialClick(1400);
          }}
          className="pill-action"
          style={{
            padding: '4px 10px',
            fontSize: '11px',
            borderRadius: '999px',
            border: 'none',
            backgroundColor: 'rgba(244, 241, 234, 0.8)',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
          }}
        >
          <Plus size={12} />
          <span>Add</span>
        </button>
      </div>

      {/* Unified List Panel (Clean, uninterrupted surface) */}
      <div
        style={{
          backgroundColor: 'var(--card-alabaster)',
          borderRadius: '20px',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-card)',
          overflow: 'hidden',
        }}
      >
        {tasks.length === 0 ? (
          <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '12px' }}>
            No directives logged. Tap Add to create one.
          </div>
        ) : (
          tasks.map((task, idx) => {
            const isTaskActiveFocus = isSessionActive && activeTaskId === task.id;
            const isLast = idx === tasks.length - 1;
            const badge = getPriorityBadge(task.priority);

            return (
              <div
                key={task.id}
                style={{
                  padding: '12px 14px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  borderBottom: isLast ? 'none' : '1px solid rgba(92, 114, 102, 0.08)',
                  backgroundColor: isTaskActiveFocus ? 'rgba(255, 255, 255, 0.7)' : 'transparent',
                  transition: 'background-color 0.15s ease',
                  opacity: task.completed ? 0.45 : 1,
                }}
              >
                {/* Left: Minimal Checkbox & Title */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1, minWidth: 0 }}>
                  <button
                    onClick={() => {
                      onToggleTaskComplete(task.id);
                      sound.playDialClick(task.completed ? 900 : 1500);
                    }}
                    style={{
                      width: '18px',
                      height: '18px',
                      borderRadius: '50%',
                      border: task.completed ? 'none' : '1.5px solid var(--accent-slate)',
                      backgroundColor: task.completed ? 'var(--accent-slate)' : 'transparent',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      flexShrink: 0,
                      transition: 'all 0.15s ease',
                      padding: 0,
                    }}
                    aria-label="Toggle Complete"
                  >
                    {task.completed && <Check size={11} color="#FFF" strokeWidth={3} />}
                  </button>

                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div
                      style={{
                        fontSize: '12.5px',
                        fontWeight: 600,
                        color: 'var(--text-primary)',
                        textDecoration: task.completed ? 'line-through' : 'none',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        marginBottom: '2px',
                      }}
                    >
                      {task.title}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span
                        style={{
                          fontSize: '10px',
                          fontWeight: 500,
                          color: badge.color,
                          backgroundColor: badge.bg,
                          padding: '1px 6px',
                          borderRadius: '999px',
                        }}
                      >
                        {badge.label}
                      </span>
                      <span className="numeral" style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
                        {task.estimatedMinutes}m
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right: Minimal Focus Trigger & Actions */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
                  {!task.completed && (
                    <button
                      onClick={() => onStartFocusOnTask(task)}
                      style={{
                        padding: '4px 10px',
                        fontSize: '11px',
                        fontWeight: 600,
                        borderRadius: '999px',
                        border: 'none',
                        backgroundColor: isTaskActiveFocus ? 'var(--accent-slate)' : 'rgba(92, 114, 102, 0.1)',
                        color: isTaskActiveFocus ? '#FFFFFF' : 'var(--accent-slate-dark)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      {isTaskActiveFocus ? (
                        isSessionPaused ? (
                          <>
                            <Play size={10} />
                            <span>Resume</span>
                          </>
                        ) : (
                          <>
                            <Pause size={10} />
                            <span>Focusing</span>
                          </>
                        )
                      ) : (
                        <>
                          <Play size={10} />
                          <span>Focus</span>
                        </>
                      )}
                    </button>
                  )}

                  <button
                    onClick={() => {
                      onOpenActions(task);
                      sound.playDialClick(1200);
                    }}
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      padding: '4px',
                      color: 'var(--text-muted)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderRadius: '50%',
                    }}
                    aria-label="Directive Actions"
                  >
                    <MoreVertical size={14} />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
