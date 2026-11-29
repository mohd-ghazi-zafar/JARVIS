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

  const getPriorityLabel = (priority: TaskItem['priority']) => {
    switch (priority) {
      case 'deep_focus': return 'Deep Focus';
      case 'quick_win': return 'Quick Win';
      case 'backburner': return 'Backburner';
    }
  };

  return (
    <div style={{ width: '100%', marginTop: '24px' }}>
      {/* Ledger Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '12px',
          padding: '0 4px',
        }}
      >
        <div>
          <h2 style={{ fontSize: '12px', fontWeight: 700, color: 'var(--accent-slate-dark)', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
            Directives Ledger
          </h2>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '1px' }}>
            {pendingCount} Active • Circadian Prioritized
          </div>
        </div>

        <button
          onClick={() => {
            onOpenAddTask();
            sound.playDialClick(1400);
          }}
          className="pill-action"
          style={{ padding: '6px 14px', fontSize: '12px', borderRadius: '999px' }}
        >
          <Plus size={13} />
          <span>New Directive</span>
        </button>
      </div>

      {/* Task Cards List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {tasks.map((task) => {
          const isTaskActiveFocus = isSessionActive && activeTaskId === task.id;

          return (
            <div
              key={task.id}
              className="card-alabaster"
              style={{
                padding: '12px 14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                opacity: task.completed ? 0.5 : 1,
                border: isTaskActiveFocus ? '1.5px solid var(--accent-slate)' : '1px solid var(--border-subtle)',
                backgroundColor: isTaskActiveFocus ? 'rgba(255, 255, 255, 0.95)' : 'var(--card-alabaster)',
                boxShadow: isTaskActiveFocus ? '0 4px 16px rgba(92, 114, 102, 0.15)' : 'var(--shadow-card)',
                transition: 'all 0.2s ease',
              }}
            >
              {/* Checkbox & Directive Content */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1, minWidth: 0 }}>
                <button
                  onClick={() => {
                    onToggleTaskComplete(task.id);
                    sound.playDialClick(task.completed ? 900 : 1500);
                  }}
                  style={{
                    width: '22px',
                    height: '22px',
                    borderRadius: '50%',
                    border: task.completed ? 'none' : '1.8px solid var(--accent-slate)',
                    backgroundColor: task.completed ? 'var(--accent-slate)' : 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    flexShrink: 0,
                    transition: 'all 0.15s ease',
                  }}
                  aria-label="Toggle Complete"
                >
                  {task.completed && <Check size={13} color="#FFF" strokeWidth={3} />}
                </button>

                <div style={{ minWidth: 0, flex: 1 }}>
                  <div
                    style={{
                      fontSize: '13px',
                      fontWeight: 600,
                      color: 'var(--text-primary)',
                      textDecoration: task.completed ? 'line-through' : 'none',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      marginBottom: '3px',
                    }}
                  >
                    {task.title}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span
                      style={{
                        fontSize: '10px',
                        fontWeight: 600,
                        color: 'var(--accent-slate-dark)',
                        backgroundColor: 'rgba(92, 114, 102, 0.12)',
                        padding: '1px 7px',
                        borderRadius: '999px',
                      }}
                    >
                      {getPriorityLabel(task.priority)} • {task.estimatedMinutes}m
                    </span>

                    <span className="numeral" style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
                      Score: {task.urgencyScore}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons: Direct Focus Launch + Menu */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
                {!task.completed && (
                  <button
                    onClick={() => onStartFocusOnTask(task)}
                    className={isTaskActiveFocus ? 'btn-slate' : 'pill-action'}
                    style={{
                      padding: '5px 12px',
                      fontSize: '11px',
                      borderRadius: '999px',
                      boxShadow: 'none',
                      gap: '4px',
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
                    padding: '6px',
                    color: 'var(--text-muted)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: '50%',
                  }}
                  aria-label="Directive Actions"
                >
                  <MoreVertical size={15} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
