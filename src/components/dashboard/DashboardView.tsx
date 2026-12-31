'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { ChevronDown, ChevronRight, MoreHorizontal } from 'lucide-react';
import { useERP } from '@/context/ERPContext';
import WorldMap from './WorldMap';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const FULL_MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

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
  const { financialSummary, sales, purchases, activeCompany } = useERP();
  const [period, setPeriod] = useState<'This year' | 'Last year'>('This year');
  const [hoveredMonthIdx, setHoveredMonthIdx] = useState<number | null>(null);
  const [currentYear, setCurrentYear] = useState<number>(2026);
  const [currentMonth, setCurrentMonth] = useState<number>(0);

  useEffect(() => {
    const now = new Date();
    setCurrentYear(now.getFullYear());
    setCurrentMonth(now.getMonth());
  }, []);

  const targetYear = period === 'This year' ? currentYear : currentYear - 1;

  // Aggregate REAL monthly Sales & Purchase data for all 12 months
  const monthlyData = useMemo(() => {
    const data = MONTHS.map((label, idx) => ({
      monthIdx: idx,
      label,
      fullLabel: FULL_MONTHS[idx],
      sales: 0,
      purchase: 0,
    }));

    sales
      .filter((s) => s.company_id === activeCompany.id)
      .forEach((s) => {
        const d = new Date(s.date);
        if (!Number.isNaN(d.getTime()) && d.getFullYear() === targetYear) {
          data[d.getMonth()].sales += Number(s.grand_total) || 0;
        }
      });

    purchases
      .filter((p) => p.company_id === activeCompany.id)
      .forEach((p) => {
        const d = new Date(p.date);
        if (!Number.isNaN(d.getTime()) && d.getFullYear() === targetYear) {
          data[d.getMonth()].purchase += Number(p.grand_total) || 0;
        }
      });

    return data;
  }, [sales, purchases, activeCompany.id, targetYear]);

  const yearSalesTotal = monthlyData.reduce((sum, m) => sum + m.sales, 0);
  const yearPurchaseTotal = monthlyData.reduce((sum, m) => sum + m.purchase, 0);

  // Default active month on chart: hovered month, or latest month with data, or current month
  const activeMonthIdx = useMemo(() => {
    if (hoveredMonthIdx !== null) return hoveredMonthIdx;
    for (let i = 11; i >= 0; i--) {
      if (monthlyData[i].sales > 0 || monthlyData[i].purchase > 0) return i;
    }
    return currentMonth;
  }, [hoveredMonthIdx, monthlyData, currentMonth]);

  // Chart geometry
  const chartW = 600;
  const plotLeft = 48;
  const plotRight = 582;
  const plotTop = 18;
  const plotBottom = 152;
  const plotH = plotBottom - plotTop;
  const stepX = (plotRight - plotLeft) / 11;

  const rawMax = Math.max(
    ...monthlyData.map((m) => Math.max(m.sales, m.purchase)),
    0
  );
  const yMax = rawMax > 0 ? Math.ceil((rawMax * 1.15) / 1000) * 1000 : 10000;

  const getX = (idx: number) => plotLeft + idx * stepX;
  const getY = (val: number) => plotBottom - (val / yMax) * plotH;

  const formatAxisINR = (val: number) => {
    if (val === 0) return '₹0';
    if (val >= 100000) return `₹${(val / 100000).toFixed(val % 100000 === 0 ? 0 : 1)}L`;
    if (val >= 1000) return `₹${Math.round(val / 1000)}K`;
    return `₹${Math.round(val)}`;
  };

  const formatINR = (val: number) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(val);

  const salesPoints = monthlyData.map((m, i) => `${getX(i)},${getY(m.sales)}`).join(' ');
  const purchasePoints = monthlyData.map((m, i) => `${getX(i)},${getY(m.purchase)}`).join(' ');

  const salesAreaPath = `M ${getX(0)},${plotBottom} ` +
    monthlyData.map((m, i) => `L ${getX(i)},${getY(m.sales)}`).join(' ') +
    ` L ${getX(11)},${plotBottom} Z`;

  const purchaseAreaPath = `M ${getX(0)},${plotBottom} ` +
    monthlyData.map((m, i) => `L ${getX(i)},${getY(m.purchase)}`).join(' ') +
    ` L ${getX(11)},${plotBottom} Z`;

  const activeData = monthlyData[activeMonthIdx];
  const activeX = getX(activeMonthIdx);
  const activeSalesY = getY(activeData.sales);
  const activePurchaseY = getY(activeData.purchase);
  const tooltipLeftPct = (activeX / chartW) * 100;
  const showTooltipOnLeft = activeMonthIdx >= 7;

  const formatMoney = (val: number, fallback: string) =>
    val > 0
      ? new Intl.NumberFormat('en-IN', {
          style: 'currency',
          currency: 'INR',
          maximumFractionDigits: 2,
        }).format(val)
      : fallback;

  const totalEarningsMain = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(yearSalesTotal || financialSummary?.netSales || 0);
  const totalEarningsSub = formatMoney(yearPurchaseTotal || financialSummary?.totalPurchases || 0, '₹0.00');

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
                  Purchase
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#62b8f5]" />
                  Sales
                </span>
              </div>
            </div>
          </div>

          {/* Interactive 12-Month Real Sales & Purchase Chart */}
          <div
            className="relative mt-4 flex-1 w-full select-none"
            onMouseLeave={() => setHoveredMonthIdx(null)}
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const relX = ((e.clientX - rect.left) / rect.width) * chartW;
              const idx = Math.round((relX - plotLeft) / stepX);
              const clamped = Math.max(0, Math.min(11, idx));
              if (clamped !== hoveredMonthIdx) {
                setHoveredMonthIdx(clamped);
              }
            }}
          >
            <svg
              viewBox="0 0 600 182"
              className="w-full h-[215px] overflow-visible cursor-crosshair"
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
                    strokeOpacity="0.28"
                    strokeWidth="1.2"
                  />
                </pattern>
                <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#62b8f5" stopOpacity="0.26" />
                  <stop offset="100%" stopColor="#62b8f5" stopOpacity="0.02" />
                </linearGradient>
                <linearGradient id="purchaseFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#d96b3d" stopOpacity="0.24" />
                  <stop offset="100%" stopColor="#d96b3d" stopOpacity="0.02" />
                </linearGradient>
                <linearGradient id="activeColGlow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#d96b3d" stopOpacity="0.16" />
                  <stop offset="100%" stopColor="#62b8f5" stopOpacity="0.04" />
                </linearGradient>
              </defs>

              {/* Horizontal grid lines & dynamic Y-axis labels */}
              {[0, 0.25, 0.5, 0.75, 1].map((frac, idx) => {
                const y = plotBottom - frac * plotH;
                const val = yMax * frac;
                return (
                  <g key={idx}>
                    <line
                      x1={plotLeft}
                      y1={y}
                      x2={plotRight}
                      y2={y}
                      stroke="currentColor"
                      className="text-slate-200 dark:text-zinc-800"
                      strokeOpacity="0.85"
                      strokeDasharray="2 3"
                    />
                    <text
                      x={plotLeft - 8}
                      y={y + 3.5}
                      textAnchor="end"
                      fontSize="9.5"
                      fill="#64748b"
                      fontFamily="monospace"
                    >
                      {formatAxisINR(val)}
                    </text>
                  </g>
                );
              })}

              {/* Soft shaded & hatched areas */}
              <path d={salesAreaPath} fill="url(#salesFill)" className="transition-all duration-300" />
              <path d={purchaseAreaPath} fill="url(#purchaseFill)" className="transition-all duration-300" />
              <path d={salesAreaPath} fill="url(#hatchBand)" opacity="0.45" className="transition-all duration-300" />

              {/* Animated Active Month Highlight Column (only on hover) */}
              {hoveredMonthIdx !== null && (
                <>
                  <rect
                    x={activeX - 18}
                    y={plotTop - 6}
                    width="36"
                    height={plotH + 6}
                    rx="8"
                    fill="url(#activeColGlow)"
                    style={{ transition: 'x 180ms cubic-bezier(0.22, 1, 0.36, 1)' }}
                  />

                  {/* Animated Purchase & Sales mini bars at active month */}
                  <rect
                    x={activeX - 10}
                    y={activePurchaseY}
                    width="9"
                    height={Math.max(0, plotBottom - activePurchaseY)}
                    rx="3"
                    fill="#d96b3d"
                    fillOpacity="0.65"
                    style={{ transition: 'all 200ms cubic-bezier(0.22, 1, 0.36, 1)' }}
                  />
                  <rect
                    x={activeX + 1}
                    y={activeSalesY}
                    width="9"
                    height={Math.max(0, plotBottom - activeSalesY)}
                    rx="3"
                    fill="#62b8f5"
                    fillOpacity="0.7"
                    style={{ transition: 'all 200ms cubic-bezier(0.22, 1, 0.36, 1)' }}
                  />

                  {/* Animated vertical tracking line */}
                  <line
                    x1={activeX}
                    y1={plotTop - 6}
                    x2={activeX}
                    y2={plotBottom}
                    stroke="#d96b3d"
                    strokeWidth="1.2"
                    strokeDasharray="3 2"
                    strokeOpacity="0.65"
                    style={{ transition: 'all 180ms cubic-bezier(0.22, 1, 0.36, 1)' }}
                  />
                </>
              )}

              {/* Sales & Purchase trend lines */}
              <polyline
                points={purchasePoints}
                fill="none"
                stroke="#d96b3d"
                strokeWidth="2"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              <polyline
                points={salesPoints}
                fill="none"
                stroke="#62b8f5"
                strokeWidth="2"
                strokeLinejoin="round"
                strokeLinecap="round"
              />

              {/* Static dots for all 12 months */}
              {monthlyData.map((m, i) => {
                const isActive = hoveredMonthIdx !== null && i === hoveredMonthIdx;
                return (
                  <g key={m.label}>
                    <circle
                      cx={getX(i)}
                      cy={getY(m.purchase)}
                      r={isActive ? 5 : m.purchase > 0 ? 3 : 1.8}
                      fill={isActive ? '#ffffff' : '#d96b3d'}
                      stroke="#d96b3d"
                      strokeWidth={isActive ? 2.5 : 0}
                      style={{ transition: 'r 160ms ease, stroke-width 160ms ease' }}
                    />
                    <circle
                      cx={getX(i)}
                      cy={getY(m.sales)}
                      r={isActive ? 5 : m.sales > 0 ? 3 : 1.8}
                      fill={isActive ? '#ffffff' : '#62b8f5'}
                      stroke="#62b8f5"
                      strokeWidth={isActive ? 2.5 : 0}
                      style={{ transition: 'r 160ms ease, stroke-width 160ms ease' }}
                    />
                  </g>
                );
              })}

              {/* X-axis Labels: ALL 12 months */}
              {monthlyData.map((m, i) => {
                const isActive = hoveredMonthIdx !== null && i === hoveredMonthIdx;
                return (
                  <text
                    key={m.label}
                    x={getX(i)}
                    y="172"
                    textAnchor="middle"
                    fontSize="10"
                    fill={isActive ? '#d96b3d' : '#64748b'}
                    fontWeight={isActive ? '700' : '500'}
                    style={{ transition: 'fill 150ms ease' }}
                  >
                    {m.label}
                  </text>
                );
              })}
            </svg>

            {/* Smoothly Animated Floating Tooltip following hovered month (only on hover) */}
            {hoveredMonthIdx !== null && (
            <div
              style={{
                left: showTooltipOnLeft
                  ? `calc(${tooltipLeftPct}% - 16px)`
                  : `calc(${tooltipLeftPct}% + 16px)`,
                transform: showTooltipOnLeft ? 'translateX(-100%)' : 'translateX(0)',
                transition: 'left 180ms cubic-bezier(0.22, 1, 0.36, 1), transform 180ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
              className="absolute top-[14%] min-w-[160px] bg-white/95 dark:bg-zinc-900/95 backdrop-blur-sm border border-slate-200 dark:border-zinc-700 rounded-xl shadow-[0_12px_28px_-8px_rgba(6,39,87,0.2)] px-3.5 py-2.5 text-[11px] pointer-events-none z-10"
            >
              <div className="font-bold text-slate-800 dark:text-zinc-100 mb-1.5 flex items-center justify-between">
                <span>
                  {activeData.fullLabel} {targetYear}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4 text-slate-500 dark:text-zinc-400">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-xs bg-[#d96b3d]" />
                  Purchase
                </span>
                <span className="font-bold text-slate-900 dark:text-white font-mono tabular-nums">
                  {formatINR(activeData.purchase)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4 text-slate-500 dark:text-zinc-400 mt-1">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-xs bg-[#62b8f5]" />
                  Sales
                </span>
                <span className="font-bold text-slate-900 dark:text-white font-mono tabular-nums">
                  {formatINR(activeData.sales)}
                </span>
              </div>
              <div className="mt-1.5 pt-1.5 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between gap-4 text-[10px]">
                <span className="text-slate-400 font-medium">Net</span>
                <span
                  className={`font-bold font-mono tabular-nums ${
                    activeData.sales - activeData.purchase >= 0
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {formatINR(activeData.sales - activeData.purchase)}
                </span>
              </div>
            </div>
            )}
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
