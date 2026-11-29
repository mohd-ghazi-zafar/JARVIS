import { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Navigation } from './components/Navigation';
import type { ActiveTab } from './components/Navigation';
import { SettingsModal } from './components/SettingsModal';
// Jarvis Command Core Components (Commented out / hidden for Miss Minutes 30-Day Run)
// import { MasterCircadianTaskDial } from './components/dials/MasterCircadianTaskDial';
// import { CommandCoreControls } from './components/circadian/CommandCoreControls';
// import { IntegratedLedger } from './components/tasks/IntegratedLedger';
// import { WeeklyRhythmSheet } from './components/circadian/WeeklyRhythmSheet';
import { SacredTimelineLogger } from './components/missminutes/SacredTimelineLogger';
import { PrioritizerDial } from './components/dials/PrioritizerDial';
import { TaskCard } from './components/tasks/TaskCard';
import { AddTaskModal } from './components/tasks/AddTaskModal';
import { TaskActionSheet } from './components/tasks/TaskActionSheet';
import { AnalyticsDial } from './components/dials/AnalyticsDial';
import { ExecutiveReportSheet } from './components/analytics/ExecutiveReportSheet';
import { loadState, saveState, resetState, exportSacredTimelineJSON, exportSacredTimelineCSV } from './utils/storage';
import type { JarvisGlobalState, PriorityBand, TaskItem, TimelineEvent } from './types';
import { sound } from './utils/audio';
import { FileText, CheckCircle2, Plus } from 'lucide-react';

export function App() {
  const [state, setState] = useState<JarvisGlobalState>(loadState);
  const [activeTab, setActiveTab] = useState<ActiveTab>('timeline');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  // const [isRhythmSheetOpen, setIsRhythmSheetOpen] = useState(false);
  const [isAddTaskOpen, setIsAddTaskOpen] = useState(false);
  const [selectedTaskForAction, setSelectedTaskForAction] = useState<TaskItem | null>(null);
  const [isReportSheetOpen, setIsReportSheetOpen] = useState(false);
  const [analyticsTimeframe, setAnalyticsTimeframe] = useState<'Day' | 'Week' | 'Month'>('Week');
  const [_isShieldActive, setIsShieldActive] = useState(false);

  // Sync to localStorage
  useEffect(() => {
    saveState(state);
  }, [state]);

  // Sync audio enabled setting
  useEffect(() => {
    sound.setSoundEnabled(state.settings.soundEnabled);
  }, [state.settings.soundEnabled]);

  // Active Focus Session Countdown Timer
  useEffect(() => {
    if (!state.focusSession.active || state.focusSession.paused) return;

    const interval = setInterval(() => {
      setState((prev) => {
        if (prev.focusSession.remainingSeconds <= 1) {
          sound.playFocusBell();
          const focusHrs = Number((prev.focusSession.durationMinutes / 60).toFixed(1));
          const updatedMetrics = prev.metrics.map((m, idx) =>
            idx === prev.selectedMetricDayIndex
              ? { ...m, deepWorkHours: Number((m.deepWorkHours + focusHrs).toFixed(1)) }
              : m
          );

          // Auto-commit to Sacred Timeline dataset
          const now = new Date();
          const formatTimeStr = (d: Date) => d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
          const currentTask = prev.tasks.find((t) => t.id === prev.focusSession.taskId);
          const autoEvent: TimelineEvent = {
            id: `evt-auto-${Date.now()}`,
            title: currentTask ? currentTask.title : 'Deep Focus Block',
            category: 'deep_work',
            startTime: formatTimeStr(new Date(Date.now() - prev.focusSession.durationMinutes * 60000)),
            endTime: formatTimeStr(now),
            durationMinutes: prev.focusSession.durationMinutes,
            energyRating: 5,
            notes: 'Completed focus block on Sacred Timeline',
            timestamp: now.toISOString(),
            dayNumber: Math.max(1, Math.min(30, Math.floor((Date.now() - new Date(prev.experimentStartDate).getTime()) / 86400000) + 1)),
          };

          return {
            ...prev,
            metrics: updatedMetrics,
            timelineEvents: [autoEvent, ...prev.timelineEvents],
            focusSession: {
              ...prev.focusSession,
              active: false,
              paused: false,
              remainingSeconds: prev.focusSession.durationMinutes * 60,
            },
          };
        }
        return {
          ...prev,
          focusSession: {
            ...prev.focusSession,
            remainingSeconds: prev.focusSession.remainingSeconds - 1,
          },
        };
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [state.focusSession.active, state.focusSession.paused]);

  /*
  // =========================================================================
  // JARVIS CORE CONTROLLERS (COMMENTED OUT FOR MISS MINUTES 30-DAY EXPERIMENT)
  // Uncomment to re-enable 24h circadian schedule adjustments & lock enforcer
  // =========================================================================
  const handleTimeChange = (sleep: string, wake: string) => {
    setState((prev) => ({
      ...prev,
      circadian: {
        ...prev.circadian,
        sleepTime: sleep,
        wakeTime: wake,
      },
    }));
  };

  const handleToggleLock = () => {
    const nextLocked = !state.circadian.isLocked;
    setState((prev) => ({
      ...prev,
      circadian: {
        ...prev.circadian,
        isLocked: nextLocked,
      },
    }));
    sound.playLockChime(nextLocked);
  };

  const handleSelectLeadTime = (mins: 15 | 30 | 45) => {
    setState((prev) => ({
      ...prev,
      circadian: {
        ...prev.circadian,
        windDownLeadMinutes: mins,
      },
    }));
  };

  const handleAddGrace = () => {
    const expiresAt = Date.now() + 15 * 60 * 1000;
    setState((prev) => ({
      ...prev,
      circadian: {
        ...prev.circadian,
        graceMinutesAdded: prev.circadian.graceMinutesAdded + 15,
        graceExpiresAt: expiresAt,
      },
    }));
    sound.playDialClick(1500);
  };
  */

  // Focus Session Controls
  const handleSelectDuration = (minutes: number) => {
    setState((prev) => ({
      ...prev,
      focusSession: {
        ...prev.focusSession,
        durationMinutes: minutes,
        remainingSeconds: minutes * 60,
      },
    }));
  };

  const handleBandChange = (band: PriorityBand) => {
    setState((prev) => ({
      ...prev,
      focusSession: {
        ...prev.focusSession,
        band,
      },
    }));
  };

  const handleTogglePlayFocus = () => {
    setState((prev) => {
      const fs = prev.focusSession;
      if (!fs.active) {
        sound.playDialClick(1600);
        if (prev.settings.autoDistractionShield) {
          setIsShieldActive(true);
        }
        return {
          ...prev,
          focusSession: {
            ...fs,
            active: true,
            paused: false,
            sessionStartTime: Date.now(),
          },
        };
      } else {
        const nextPaused = !fs.paused;
        sound.playDialClick(nextPaused ? 1100 : 1500);
        return {
          ...prev,
          focusSession: {
            ...fs,
            paused: nextPaused,
          },
        };
      }
    });
  };

  const handleResetFocus = () => {
    setState((prev) => ({
      ...prev,
      focusSession: {
        ...prev.focusSession,
        active: false,
        paused: false,
        taskId: null,
        remainingSeconds: prev.focusSession.durationMinutes * 60,
      },
    }));
    sound.playDialClick(900);
  };

  const handleStartFocusOnTask = (task: TaskItem) => {
    setState((prev) => ({
      ...prev,
      focusSession: {
        active: true,
        paused: false,
        band: task.priority,
        durationMinutes: task.estimatedMinutes,
        remainingSeconds: task.estimatedMinutes * 60,
        taskId: task.id,
        sessionStartTime: Date.now(),
      },
    }));
    if (state.settings.autoDistractionShield) {
      setIsShieldActive(true);
    }
    sound.playDialClick(1500);
  };

  // Task Ledger Operations
  const handleAddTask = (title: string, priority: PriorityBand, estimatedMins: number) => {
    const urgency = priority === 'deep_focus' ? 10.0 : priority === 'quick_win' ? 7.5 : 3.0;
    const newTask: TaskItem = {
      id: `t-${Date.now()}`,
      title,
      priority,
      urgencyScore: urgency,
      completed: false,
      createdAt: new Date().toISOString(),
      completedAt: null,
      estimatedMinutes: estimatedMins,
    };
    setState((prev) => ({
      ...prev,
      tasks: [newTask, ...prev.tasks],
    }));
  };

  const handleToggleTaskComplete = (taskId: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              completed: !t.completed,
              completedAt: !t.completed ? new Date().toISOString() : null,
            }
          : t
      ),
    }));
  };

  const handleChangeTaskPriority = (taskId: string, newPriority: PriorityBand) => {
    const newUrgency = newPriority === 'deep_focus' ? 10.0 : newPriority === 'quick_win' ? 7.5 : 3.0;
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === taskId ? { ...t, priority: newPriority, urgencyScore: newUrgency } : t
      ),
    }));
  };

  const handleDeleteTask = (taskId: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== taskId),
      focusSession:
        prev.focusSession.taskId === taskId
          ? { ...prev.focusSession, taskId: null }
          : prev.focusSession,
    }));
  };

  // Reset to Defaults
  const handleResetDefaults = () => {
    const fresh = resetState();
    setState(fresh);
    setIsShieldActive(false);
  };

  // const activeTask = state.tasks.find((t) => t.id === state.focusSession.taskId) || null;
  const currentDayMetric = state.metrics[state.selectedMetricDayIndex] || state.metrics[state.metrics.length - 1];

  // Sacred Timeline Data Operations
  const handleAddTimelineEvent = (eventData: Omit<TimelineEvent, 'id' | 'timestamp'>) => {
    const newEvent: TimelineEvent = {
      ...eventData,
      id: `evt-${Date.now()}`,
      timestamp: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      timelineEvents: [newEvent, ...prev.timelineEvents],
    }));
  };

  const handleDeleteTimelineEvent = (id: string) => {
    setState((prev) => ({
      ...prev,
      timelineEvents: prev.timelineEvents.filter((e) => e.id !== id),
    }));
  };

  const handleExportJSON = () => {
    exportSacredTimelineJSON(state);
  };

  const handleExportCSV = () => {
    exportSacredTimelineCSV(state);
  };

  const getHeaderTitle = () => {
    switch (activeTab) {
      case 'core': return 'Miss Minutes';
      case 'timeline': return 'Sacred Timeline';
      case 'tasks': return 'Directives';
      case 'analytics': return 'Sherlock Data Vault';
    }
  };

  return (
    <div className="app-viewport">
      {/* Top Header */}
      <Header
        title={getHeaderTitle()}
        onOpenSettings={() => setIsSettingsOpen(true)}
        showBack={activeTab !== 'timeline'}
        onPrevModule={() => setActiveTab('timeline')}
      />

      {/* 
        =======================================================================
        JARVIS COMMAND CORE (COMMENTED OUT / HIDDEN FOR MISS MINUTES 30-DAY EXPERIMENT)
        Uncomment when ready to reactivate the 24-hour concentric circadian cockpit.
        =======================================================================
        activeTab === 'core' && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
            <MasterCircadianTaskDial
              sleepTime={state.circadian.sleepTime}
              wakeTime={state.circadian.wakeTime}
              isLocked={state.circadian.isLocked}
              onTimeChange={handleTimeChange}
              focusSession={state.focusSession}
              activeTask={activeTask}
              onToggleFocus={handleTogglePlayFocus}
              onResetFocus={handleResetFocus}
              windDownLeadMinutes={state.circadian.windDownLeadMinutes}
            />
            <CommandCoreControls
              schedule={state.circadian}
              onToggleLock={handleToggleLock}
              selectedDuration={state.focusSession.durationMinutes}
              onSelectDuration={handleSelectDuration}
              isShieldActive={isShieldActive}
              onToggleShield={() => setIsShieldActive(!isShieldActive)}
              onSelectLeadTime={handleSelectLeadTime}
              onAddGrace={handleAddGrace}
              onOpenRhythmSheet={() => setIsRhythmSheetOpen(!isRhythmSheetOpen)}
              isSessionActive={state.focusSession.active}
            />
            <IntegratedLedger
              tasks={state.tasks}
              activeTaskId={state.focusSession.taskId}
              isSessionActive={state.focusSession.active}
              isSessionPaused={state.focusSession.paused}
              onToggleTaskComplete={handleToggleTaskComplete}
              onStartFocusOnTask={handleStartFocusOnTask}
              onOpenActions={(t) => setSelectedTaskForAction(t)}
              onOpenAddTask={() => setIsAddTaskOpen(true)}
            />
            <WeeklyRhythmSheet
              metrics={state.metrics}
              isOpen={isRhythmSheetOpen}
              onToggle={() => setIsRhythmSheetOpen(!isRhythmSheetOpen)}
            />
          </div>
        )
      */}

      {/* VIEW 2: SACRED TIMELINE (Everyday Schedule & Activity Logger + Sherlock Holmes Data Vault) */}
      {activeTab === 'timeline' && (
        <div style={{ width: '100%' }}>
          <SacredTimelineLogger
            events={state.timelineEvents}
            onAddEvent={handleAddTimelineEvent}
            onDeleteEvent={handleDeleteTimelineEvent}
            onExportJSON={handleExportJSON}
            onExportCSV={handleExportCSV}
            experimentStartDate={state.experimentStartDate}
          />
        </div>
      )}

      {/* VIEW 3: DYNAMIC TASK PRIORITIZER (Urgency Dial & Session Execution) */}
      {activeTab === 'tasks' && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
          {/* Priority Dial */}
          <PrioritizerDial
            session={state.focusSession}
            onDurationChange={handleSelectDuration}
            onBandChange={handleBandChange}
            onTogglePlay={handleTogglePlayFocus}
            onResetTimer={handleResetFocus}
          />

          {/* Standalone Directives Ledger Header */}
          <div style={{ width: '100%', marginTop: '24px' }}>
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
                <h2 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)' }}>
                  Active Directives
                </h2>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                  {state.tasks.filter((t) => !t.completed).length} Pending • Ordered by Urgency
                </div>
              </div>

              <button
                onClick={() => {
                  setIsAddTaskOpen(true);
                  sound.playDialClick(1400);
                }}
                className="pill-action"
                style={{ padding: '7px 12px', fontSize: '12px' }}
              >
                <Plus size={13} />
                <span>Log Directive</span>
              </button>
            </div>

            {/* Task Cards List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {state.tasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onToggleComplete={handleToggleTaskComplete}
                  onOpenActions={(t) => setSelectedTaskForAction(t)}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* VIEW 4: DAILY ANALYTICS ENGINE (Consistency & Output) */}
      {activeTab === 'analytics' && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
          {/* Timeframe Selector Tabs */}
          <div
            style={{
              display: 'flex',
              gap: '6px',
              marginBottom: '16px',
              backgroundColor: 'var(--card-alabaster)',
              padding: '4px',
              borderRadius: '999px',
              border: '1px solid var(--border-subtle)',
            }}
          >
            {(['Day', 'Week', 'Month'] as const).map((tf) => (
              <button
                key={tf}
                onClick={() => {
                  setAnalyticsTimeframe(tf);
                  sound.playDialClick(1300);
                }}
                style={{
                  padding: '6px 16px',
                  borderRadius: '999px',
                  border: 'none',
                  backgroundColor: analyticsTimeframe === tf ? 'var(--accent-slate)' : 'transparent',
                  color: analyticsTimeframe === tf ? '#FFF' : 'var(--text-secondary)',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {tf}
              </button>
            ))}
          </div>

          {/* Scrubbing Dial Across Days */}
          <AnalyticsDial
            metrics={state.metrics}
            selectedIndex={state.selectedMetricDayIndex}
            onSelectDay={(idx) => setState((p) => ({ ...p, selectedMetricDayIndex: idx }))}
          />

          {/* Clean Summary Metric Cards (Alabaster) */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '10px',
              width: '100%',
              marginTop: '20px',
            }}
          >
            <div className="card-alabaster" style={{ padding: '14px 16px' }}>
              <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)' }}>FOCUS SCORE</div>
              <div className="numeral" style={{ fontSize: '22px', fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
                {currentDayMetric.focusScore}%
              </div>
              <div style={{ fontSize: '11px', color: 'var(--accent-slate-dark)', marginTop: '2px' }}>+4% vs Baseline</div>
            </div>

            <div className="card-alabaster" style={{ padding: '14px 16px' }}>
              <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)' }}>DEEP WORK</div>
              <div className="numeral" style={{ fontSize: '22px', fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
                {currentDayMetric.deepWorkHours}h
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>Target: 6.0h</div>
            </div>

            <div className="card-alabaster" style={{ padding: '14px 16px' }}>
              <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)' }}>DIRECTIVES ARCHIVED</div>
              <div className="numeral" style={{ fontSize: '22px', fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
                {currentDayMetric.tasksCompleted} / {state.tasks.length}
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>Completion Nominal</div>
            </div>

            <div className="card-alabaster" style={{ padding: '14px 16px' }}>
              <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)' }}>CIRCADIAN ALIGNMENT</div>
              <div className="numeral" style={{ fontSize: '22px', fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
                {currentDayMetric.sleepDurationHours}h
              </div>
              <div style={{ fontSize: '11px', color: 'var(--accent-slate-dark)', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                <CheckCircle2 size={12} />
                <span>On Target (01:30)</span>
              </div>
            </div>
          </div>

          {/* Trigger for Executive Debrief Report */}
          <button
            onClick={() => {
              setIsReportSheetOpen(true);
              sound.playDialClick(1400);
            }}
            className="btn-slate"
            style={{ width: '100%', marginTop: '16px', padding: '14px' }}
          >
            <FileText size={16} />
            <span>Generate Sacred Timeline Briefing</span>
          </button>
        </div>
      )}

      {/* Bottom Floating Navigation Pill (4 Tabs: Core | Circadian | Prioritizer | Analytics) */}
      <Navigation activeTab={activeTab} onTabChange={(tab) => setActiveTab(tab)} />

      {/* Modals & Action Sheets */}
      <SettingsModal
        isOpen={isSettingsOpen}
        settings={state.settings}
        onClose={() => setIsSettingsOpen(false)}
        onUpdateSettings={(newSet) => setState((p) => ({ ...p, settings: { ...p.settings, ...newSet } }))}
        onResetDefaults={handleResetDefaults}
      />

      <AddTaskModal
        isOpen={isAddTaskOpen}
        onClose={() => setIsAddTaskOpen(false)}
        onAddTask={handleAddTask}
      />

      <TaskActionSheet
        task={selectedTaskForAction}
        isOpen={selectedTaskForAction !== null}
        onClose={() => setSelectedTaskForAction(null)}
        onStartFocus={handleStartFocusOnTask}
        onChangePriority={handleChangeTaskPriority}
        onDeleteTask={handleDeleteTask}
        onToggleComplete={handleToggleTaskComplete}
      />

      <ExecutiveReportSheet
        isOpen={isReportSheetOpen}
        state={state}
        onClose={() => setIsReportSheetOpen(false)}
      />
    </div>
  );
}

export default App;
