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
    <div className="w-full flex flex-col gap-2.5 text-orange-200">
      {/* Vault Header Banner */}
      <div className="tva-panel rounded-xl p-3 flex flex-col gap-2">
        <div className="flex items-center justify-between border-b border-orange-500/25 pb-2">
          <div className="flex items-center gap-2">
            <Database size={16} className="text-orange-400" />
            <div>
              <h3 className="font-bold text-xs tracking-wider uppercase text-orange-100 tva-glow-text">
                Sherlock Holmes Vault
              </h3>
              <p className="text-[10px] text-orange-400/80 italic">
                &ldquo;Data! Data! I can&apos;t make bricks without clay!&rdquo;
              </p>
            </div>
          </div>

          <div className="bg-orange-500/20 border border-orange-400/40 px-2 py-0.5 rounded-lg text-[10px] font-bold text-orange-200">
            {events.length} Points
          </div>
        </div>

        {/* 30-Day Timeline Progress Tracker */}
        <div className="flex flex-col gap-1 mt-0.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="flex items-center gap-1.5 text-orange-300">
              <Calendar size={12} />
              <span>Day {dayNumber} of 30</span>
            </span>
            <span className="font-bold text-orange-100">{progressPercent}% Trajectory</span>
          </div>

          <div className="w-full bg-black/50 border border-orange-500/30 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-gradient-to-r from-orange-600 via-orange-500 to-amber-300 h-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[9px] text-orange-400/70">
            <span>Day 1 (Initiation)</span>
            <span>Day 10 (Analysis)</span>
            <span>Day 30 (Complete)</span>
          </div>
        </div>
      </div>

      {/* Aggregate Stats Cards */}
      <div className="grid grid-cols-3 gap-1.5 text-center">
        <div className="tva-panel rounded-xl p-2 flex flex-col items-center">
          <span className="text-[9px] text-orange-400/80 uppercase">Total Focus</span>
          <span className="text-base font-bold text-orange-100 font-mono mt-0.5">{totalHours}h</span>
          <span className="text-[9px] text-orange-400/60 mt-0.5">Recorded</span>
        </div>

        <div className="tva-panel rounded-xl p-2 flex flex-col items-center">
          <span className="text-[9px] text-orange-400/80 uppercase">Blocks</span>
          <span className="text-base font-bold text-orange-100 font-mono mt-0.5">{events.length}</span>
          <span className="text-[9px] text-orange-400/60 mt-0.5">Activities</span>
        </div>

        <div className="tva-panel rounded-xl p-2 flex flex-col items-center">
          <span className="text-[9px] text-orange-400/80 uppercase">Top Domain</span>
          <span className="text-base font-bold text-orange-100 font-mono mt-0.5 uppercase">
            {Object.keys(categoryCounts).length > 0
              ? Object.entries(categoryCounts).sort((a, b) => b[1] - a[1])[0][0].replace('_', ' ')
              : 'N/A'}
          </span>
          <span className="text-[9px] text-orange-400/60 mt-0.5">Primary</span>
        </div>
      </div>

      {/* 1-Click Data Exporters */}
      <div className="tva-panel rounded-xl p-3 flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <Award size={14} className="text-orange-400" />
          <h4 className="font-bold text-[11px] uppercase tracking-wider text-orange-100">
            Export Datasets for Analysis
          </h4>
        </div>
        <p className="text-[10px] text-orange-300/80">
          Extract all logged timeline events with timestamps, durations, and ratings into JSON or CSV.
        </p>

        <div className="grid grid-cols-2 gap-2 mt-0.5">
          <button
            onClick={() => {
              onExportJSON();
              sound.playDialClick(1400);
            }}
            className="tva-btn active rounded-lg py-2 px-2.5 flex items-center justify-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-white"
          >
            <Download size={13} />
            <span>Export JSON</span>
          </button>

          <button
            onClick={() => {
              onExportCSV();
              sound.playDialClick(1400);
            }}
            className="tva-btn rounded-lg py-2 px-2.5 flex items-center justify-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-orange-200"
          >
            <FileSpreadsheet size={13} />
            <span>Export CSV</span>
          </button>
        </div>
      </div>
    </div>
  );
}
