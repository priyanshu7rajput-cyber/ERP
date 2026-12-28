'use client';

import React, { useState } from 'react';
import {
  Calendar,
  Plus,
  Search,
  Download,
  Info,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Settings as SettingsIcon,
  User,
  Pencil,
  FileText,
  Printer,
  Check,
} from 'lucide-react';

interface ReservationRow {
  id: string;
  guest: string;
  checkInOut: string;
  nights: number;
  adr: number;
  rentalIncome: number;
  commission: number;
  netRevenue: number;
}

interface ExpenseRow {
  date: string;
  type: string;
  description: string;
  amount: number;
}

interface AdjustmentRow {
  date: string;
  description: string;
  amount: number;
}

export default function StatementReportView() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('January 2022');
  const [isMonthDropdownOpen, setIsMonthDropdownOpen] = useState(false);
  const [isInfoOpen, setIsInfoOpen] = useState(true);
  const [statementStatus, setStatementStatus] = useState<'Draft' | 'Published' | 'Paid'>('Published');

  // Collapse / expand section states
  const [revenueCollapsed, setRevenueCollapsed] = useState(false);
  const [expensesCollapsed, setExpensesCollapsed] = useState(false);
  const [adjustmentsCollapsed, setAdjustmentsCollapsed] = useState(false);

  // Reservation rows matching screenshot
  const [reservations] = useState<ReservationRow[]>([
    {
      id: 'HMILJLD908',
      guest: 'Adam Laney',
      checkInOut: '1 - 5 Jan. 2022',
      nights: 4,
      adr: 418.0,
      rentalIncome: 1872.0,
      commission: -374.4,
      netRevenue: 1497.6,
    },
    {
      id: 'HA-KLNJ389',
      guest: 'Jesse Ehret',
      checkInOut: '7 - 19 Jan. 2022',
      nights: 12,
      adr: 451.33,
      rentalIncome: 5616.0,
      commission: -1123.2,
      netRevenue: 4492.8,
    },
    {
      id: 'BC-96U23JK',
      guest: 'Jen Liddell',
      checkInOut: '23 Jan. - 2 Feb. 2022',
      nights: 9,
      adr: 445.78,
      rentalIncome: 4212.0,
      commission: -842.4,
      netRevenue: 3369.6,
    },
  ]);

  // Expenses rows matching screenshot
  const [expenses] = useState<ExpenseRow[]>([
    {
      date: '12 Jan. 2022',
      type: 'Supplies',
      description: 'Replacement kitchenware',
      amount: -25.0,
    },
    {
      date: '28 Jan. 2022',
      type: 'Maintenance',
      description: 'Fix thermostat & garbage disposal',
      amount: -110.25,
    },
  ]);

  // Adjustments rows matching screenshot
  const [adjustments] = useState<AdjustmentRow[]>([
    {
      date: '3 Jan. 2022',
      description: "Airbnb deposit was sent to owner's bank account direct",
      amount: -1472.0,
    },
  ]);

  // Calculations
  const filteredReservations = reservations.filter(
    (r) =>
      !searchQuery ||
      r.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.guest.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalRentalIncome = reservations.reduce((acc, r) => acc + r.rentalIncome, 0);
  const totalCommission = reservations.reduce((acc, r) => acc + r.commission, 0);
  const totalNetRevenue = reservations.reduce((acc, r) => acc + r.netRevenue, 0);

  const totalExpenses = expenses.reduce((acc, e) => acc + e.amount, 0);
  const totalAdjustments = adjustments.reduce((acc, a) => acc + a.amount, 0);

  // Net Payout = Net Revenue + Expenses (negative) + Adjustments (negative)
  const netPayout = totalNetRevenue + totalExpenses + totalAdjustments;

  return (
    <div className="space-y-3 w-full pb-6 select-none font-sans text-slate-800">
      {/* TOP HEADER */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          Statements
        </h1>
      </div>

      {/* ========================================================================= */}
      {/* OWNER INFO CARD (LAVENDER / PURPLE GRADIENT CARD - MATCHING SCREENSHOT)   */}
      {/* ========================================================================= */}
      <div className="bg-[#f5f2fe] border border-[#e8e0fc] rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row items-start md:items-center gap-4 sm:gap-6 shadow-2xs">
        {/* Purple Avatar Box */}
        <div className="w-12 h-12 rounded-2xl bg-[#e3d8fd] text-[#7c3aed] flex items-center justify-center shrink-0 shadow-2xs">
          <User className="w-6 h-6 stroke-[2.2]" />
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-2 text-xs flex-1">
          <div>
            <div className="text-[11px] text-slate-500 font-medium">Owner Name (Payee Name):</div>
            <div className="text-sm font-bold text-slate-900 mt-0.5">Wanda Chapman</div>
          </div>

          <div>
            <div className="text-[11px] text-slate-500 font-medium flex items-center gap-1">
              <span>Owner Email:</span>
              <span className="font-semibold text-slate-800">wanda.chapman@gmail.com</span>
            </div>
            <div className="text-[11px] text-slate-500 font-medium flex items-center gap-1 mt-0.5">
              <span>Owner Phone:</span>
              <span className="font-semibold text-slate-800 font-mono">+1 244 282819</span>
            </div>
          </div>

          <div>
            <div className="text-[11px] text-slate-500 font-medium">
              Owner Address (private Address of Owner): <span className="font-semibold text-slate-800">401 Sunset Blvd</span>
            </div>
            <div className="text-[11px] text-slate-500 font-medium mt-0.5">
              Listing Address (Address of Unit): <span className="font-semibold text-slate-800">159 Ocean Dr, Villa Solara</span>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* TABLE 1: NET OWNER REVENUE                                                */}
      {/* ========================================================================= */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
        {/* Dark Header Strip */}
        <div
          onClick={() => setRevenueCollapsed(!revenueCollapsed)}
          className="bg-[#1e232d] text-white px-5 py-3 flex items-center justify-between cursor-pointer select-none"
        >
          <span className="text-xs font-black tracking-wider uppercase">NET OWNER REVENUE</span>
          {revenueCollapsed ? (
            <ChevronDown className="w-4 h-4 text-slate-400" />
          ) : (
            <ChevronUp className="w-4 h-4 text-slate-400" />
          )}
        </div>

        {/* Content Table */}
        {!revenueCollapsed && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#f8fafc] text-slate-500 font-semibold border-b border-slate-100">
                <tr>
                  <th className="py-3 px-4">Reservation Id ↕</th>
                  <th className="py-3 px-4">Guest ↕</th>
                  <th className="py-3 px-4">Check in/out ↕</th>
                  <th className="py-3 px-4 text-center">Nights ↕</th>
                  <th className="py-3 px-4 text-right">ADR ↕</th>
                  <th className="py-3 px-4 text-right">Net Rental Income ↕</th>
                  <th className="py-3 px-4 text-right">Management Commission ↕</th>
                  <th className="py-3 px-4 text-right">Net Owner Revenue ↕</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredReservations.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-800">{row.id}</td>
                    <td className="py-3.5 px-4 font-medium text-slate-900">{row.guest}</td>
                    <td className="py-3.5 px-4 text-slate-600">{row.checkInOut}</td>
                    <td className="py-3.5 px-4 text-center font-mono text-slate-700">{row.nights}</td>
                    <td className="py-3.5 px-4 text-right font-mono text-slate-700">${row.adr.toFixed(2)}</td>
                    <td className="py-3.5 px-4 text-right font-mono font-semibold text-slate-800">
                      ${row.rentalIncome.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-slate-500">
                      -${Math.abs(row.commission).toFixed(2)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-900">
                      ${row.netRevenue.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </td>
                  </tr>
                ))}

                {/* Total Revenue Summary Row */}
                <tr className="bg-[#f8fafc]/90 font-bold border-t-2 border-slate-200">
                  <td colSpan={5} className="py-3.5 px-4 text-slate-800 text-xs">
                    Total Revenue
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono text-slate-800">
                    ${totalRentalIncome.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono text-slate-600">
                    -${Math.abs(totalCommission).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono text-slate-900 text-sm font-black">
                    ${totalNetRevenue.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* TABLE 2: EXPENSES                                                         */}
      {/* ========================================================================= */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
        {/* Dark Header Strip */}
        <div
          onClick={() => setExpensesCollapsed(!expensesCollapsed)}
          className="bg-[#1e232d] text-white px-5 py-3 flex items-center justify-between cursor-pointer select-none"
        >
          <span className="text-xs font-black tracking-wider uppercase">EXPENSES</span>
          {expensesCollapsed ? (
            <ChevronDown className="w-4 h-4 text-slate-400" />
          ) : (
            <ChevronUp className="w-4 h-4 text-slate-400" />
          )}
        </div>

        {/* Content Table */}
        {!expensesCollapsed && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#f8fafc] text-slate-500 font-semibold border-b border-slate-100">
                <tr>
                  <th className="py-3 px-4">Date ↕</th>
                  <th className="py-3 px-4">Type ↕</th>
                  <th className="py-3 px-4">Description ↕</th>
                  <th className="py-3 px-4 text-right">Amount ↕</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {expenses.map((exp, i) => (
                  <tr key={i} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3.5 px-4 text-slate-700">{exp.date}</td>
                    <td className="py-3.5 px-4 text-slate-800 font-medium">{exp.type}</td>
                    <td className="py-3.5 px-4 text-slate-600 flex items-center gap-1.5">
                      <Pencil className="w-3 h-3 text-slate-400" />
                      <span>{exp.description}</span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-medium text-slate-700">
                      -${Math.abs(exp.amount).toFixed(2)}
                    </td>
                  </tr>
                ))}

                {/* Total Expenses Summary Row */}
                <tr className="bg-[#f8fafc]/90 font-bold border-t-2 border-slate-200">
                  <td colSpan={3} className="py-3.5 px-4 text-slate-800 text-xs">
                    Total Expenses
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono text-slate-900 text-sm font-black">
                    -${Math.abs(totalExpenses).toFixed(2)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* TABLE 3: ADJUSTMENTS                                                      */}
      {/* ========================================================================= */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
        {/* Dark Header Strip */}
        <div
          onClick={() => setAdjustmentsCollapsed(!adjustmentsCollapsed)}
          className="bg-[#1e232d] text-white px-5 py-3 flex items-center justify-between cursor-pointer select-none"
        >
          <span className="text-xs font-black tracking-wider uppercase">ADJUSTMENTS</span>
          {adjustmentsCollapsed ? (
            <ChevronDown className="w-4 h-4 text-slate-400" />
          ) : (
            <ChevronUp className="w-4 h-4 text-slate-400" />
          )}
        </div>

        {/* Content Table */}
        {!adjustmentsCollapsed && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#f8fafc] text-slate-500 font-semibold border-b border-slate-100">
                <tr>
                  <th className="py-3 px-4">Date ↕</th>
                  <th className="py-3 px-4">Description ↕</th>
                  <th className="py-3 px-4 text-right">Amount ↕</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {adjustments.map((adj, i) => (
                  <tr key={i} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3.5 px-4 text-slate-700">{adj.date}</td>
                    <td className="py-3.5 px-4 text-slate-600 flex items-center gap-1.5">
                      <Pencil className="w-3 h-3 text-slate-400" />
                      <span>{adj.description}</span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-medium text-slate-700">
                      -${Math.abs(adj.amount).toFixed(2)}
                    </td>
                  </tr>
                ))}

                {/* Net Payout Summary Row */}
                <tr className="bg-[#f8fafc]/90 font-bold border-t-2 border-slate-200">
                  <td colSpan={2} className="py-3.5 px-4 text-slate-800 text-xs">
                    Total Adjustments
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono text-slate-900 text-sm font-black">
                    -${Math.abs(totalAdjustments).toFixed(2)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* FINAL NET PAYOUT CALLOUT BAR                                             */}
      {/* ========================================================================= */}
      <div className="bg-[#0a2046] text-white rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg">
        <div>
          <div className="text-xs text-blue-200 font-medium">Final Net Payout for {selectedMonth}</div>
          <div className="text-2xl sm:text-3xl font-black font-mono tracking-tight text-white mt-0.5">
            ${netPayout.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="text-[11px] text-blue-200 mt-1">
            Status: <span className="text-emerald-400 font-bold">● {statementStatus}</span> • Payee: Wanda Chapman
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => window.print()}
            className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            Print PDF Statement
          </button>
          <button
            onClick={() => {
              setStatementStatus('Paid');
              alert(`Marked statement for ${selectedMonth} as PAID`);
            }}
            className="px-5 py-2 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold shadow-md transition-colors cursor-pointer"
          >
            Mark as Paid
          </button>
        </div>
      </div>
    </div>
  );
}
