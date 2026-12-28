'use client';

import React, { useState } from 'react';
import {
  Sparkles,
  ChevronRight,
  ChevronDown,
  Filter,
  Play,
  Pause,
  ArrowLeft,
  ArrowRight,
  Plus,
} from 'lucide-react';

interface TaskItem {
  id: string;
  name: string;
  flame?: boolean;
  status: 'In progress' | 'Completed' | 'Pending';
  deadline: string;
  timeSpent: string;
  isPlaying: boolean;
}

export default function TasksAutomationView() {
  const [tasks, setTasks] = useState<TaskItem[]>([
    {
      id: '1',
      name: 'Prepare Presentation',
      flame: true,
      status: 'In progress',
      deadline: 'Dec 20',
      timeSpent: '3h 30m',
      isPlaying: true, // paused/playing toggle
    },
    {
      id: '2',
      name: 'Review Project Plan',
      flame: false,
      status: 'Completed',
      deadline: 'Dec 21',
      timeSpent: '1h 15m',
      isPlaying: false,
    },
    {
      id: '3',
      name: 'Budget Approval',
      flame: true,
      status: 'In progress',
      deadline: 'Dec 25',
      timeSpent: '2h 45m',
      isPlaying: false,
    },
  ]);

  const toggleTaskPlaying = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, isPlaying: !t.isPlaying } : t))
    );
  };

  return (
    <div className="w-full min-h-[85vh] bg-[#0c0d12] rounded-[32px] p-5 sm:p-7 md:p-8 text-white relative overflow-hidden select-none font-sans shadow-2xl border border-white/5">
      {/* Warm Ambient Radial Glow at Top-Left */}
      <div className="absolute top-0 left-0 w-[480px] h-[380px] bg-[radial-gradient(circle_at_top_left,#d97706_0%,transparent_65%)] opacity-20 pointer-events-none blur-3xl" />

      {/* ============================================================== */}
      {/* 1. TOP HEADER BAR                                              */}
      {/* ============================================================== */}
      <div className="flex items-center justify-between gap-4 relative z-10 border-b border-white/5 pb-5">
        {/* Logo & Brand */}
        <div className="flex items-center gap-2.5">
          {/* Lime Green Geometric Star / Flower Icon */}
          <div className="w-7 h-7 flex items-center justify-center text-[#9ae600]">
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
              <path d="M12 0L13.5 8.5L22 10L14.5 13.5L16 22L11 15.5L4 19L7.5 12L0 8.5L8.5 7L12 0Z" />
            </svg>
          </div>
          <span className="font-extrabold text-lg tracking-tight text-white">Mytasky</span>
        </div>

        {/* Center Progress Pill Badge */}
        <div className="flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#181a20] border border-white/5 text-xs font-semibold text-slate-300 shadow-inner">
          <span className="text-[#9ae600] font-bold">70%</span> of tasks completed today
        </div>
      </div>

      {/* ============================================================== */}
      {/* 2. HERO ROW: Welcome Priyanshu + AI Bot Action Cards           */}
      {/* ============================================================== */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 my-6 relative z-10">
        {/* Welcome Message */}
        <div>
          <h1 className="text-3xl sm:text-4xl font-[900] tracking-tight text-white leading-tight">
            Welcome, Priyanshu!
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm font-medium mt-1">
            Automate tasks and achieve more every day.
          </p>
        </div>

        {/* Quick Action Bots Row */}
        <div className="flex items-center gap-3 overflow-x-auto pb-1 scrollbar-none">
          {/* Add Bot (+) Button */}
          <button className="w-10 h-10 rounded-2xl bg-white hover:bg-slate-100 text-slate-950 flex items-center justify-center font-black text-xl shrink-0 shadow-lg cursor-pointer transition-transform active:scale-95">
            <Plus className="w-5 h-5 stroke-[3]" />
          </button>

          {/* Bot Card 1: Invoice Bot */}
          <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-2xl bg-[#181a22] hover:bg-[#1f212c] border border-white/5 text-left cursor-pointer transition-all shrink-0 min-w-[170px] group shadow-md">
            <div>
              <div className="text-xs font-bold text-white flex items-center gap-1.5">
                Invoice Bot
                <Sparkles className="w-3 h-3 text-[#a855f7]" />
              </div>
              <div className="text-[10px] text-slate-400 font-sans mt-0.5">
                Generate Invoices
              </div>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:translate-x-0.5 transition-transform" />
          </div>

          {/* Bot Card 2: DataAnalyzer */}
          <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-2xl bg-[#181a22] hover:bg-[#1f212c] border border-white/5 text-left cursor-pointer transition-all shrink-0 min-w-[170px] group shadow-md">
            <div>
              <div className="text-xs font-bold text-white flex items-center gap-1.5">
                DataAnalyzer
              </div>
              <div className="text-[10px] text-slate-400 font-sans mt-0.5">
                Analyzing sales data
              </div>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:translate-x-0.5 transition-transform" />
          </div>

          {/* Bot Card 3: Report AI */}
          <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-2xl bg-[#181a22] hover:bg-[#1f212c] border border-white/5 text-left cursor-pointer transition-all shrink-0 min-w-[170px] group shadow-md">
            <div>
              <div className="text-xs font-bold text-white flex items-center gap-1.5">
                Report AI
                <Sparkles className="w-3 h-3 text-[#a855f7]" />
              </div>
              <div className="text-[10px] text-slate-400 font-sans mt-0.5 truncate max-w-[110px]">
                Preparation of the re...
              </div>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 3. MAIN DASHBOARD GRID (2x2 Layout)                            */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch relative z-10">
        {/* ============================================================ */}
        {/* CARD 1: Task Time (Top-Left, 5 cols)                         */}
        {/* ============================================================ */}
        <div className="lg:col-span-5 bg-[#14151b] rounded-[28px] p-6 border border-white/5 shadow-xl flex flex-col justify-between min-h-[300px]">
          {/* Header */}
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">Task Time</h3>
            <button className="flex items-center gap-1 text-[11px] font-semibold text-slate-400 hover:text-white transition-colors cursor-pointer">
              Weekdays
              <ChevronDown className="w-3 h-3 text-slate-500" />
            </button>
          </div>

          {/* Stepped Horizontal Chart with Thursday Glowing Peak Bar */}
          <div className="my-auto py-4 relative flex items-end justify-between gap-2 h-44 px-2">
            {/* Mon */}
            <div className="flex-1 flex flex-col items-center justify-end h-full relative">
              <span className="text-[9px] font-mono text-slate-400 mb-1">7h 15m</span>
              <div className="w-full h-0.5 bg-slate-500/80 mb-20 rounded-full" />
              <div className="w-px h-16 border-l border-dashed border-white/10" />
            </div>

            {/* Tue */}
            <div className="flex-1 flex flex-col items-center justify-end h-full relative">
              <span className="text-[9px] font-mono text-slate-400 mb-1">6h 45m</span>
              <div className="w-full h-0.5 bg-slate-500/80 mb-14 rounded-full" />
              <div className="w-px h-14 border-l border-dashed border-white/10" />
            </div>

            {/* Wed */}
            <div className="flex-1 flex flex-col items-center justify-end h-full relative">
              <span className="text-[9px] font-mono text-slate-400 mb-1">3h 45m</span>
              <div className="w-full h-0.5 bg-slate-500/80 mb-8 rounded-full" />
              <div className="w-px h-8 border-l border-dashed border-white/10" />
            </div>

            {/* Thu (Active Glowing Vertical Column with Orange Cap) */}
            <div className="flex-1 flex flex-col items-center justify-end h-full relative">
              <span className="text-[10px] font-mono font-bold text-white mb-1">7h 55m</span>
              <div className="w-full bg-gradient-to-t from-transparent via-[#f97316]/20 to-[#f97316]/40 border-t-2 border-[#f97316] rounded-t-lg h-32 relative shadow-[0_0_20px_rgba(249,115,22,0.25)] flex items-center justify-center">
                <div className="w-full h-full bg-[#1b1c24]/50 rounded-t-lg" />
              </div>
            </div>

            {/* Fri */}
            <div className="flex-1 flex flex-col items-center justify-end h-full relative">
              <div className="w-full bg-white/5 rounded-t-lg h-10" />
            </div>
          </div>

          {/* Weekday Axis */}
          <div className="flex justify-between text-[11px] font-semibold text-slate-500 px-3 pt-2 border-t border-white/5">
            <span>Mon</span>
            <span>Tue</span>
            <span>Wed</span>
            <span className="font-bold text-white">Thu</span>
            <span>Fri</span>
          </div>
        </div>

        {/* ============================================================ */}
        {/* CARD 2: Tasks List (Top-Right, 7 cols) - Crisp White Card    */}
        {/* ============================================================ */}
        <div className="lg:col-span-7 bg-white text-slate-900 rounded-[28px] p-6 shadow-2xl flex flex-col justify-between min-h-[300px]">
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <h3 className="text-base font-extrabold text-slate-900">Tasks List</h3>
              <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-400 hover:text-slate-600 transition-colors cursor-pointer">
                <Filter className="w-3 h-3 text-slate-400" />
                <span>filter</span>
              </div>
            </div>
            <button className="text-xs font-bold text-slate-700 hover:text-black transition-colors cursor-pointer flex items-center gap-0.5">
              <span>See all</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Table Column Labels */}
          <div className="grid grid-cols-12 text-[10px] font-bold text-slate-400 uppercase tracking-wider pt-3 pb-1">
            <div className="col-span-5">Name</div>
            <div className="col-span-2 text-center">Status</div>
            <div className="col-span-2 text-center">Deadline</div>
            <div className="col-span-2 text-center">Time Spent</div>
            <div className="col-span-1 text-right">Tracking</div>
          </div>

          {/* Task Rows */}
          <div className="divide-y divide-dashed divide-slate-200/80">
            {tasks.map((task) => (
              <div
                key={task.id}
                className="grid grid-cols-12 items-center py-3.5 hover:bg-slate-50/70 rounded-xl px-1 transition-colors"
              >
                {/* Task Name */}
                <div className="col-span-5 font-bold text-xs text-slate-900 flex items-center gap-1.5 truncate pr-2">
                  <span className="truncate">{task.name}</span>
                  {task.flame && <span className="text-xs">🔥</span>}
                </div>

                {/* Status Pill */}
                <div className="col-span-2 flex justify-center">
                  <span
                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                      task.status === 'Completed'
                        ? 'bg-[#dcfce7] text-[#15803d]'
                        : 'bg-[#ede9fe] text-[#7c3aed]'
                    }`}
                  >
                    {task.status}
                  </span>
                </div>

                {/* Deadline */}
                <div className="col-span-2 text-center text-xs font-bold text-slate-600 font-mono">
                  {task.deadline}
                </div>

                {/* Time Spent */}
                <div className="col-span-2 text-center text-xs font-bold text-slate-600 font-mono">
                  {task.timeSpent}
                </div>

                {/* Tracking Play/Pause Button */}
                <div className="col-span-1 flex justify-end">
                  <button
                    onClick={() => toggleTaskPlaying(task.id)}
                    className={`w-7 h-7 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                      task.isPlaying
                        ? 'bg-black text-white shadow-md'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                    }`}
                  >
                    {task.isPlaying ? (
                      <Pause className="w-3 h-3 fill-current" />
                    ) : (
                      <Play className="w-3 h-3 fill-current ml-0.5" />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ============================================================ */}
        {/* CARD 3: Optimize Workflow (Bottom-Left, 5 cols)               */}
        {/* ============================================================ */}
        <div className="lg:col-span-5 bg-gradient-to-br from-[#d4f8a8] via-[#c2f28e] to-[#aee973] text-slate-900 rounded-[28px] p-6 shadow-xl relative overflow-hidden flex flex-col justify-between min-h-[220px]">
          {/* Top Row: Title + Arrow Nav */}
          <div className="flex items-center justify-between relative z-10">
            <div className="flex items-center gap-1.5 font-black text-sm text-slate-950 tracking-tight">
              <span>✦</span> Optimize Workflow
            </div>
            <div className="flex items-center gap-1.5">
              <button className="w-7 h-7 rounded-full bg-black/10 hover:bg-black/20 flex items-center justify-center transition-colors cursor-pointer">
                <ArrowLeft className="w-3.5 h-3.5 text-slate-900" />
              </button>
              <button className="w-7 h-7 rounded-full bg-black/10 hover:bg-black/20 flex items-center justify-center transition-colors cursor-pointer">
                <ArrowRight className="w-3.5 h-3.5 text-slate-900" />
              </button>
            </div>
          </div>

          {/* Description */}
          <div className="relative z-10 my-2 max-w-[210px]">
            <p className="text-xs font-semibold text-slate-800 leading-relaxed">
              Add &apos;Send Emails&apos; to automation to save 30 minutes.
            </p>
          </div>

          {/* Action Button: SET UP */}
          <div className="relative z-10 pt-1">
            <button className="px-5 py-2 bg-black hover:bg-slate-900 text-white rounded-full font-extrabold text-[11px] tracking-wider uppercase transition-all shadow-md cursor-pointer active:scale-95">
              SET UP
            </button>
          </div>

          {/* Stylized 3D Snowy Mountain Peaks Vector Illustration */}
          <div className="absolute right-0 bottom-0 w-44 h-32 pointer-events-none select-none opacity-90">
            <svg viewBox="0 0 200 150" fill="none" className="w-full h-full">
              {/* Blue/violet shaded mountain body */}
              <polygon points="40,150 110,40 180,150" fill="#6366f1" opacity="0.3" />
              <polygon points="90,150 145,20 200,150" fill="#4338ca" opacity="0.4" />
              {/* Snowy Peaks */}
              <polygon points="110,40 125,70 110,65 95,70" fill="#ffffff" />
              <polygon points="145,20 165,55 145,50 130,55" fill="#ffffff" />
              <polygon points="120,60 145,150 170,80" fill="#e0e7ff" opacity="0.8" />
              <polygon points="80,150 110,40 130,150" fill="#c7d2fe" opacity="0.9" />
            </svg>
          </div>
        </div>

        {/* ============================================================ */}
        {/* CARD 4: Completed Tasks (Bottom-Right, 7 cols) - Lavender    */}
        {/* ============================================================ */}
        <div className="lg:col-span-7 bg-[#9d85f2] text-slate-950 rounded-[28px] p-6 shadow-xl relative overflow-hidden flex flex-col justify-between min-h-[220px]">
          {/* Header */}
          <div className="flex items-center justify-between pb-2">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-extrabold text-slate-950">Completed Tasks</h3>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-black/15 text-slate-900">
                +30% today
              </span>
            </div>
            <button className="flex items-center gap-1 text-[11px] font-bold text-slate-900 hover:text-black transition-colors cursor-pointer">
              Week
              <ChevronDown className="w-3 h-3 text-slate-900" />
            </button>
          </div>

          {/* Wave Spline Chart with Peak at 30 */}
          <div className="relative my-auto h-32 w-full flex items-center justify-center">
            {/* Y-Axis Guidelines & Numbers */}
            <div className="absolute left-0 inset-y-0 flex flex-col justify-between text-[10px] font-mono font-bold text-slate-800 pointer-events-none">
              <span>40</span>
              <span>30</span>
              <span>20</span>
            </div>

            {/* Dotted Guideline Lines */}
            <div className="absolute inset-x-6 top-2 border-b border-dashed border-black/10" />
            <div className="absolute inset-x-6 top-1/2 border-b border-dashed border-black/15" />
            <div className="absolute inset-x-6 bottom-4 border-b border-dashed border-black/10" />

            {/* Peak Indicator on 30 */}
            <div className="absolute top-2 left-[78%] -translate-x-1/2 flex flex-col items-center z-20 pointer-events-none">
              <div className="bg-white text-slate-950 text-xs font-black px-2 py-0.5 rounded-lg shadow-lg font-mono">
                30
              </div>
              <div className="w-3.5 h-3.5 rounded-full border-2 border-white bg-[#9d85f2] mt-0.5 shadow-sm" />
            </div>

            {/* Spline Area Curve SVG */}
            <svg
              viewBox="0 0 500 120"
              className="w-full h-28 overflow-visible pl-6"
              fill="none"
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id="purple-wave-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#ffffff" stopOpacity="0.02" />
                </linearGradient>
              </defs>

              {/* Shaded Area Fill */}
              <path
                d="M 10,100 C 60,95 100,50 150,55 C 200,60 250,110 310,105 C 360,100 380,25 410,25 C 440,25 470,80 495,75 L 495,120 L 10,120 Z"
                fill="url(#purple-wave-grad)"
              />

              {/* Stroke Wave */}
              <path
                d="M 10,100 C 60,95 100,50 150,55 C 200,60 250,110 310,105 C 360,100 380,25 410,25 C 440,25 470,80 495,75"
                stroke="#ffffff"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}
