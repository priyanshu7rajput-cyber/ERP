'use client';

import React, { useState } from 'react';
import { ChevronDown, ChevronRight, MoreHorizontal } from 'lucide-react';
import { useERP } from '@/context/ERPContext';
import WorldMap from './WorldMap';

const DEMOGRAPHICS = [
  { age: '65-100', male: 12, female: 12 },
  { age: '55-65', male: 22, female: 22 },
  { age: '45-55', male: 35, female: 38 },
  { age: '35-45', male: 58, female: 62 },
  { age: '25-35', male: 78, female: 80 },
  { age: '15-25', male: 94, female: 96 },
];

const MARKET_PINS = [
  { country: 'Denmark', flag: '🇩🇰', value: '$89K', top: '26%', left: '22%' },
  { country: 'Usa', flag: '🇺🇸', value: '$61K', top: '31%', left: '66%' },
  { country: 'Russia', flag: '🇷🇺', value: '$97K', top: '57%', left: '57%' },
  { country: 'Nigeria', flag: '🇳🇬', value: '$12K', top: '63%', left: '10%' },
  { country: 'Indonesia', flag: '🇮🇩', value: '$425K', top: '76%', left: '66%' },
  { country: 'Brazil', flag: '🇧🇷', value: '$28K', top: '86%', left: '34%' },
];

export default function DashboardView() {
  const { financialSummary } = useERP();
  const [period, setPeriod] = useState<'This year' | 'Last year'>('This year');

  const formatMoney = (val: number, fallback: string) =>
    val > 0
      ? new Intl.NumberFormat('en-IN', {
          style: 'currency',
          currency: 'INR',
          maximumFractionDigits: 2,
        }).format(val)
      : fallback;

  const totalEarningsMain = formatMoney(financialSummary?.netSales || 0, '$74,590.00');
  const totalEarningsSub = formatMoney(financialSummary?.totalPurchases || 0, '$24,450.00');

  return (
    <div className="w-full space-y-4 pb-6 font-sans text-slate-900 dark:text-zinc-100">
      {/* Row 1: Main Total Earnings Chart + 2x2 KPI Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Total Earnings Hatched Area Chart */}
        <div className="lg:col-span-7 bg-white dark:bg-[#111111] rounded-2xl border border-[#d6e0ed] dark:border-zinc-800/80 p-5 shadow-[0_4px_20px_rgba(6,39,87,0.04)] flex flex-col justify-between min-h-[320px]">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-zinc-400">
                Total Earnings
              </p>
              <div className="flex items-center gap-2 mt-1">
                <h2 className="text-2xl font-bold tracking-tight tabular-nums text-slate-900 dark:text-white">
                  {totalEarningsMain}
                </h2>
                <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400">
                  5.2% ↓
                </span>
              </div>
            </div>

            <div className="flex flex-col items-end gap-2">
              <button
                onClick={() =>
                  setPeriod((p) => (p === 'This year' ? 'Last year' : 'This year'))
                }
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-medium text-slate-700 dark:text-zinc-200 cursor-pointer hover:bg-slate-50 dark:hover:bg-zinc-800"
              >
                <span>{period}</span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-zinc-400">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#d96b3d]" />
                  Offline Sales
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#62b8f5]" />
                  Online Sales
                </span>
              </div>
            </div>
          </div>

          {/* SVG Hatched Band Chart */}
          <div className="relative mt-4 flex-1 w-full">
            <svg
              viewBox="0 0 600 180"
              className="w-full h-[200px] overflow-visible"
              preserveAspectRatio="none"
            >
              <defs>
                <pattern
                  id="hatchBand"
                  width="6"
                  height="6"
                  patternUnits="userSpaceOnUse"
                  patternTransform="rotate(45)"
                >
                  <line
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="6"
                    stroke="#94a3b8"
                    strokeOpacity="0.45"
                    strokeWidth="1.5"
                  />
                </pattern>
                <linearGradient id="marGlow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#d96b3d" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#d96b3d" stopOpacity="0.03" />
                </linearGradient>
              </defs>

              {/* Horizontal grid lines */}
              {[15, 45, 75, 105, 135, 155].map((y, idx) => (
                <line
                  key={idx}
                  x1="36"
                  y1={y}
                  x2="590"
                  y2={y}
                  stroke="currentColor"
                  className="text-slate-200 dark:text-zinc-800"
                  strokeOpacity="0.8"
                  strokeDasharray="2 2"
                />
              ))}

              {/* Y-axis labels */}
              {[
                { label: '50K', y: 18 },
                { label: '40k', y: 48 },
                { label: '30k', y: 78 },
                { label: '20k', y: 108 },
                { label: '10k', y: 138 },
                { label: '0k', y: 162 },
              ].map((t) => (
                <text
                  key={t.label}
                  x="0"
                  y={t.y}
                  fontSize="10"
                  fill="#64748b"
                  fontFamily="monospace"
                >
                  {t.label}
                </text>
              ))}

              {/* March Highlight Column */}
              <rect x="268" y="8" width="32" height="152" fill="url(#marGlow)" rx="4" />

              {/* Hatched Band Area */}
              <path
                d="M40 42 L155 88 L284 48 L415 80 L580 65 L580 120 L415 142 L284 102 L155 138 L40 90 Z"
                fill="url(#hatchBand)"
              />

              {/* March Orange/Blue Bars inside band */}
              <rect x="271" y="48" width="26" height="24" fill="#d96b3d" fillOpacity="0.45" />
              <rect x="271" y="72" width="26" height="30" fill="#62b8f5" fillOpacity="0.5" />

              {/* Top & Bottom Lines */}
              <polyline
                points="40,26 155,74 284,38 415,68 580,52"
                fill="none"
                stroke="#cbd5e1"
                strokeWidth="1.2"
              />
              <polyline
                points="40,104 155,152 284,116 415,150 580,128"
                fill="none"
                stroke="#cbd5e1"
                strokeWidth="1.2"
              />

              {/* March Center Vertical Line */}
              <line
                x1="284"
                y1="10"
                x2="284"
                y2="160"
                stroke="#d96b3d"
                strokeWidth="1.5"
                strokeOpacity="0.6"
              />

              {/* Dots */}
              {[
                { x: 155, y: 74, c: '#0f172a' },
                { x: 155, y: 152, c: '#0f172a' },
                { x: 284, y: 38, c: '#d96b3d', ring: true },
                { x: 284, y: 116, c: '#62b8f5', ring: true },
                { x: 580, y: 52, c: '#0f172a' },
                { x: 580, y: 128, c: '#0f172a' },
              ].map((pt, i) => (
                <circle
                  key={i}
                  cx={pt.x}
                  cy={pt.y}
                  r={pt.ring ? 3.5 : 2.5}
                  fill={pt.ring ? '#ffffff' : pt.c}
                  stroke={pt.c}
                  strokeWidth={pt.ring ? 2 : 0}
                />
              ))}

              {/* X-axis Labels */}
              {[
                { label: 'Jan', x: 36, bold: false },
                { label: 'Feb', x: 146, bold: false },
                { label: 'Mar', x: 274, bold: true },
                { label: 'Apr', x: 406, bold: false },
                { label: 'May', x: 562, bold: false },
              ].map((m) => (
                <text
                  key={m.label}
                  x={m.x}
                  y="176"
                  fontSize="10"
                  fill={m.bold ? '#0f172a' : '#64748b'}
                  fontWeight={m.bold ? '700' : '400'}
                >
                  {m.label}
                </text>
              ))}
            </svg>

            {/* Floating March Tooltip */}
            <div className="hidden sm:block absolute top-[22%] left-[52%] bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 rounded-lg shadow-lg px-3 py-2 text-[11px] pointer-events-none">
              <div className="font-semibold text-slate-800 dark:text-zinc-100 mb-1">
                March 2026
              </div>
              <div className="flex items-center justify-between gap-4 text-slate-500 dark:text-zinc-400">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-xs bg-[#d96b3d]" />
                  Offline Sales
                </span>
                <span className="font-bold text-slate-900 dark:text-white font-mono">
                  $9,569
                </span>
              </div>
              <div className="flex items-center justify-between gap-4 text-slate-500 dark:text-zinc-400 mt-0.5">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-xs bg-[#62b8f5]" />
                  Online Sales
                </span>
                <span className="font-bold text-slate-900 dark:text-white font-mono">
                  $9,569
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: 2x2 Compact Metric Cards */}
        <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Card 1: Total Earnings */}
          <div className="bg-white dark:bg-[#111111] rounded-2xl border border-[#d6e0ed] dark:border-zinc-800/80 p-4 shadow-[0_4px_20px_rgba(6,39,87,0.04)] flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-700 dark:text-zinc-300">
                Total Earnings
              </span>
              <MoreHorizontal className="w-4 h-4 text-slate-400" />
            </div>
            <div className="flex items-end justify-between gap-2 my-3">
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-lg font-bold tracking-tight tabular-nums text-slate-900 dark:text-white">
                    {totalEarningsSub}
                  </span>
                  <span className="text-[9px] font-semibold px-1 py-0.5 rounded bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400">
                    5.2% ↓
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 mt-0.5">+$15,050.00 last month</p>
              </div>
              <div className="flex items-end gap-[2px] h-12 shrink-0">
                {Array.from({ length: 18 }).map((_, i) => (
                  <span
                    key={i}
                    className={`w-[2px] h-full rounded-full ${
                      i < 10 ? 'bg-[#d96b3d]' : 'bg-slate-200 dark:bg-zinc-700'
                    }`}
                  />
                ))}
              </div>
            </div>
            <div className="pt-2 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between text-[11px] font-medium text-slate-500 dark:text-zinc-400">
              <span>View Details</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Card 2: Returning Customer Rate */}
          <div className="bg-white dark:bg-[#111111] rounded-2xl border border-[#d6e0ed] dark:border-zinc-800/80 p-4 shadow-[0_4px_20px_rgba(6,39,87,0.04)] flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-700 dark:text-zinc-300">
                Returning Customer Rate
              </span>
              <MoreHorizontal className="w-4 h-4 text-slate-400" />
            </div>
            <div className="flex items-end justify-between gap-2 my-3">
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-lg font-bold tracking-tight tabular-nums text-slate-900 dark:text-white">
                    84%
                  </span>
                  <span className="text-[9px] font-semibold px-1 py-0.5 rounded bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400">
                    5.2% ↓
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 mt-0.5">84% last month</p>
              </div>
              <div className="relative flex flex-col items-end shrink-0">
                <span className="px-1.5 py-0.5 bg-slate-900 dark:bg-zinc-800 text-white text-[9px] font-mono font-semibold rounded mb-1 mr-5">
                  +8.3%
                </span>
                <div className="flex items-end gap-[2px] h-7">
                  {Array.from({ length: 18 }).map((_, i) => (
                    <span
                      key={i}
                      className={`w-[2px] rounded-full ${
                        i === 8
                          ? 'h-9 bg-[#d96b3d]'
                          : i % 2 === 0
                          ? 'h-5 bg-slate-300 dark:bg-zinc-600'
                          : 'h-3.5 bg-slate-200 dark:bg-zinc-700'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
            <div className="pt-2 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between text-[11px] font-medium text-slate-500 dark:text-zinc-400">
              <span>View Details</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Card 3: Sales Conversion Ratio */}
          <div className="bg-white dark:bg-[#111111] rounded-2xl border border-[#d6e0ed] dark:border-zinc-800/80 p-4 shadow-[0_4px_20px_rgba(6,39,87,0.04)] flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-700 dark:text-zinc-300">
                Sales Conversion Ratio
              </span>
              <MoreHorizontal className="w-4 h-4 text-slate-400" />
            </div>
            <div className="flex items-end justify-between gap-2 my-3">
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-lg font-bold tracking-tight tabular-nums text-slate-900 dark:text-white">
                    7.8%
                  </span>
                  <span className="text-[9px] font-semibold px-1 py-0.5 rounded bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400">
                    5.2% ↓
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 mt-0.5">+2% last month</p>
              </div>
              <div className="flex items-end gap-[3px] h-12 shrink-0">
                {[45, 70, 35, 60, 82, 30, 52, 95, 40, 68, 55, 76, 48, 38].map((h, i) => (
                  <span
                    key={i}
                    style={{ height: `${h}%` }}
                    className={`w-[3px] rounded-full ${
                      i === 7 ? 'bg-[#d96b3d]' : 'bg-slate-200 dark:bg-zinc-700'
                    }`}
                  />
                ))}
              </div>
            </div>
            <div className="pt-2 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between text-[11px] font-medium text-slate-500 dark:text-zinc-400">
              <span>View Details</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Card 4: Average Purchase Amount */}
          <div className="bg-white dark:bg-[#111111] rounded-2xl border border-[#d6e0ed] dark:border-zinc-800/80 p-4 shadow-[0_4px_20px_rgba(6,39,87,0.04)] flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-700 dark:text-zinc-300">
                Average Purchase Amount
              </span>
              <MoreHorizontal className="w-4 h-4 text-slate-400" />
            </div>
            <div className="flex items-end justify-between gap-2 my-3">
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-lg font-bold tracking-tight tabular-nums text-slate-900 dark:text-white">
                    $312
                  </span>
                  <span className="text-[9px] font-semibold px-1 py-0.5 rounded bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400">
                    5.2% ↓
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 mt-0.5">$312 last month</p>
              </div>
              <svg viewBox="0 0 110 42" className="w-24 h-10 shrink-0">
                <defs>
                  <linearGradient id="sparkFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#d96b3d" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#d96b3d" stopOpacity="0.02" />
                  </linearGradient>
                </defs>
                <path
                  d="M0 28 C12 28, 16 14, 28 18 C40 22, 46 8, 58 14 C70 20, 78 26, 90 12 C98 4, 104 10, 110 8 L110 42 L0 42 Z"
                  fill="url(#sparkFill)"
                />
                <path
                  d="M0 28 C12 28, 16 14, 28 18 C40 22, 46 8, 58 14 C70 20, 78 26, 90 12 C98 4, 104 10, 110 8"
                  fill="none"
                  stroke="#d96b3d"
                  strokeWidth="1.5"
                />
              </svg>
            </div>
            <div className="pt-2 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between text-[11px] font-medium text-slate-500 dark:text-zinc-400">
              <span>View Details</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: 3 Equal Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Card 1: Business Performance */}
        <div className="bg-white dark:bg-[#111111] rounded-2xl border border-[#d6e0ed] dark:border-zinc-800/80 p-5 shadow-[0_4px_20px_rgba(6,39,87,0.04)] flex flex-col justify-between min-h-[290px] overflow-hidden relative">
          <h3 className="text-xl font-semibold leading-snug text-slate-900 dark:text-white max-w-[260px] z-10">
            Business performance increased by 3.5% this month
          </h3>

          <div className="relative mt-4 -mx-5 -mb-5">
            <svg viewBox="0 0 360 190" className="w-full h-[180px]" preserveAspectRatio="none">
              <defs>
                <linearGradient id="perfGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#d96b3d" stopOpacity="0.32" />
                  <stop offset="100%" stopColor="#d96b3d" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              <path
                d="M0 165 L45 165 C65 165, 85 125, 115 110 C135 100, 155 82, 185 88 C210 92, 225 76, 250 68 C275 60, 290 25, 325 32 L360 12 L360 190 L0 190 Z"
                fill="url(#perfGrad)"
              />
              <path
                d="M0 165 L45 165 C65 165, 85 125, 115 110 C135 100, 155 82, 185 88 C210 92, 225 76, 250 68 C275 60, 290 25, 325 32 L360 12"
                fill="none"
                stroke="#d96b3d"
                strokeWidth="2.5"
              />
              <circle cx="228" cy="76" r="5" fill="#ffffff" stroke="#d96b3d" strokeWidth="3" />
            </svg>

            <div className="absolute top-[20%] left-[32%] bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 shadow-md rounded-md px-2.5 py-1 text-[10px] font-medium text-slate-600 dark:text-zinc-300">
              Cash Flow{' '}
              <span className="font-bold text-slate-900 dark:text-white ml-1">+7.8%</span>
            </div>
          </div>
        </div>

        {/* Card 2: Revenue by Market Location */}
        <div className="bg-white dark:bg-[#111111] rounded-2xl border border-[#d6e0ed] dark:border-zinc-800/80 p-5 shadow-[0_4px_20px_rgba(6,39,87,0.04)] flex flex-col min-h-[290px]">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Revenue by Market Location
            </h3>
            <MoreHorizontal className="w-4 h-4 text-slate-400" />
          </div>

          <div className="relative flex-1 min-h-[210px] flex items-center justify-center overflow-hidden rounded-xl bg-slate-50/70 dark:bg-zinc-900/40">
            <div className="w-full opacity-55">
              <WorldMap />
            </div>

            {MARKET_PINS.map((pin) => (
              <div
                key={pin.country}
                style={{ top: pin.top, left: pin.left }}
                className="absolute bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 rounded-md shadow-sm px-2 py-0.5 text-[10px] flex items-center gap-1 whitespace-nowrap"
              >
                <span>{pin.flag}</span>
                <span className="text-slate-600 dark:text-zinc-300">{pin.country}</span>
                <span className="font-bold text-slate-900 dark:text-white font-mono">
                  {pin.value}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Card 3: Customer Demographics Overview */}
        <div className="bg-white dark:bg-[#111111] rounded-2xl border border-[#d6e0ed] dark:border-zinc-800/80 p-5 shadow-[0_4px_20px_rgba(6,39,87,0.04)] flex flex-col justify-between min-h-[290px]">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Customer Demographics Overview
            </h3>
            <MoreHorizontal className="w-4 h-4 text-slate-400" />
          </div>

          <div className="flex items-center justify-center gap-4 text-[11px] text-slate-500 dark:text-zinc-400 my-2">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#f25f2c]" />
              Male
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#62c2f5]" />
              Female
            </span>
          </div>

          {/* Mirrored Pyramid Bars */}
          <div className="space-y-2.5 flex-1 flex flex-col justify-center">
            {DEMOGRAPHICS.map((row) => (
              <div key={row.age} className="grid grid-cols-[1fr_48px_1fr] items-center gap-2">
                {/* Male (Right-aligned) */}
                <div className="flex justify-end">
                  <div
                    style={{ width: `${row.male}%` }}
                    className="h-4 rounded-xs bg-[#f25f2c] transition-all"
                  />
                </div>
                {/* Age label */}
                <span className="text-[11px] font-medium text-slate-600 dark:text-zinc-300 text-center tabular-nums">
                  {row.age}
                </span>
                {/* Female (Left-aligned) */}
                <div className="flex justify-start">
                  <div
                    style={{ width: `${row.female}%` }}
                    className="h-4 rounded-xs bg-[#62c2f5] transition-all"
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Bottom Axis */}
          <div className="grid grid-cols-[1fr_48px_1fr] items-center gap-2 pt-3 text-[10px] text-slate-400 font-mono">
            <div className="flex justify-between">
              <span>4k</span>
              <span>3k</span>
              <span>2k</span>
              <span>1k</span>
              <span>0</span>
            </div>
            <span />
            <div className="flex justify-between">
              <span>0</span>
              <span>1k</span>
              <span>2k</span>
              <span>3k</span>
              <span>4k</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
