import { useState } from 'react';
import { Download, FileSpreadsheet, Database, Calendar, Award } from 'lucide-react';
import type { TimelineEvent } from '../../types';
import { sound } from '../../utils/audio';

interface DataVaultProps {
  events: TimelineEvent[];
  onExportJSON: () => void;
  onExportCSV: () => void;
  experimentStartDate: string;
}

export function DataVault({
  events,
  onExportJSON,
  onExportCSV,
  experimentStartDate,
}: DataVaultProps) {
  const [nowMs] = useState(() => Date.now());
  const startMs = new Date(experimentStartDate).getTime();
  const dayNumber = Math.max(1, Math.min(30, Math.floor((nowMs - startMs) / 86400000) + 1));

  const totalMinutes = events.reduce((acc, e) => acc + e.durationMinutes, 0);
  const totalHours = (totalMinutes / 60).toFixed(1);

  // Category counts
  const categoryCounts = events.reduce<Record<string, number>>((acc, e) => {
    acc[e.category] = (acc[e.category] || 0) + 1;
    return acc;
  }, {});

  const progressPercent = Math.min(100, Math.round((dayNumber / 30) * 100));

  return (
    <div className="w-full flex flex-col gap-2.5 text-stone-200">
      {/* Vault Header Banner */}
      <div className="soft-card flex flex-col gap-2 p-3">
        <div className="flex items-center justify-between border-b border-white/5 pb-2">
          <div className="flex items-center gap-2">
            <Database size={15} className="text-amber-400" />
            <div>
              <h3 className="font-semibold text-xs tracking-tight text-stone-100">
                Sherlock Holmes Vault
              </h3>
              <p className="text-[10px] text-stone-400 italic">
                &ldquo;Data! Data! I can&apos;t make bricks without clay!&rdquo;
              </p>
            </div>
          </div>

          <div className="bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-full text-[10px] font-semibold text-amber-300">
            {events.length} Points
          </div>
        </div>

        {/* 30-Day Timeline Progress Tracker */}
        <div className="flex flex-col gap-1 mt-0.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="flex items-center gap-1.5 text-stone-300 font-medium">
              <Calendar size={12} />
              <span>Day {dayNumber} of 30</span>
            </span>
            <span className="font-semibold text-stone-100">{progressPercent}% Trajectory</span>
          </div>

          <div className="w-full bg-[#171412] border border-white/5 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-amber-400 h-full rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[9px] text-stone-500 font-medium">
            <span>Day 1 (Initiation)</span>
            <span>Day 15 (Midpoint)</span>
            <span>Day 30 (Complete)</span>
          </div>
        </div>
      </div>

      {/* Aggregate Stats Cards */}
      <div className="grid grid-cols-3 gap-1.5 text-center">
        <div className="soft-card p-2 flex flex-col items-center">
          <span className="text-[9px] text-stone-400 font-medium">Total Focus</span>
          <span className="text-base font-bold text-stone-100 mt-0.5">{totalHours}h</span>
          <span className="text-[9px] text-stone-500 mt-0.5">Recorded</span>
        </div>

        <div className="soft-card p-2 flex flex-col items-center">
          <span className="text-[9px] text-stone-400 font-medium">Blocks</span>
          <span className="text-base font-bold text-stone-100 mt-0.5">{events.length}</span>
          <span className="text-[9px] text-stone-500 mt-0.5">Activities</span>
        </div>

        <div className="soft-card p-2 flex flex-col items-center">
          <span className="text-[9px] text-stone-400 font-medium">Top Domain</span>
          <span className="text-base font-bold text-stone-100 mt-0.5 capitalize">
            {Object.keys(categoryCounts).length > 0
              ? Object.entries(categoryCounts).sort((a, b) => b[1] - a[1])[0][0].replace('_', ' ')
              : 'N/A'}
          </span>
          <span className="text-[9px] text-stone-500 mt-0.5">Primary</span>
        </div>
      </div>

      {/* 1-Click Data Exporters */}
      <div className="soft-card flex flex-col gap-2 p-3">
        <div className="flex items-center gap-2">
          <Award size={14} className="text-amber-400" />
          <h4 className="font-semibold text-[11px] tracking-tight text-stone-100">
            Export Datasets for Analysis
          </h4>
        </div>
        <p className="text-[10.5px] text-stone-400">
          Extract all logged timeline events with timestamps, durations, and ratings into JSON or CSV.
        </p>

        <div className="grid grid-cols-2 gap-2 mt-0.5">
          <button
            onClick={() => {
              onExportJSON();
              sound.playDialClick(1400);
            }}
            className="soft-btn soft-btn-accent py-2 px-2.5 flex items-center justify-center gap-1.5 text-[11px] font-semibold rounded-xl"
          >
            <Download size={13} />
            <span>Export JSON</span>
          </button>

          <button
            onClick={() => {
              onExportCSV();
              sound.playDialClick(1400);
            }}
            className="soft-btn py-2 px-2.5 flex items-center justify-center gap-1.5 text-[11px] font-semibold rounded-xl"
          >
            <FileSpreadsheet size={13} />
            <span>Export CSV</span>
          </button>
        </div>
      </div>
    </div>
  );
}
