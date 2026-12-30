'use client';

import React, { useState, useMemo } from 'react';
import { useERP } from '@/context/ERPContext';
import CustomSelect from '../ui/CustomSelect';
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
  BookOpen,
  Landmark,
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

interface StatementReportViewProps {
  filterMode?: string;
  searchTerm?: string;
}

export default function StatementReportView({
  filterMode = 'ALL',
  searchTerm = '',
}: StatementReportViewProps) {
  const {
    accounts,
    parties,
    sales,
    purchases,
    salesReturns,
    purchaseReturns,
    vouchers,
    activeCompany,
  } = useERP();

  const [selectedAccountKey, setSelectedAccountKey] = useState<string>(
    accounts[0] ? `acc:${accounts[0].id}` : parties[0] ? `pty:${parties[0].id}` : ''
  );
  const [daybookDate, setDaybookDate] = useState<string>('');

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

  const formatINR = (val: number) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    }).format(val);

  const effectiveSearch = (searchTerm || searchQuery).trim().toLowerCase();

  // Build real Account Statement options (Cash/Bank Accounts + Parties)
  const accountOptions = useMemo(() => {
    const accOpts = accounts
      .filter((a) => a.company_id === activeCompany.id)
      .map((a) => ({
        value: `acc:${a.id}`,
        label: a.name,
        sublabel: a.type,
        badge: formatINR(a.current_balance),
        badgeTone: 'emerald' as const,
      }));
    const partyOpts = parties
      .filter((p) => p.company_id === activeCompany.id)
      .map((p) => ({
        value: `pty:${p.id}`,
        label: p.name,
        sublabel: p.type,
        badge: `${formatINR(Math.abs(p.current_balance))} ${p.current_balance < 0 ? 'Cr' : 'Dr'}`,
        badgeTone: p.current_balance < 0 ? ('rose' as const) : ('blue' as const),
      }));
    return [...accOpts, ...partyOpts];
  }, [accounts, parties, activeCompany.id]);

  // Build real ledger rows for selected Account/Party
  const accountStatementRows = useMemo(() => {
    if (!selectedAccountKey) return [];
    const [kind, id] = selectedAccountKey.split(':');
    type LedgerRow = { date: string; ref: string; type: string; particulars: string; debit: number; credit: number };
    const rows: LedgerRow[] = [];

    if (kind === 'acc') {
      vouchers
        .filter((v) => v.company_id === activeCompany.id && (v.account_id === id || v.to_account_id === id))
        .forEach((v) => {
          const isInflow =
            (v.voucher_type === 'RECEIPT' && v.account_id === id) ||
            (v.voucher_type === 'CONTRA' && v.to_account_id === id);
          rows.push({
            date: v.date,
            ref: v.voucher_number,
            type: v.voucher_type,
            particulars: v.party_name || v.narration || v.payment_mode,
            debit: isInflow ? v.amount : 0,
            credit: !isInflow ? v.amount : 0,
          });
        });
      sales
        .filter((s) => s.company_id === activeCompany.id && s.payment_account_id === id && s.paid_amount > 0)
        .forEach((s) => {
          rows.push({
            date: s.date,
            ref: s.invoice_number,
            type: 'SALE',
            particulars: `Received from ${s.customer_name}`,
            debit: s.paid_amount,
            credit: 0,
          });
        });
      purchases
        .filter((p) => p.company_id === activeCompany.id && p.payment_account_id === id && p.paid_amount > 0)
        .forEach((p) => {
          rows.push({
            date: p.date,
            ref: p.bill_number,
            type: 'PURCHASE',
            particulars: `Paid to ${p.vendor_name}`,
            debit: 0,
            credit: p.paid_amount,
          });
        });
    } else if (kind === 'pty') {
      sales
        .filter((s) => s.company_id === activeCompany.id && s.customer_id === id)
        .forEach((s) => {
          rows.push({
            date: s.date,
            ref: s.invoice_number,
            type: 'SALE INVOICE',
            particulars: s.notes || 'Sales Invoice',
            debit: s.grand_total,
            credit: s.paid_amount,
          });
        });
      purchases
        .filter((p) => p.company_id === activeCompany.id && p.vendor_id === id)
        .forEach((p) => {
          rows.push({
            date: p.date,
            ref: p.bill_number,
            type: 'PURCHASE BILL',
            particulars: p.notes || 'Purchase Bill',
            debit: p.paid_amount,
            credit: p.grand_total,
          });
        });
      salesReturns
        .filter((r) => r.company_id === activeCompany.id && r.customer_id === id)
        .forEach((r) => {
          rows.push({
            date: r.date,
            ref: r.return_number,
            type: 'CREDIT NOTE',
            particulars: r.reason || 'Sales Return',
            debit: 0,
            credit: r.grand_total,
          });
        });
      purchaseReturns
        .filter((r) => r.company_id === activeCompany.id && r.vendor_id === id)
        .forEach((r) => {
          rows.push({
            date: r.date,
            ref: r.return_number,
            type: 'DEBIT NOTE',
            particulars: r.reason || 'Purchase Return',
            debit: r.grand_total,
            credit: 0,
          });
        });
      vouchers
        .filter((v) => v.company_id === activeCompany.id && v.party_id === id)
        .forEach((v) => {
          rows.push({
            date: v.date,
            ref: v.voucher_number,
            type: v.voucher_type,
            particulars: v.narration || v.payment_mode,
            debit: v.voucher_type === 'PAYMENT' ? v.amount : 0,
            credit: v.voucher_type === 'RECEIPT' ? v.amount : 0,
          });
        });
    }

    return rows
      .filter(
        (r) =>
          !effectiveSearch ||
          r.ref.toLowerCase().includes(effectiveSearch) ||
          r.particulars.toLowerCase().includes(effectiveSearch) ||
          r.type.toLowerCase().includes(effectiveSearch)
      )
      .sort((a, b) => (a.date < b.date ? 1 : -1));
  }, [selectedAccountKey, vouchers, sales, purchases, salesReturns, purchaseReturns, activeCompany.id, effectiveSearch]);

  // Build real Daybook rows
  const daybookRows = useMemo(() => {
    type DayRow = { date: string; ref: string; book: string; party: string; inflow: number; outflow: number };
    const rows: DayRow[] = [];

    sales
      .filter((s) => s.company_id === activeCompany.id)
      .forEach((s) =>
        rows.push({ date: s.date, ref: s.invoice_number, book: 'Sales', party: s.customer_name, inflow: s.grand_total, outflow: 0 })
      );
    purchases
      .filter((p) => p.company_id === activeCompany.id)
      .forEach((p) =>
        rows.push({ date: p.date, ref: p.bill_number, book: 'Purchase', party: p.vendor_name, inflow: 0, outflow: p.grand_total })
      );
    salesReturns
      .filter((r) => r.company_id === activeCompany.id)
      .forEach((r) =>
        rows.push({ date: r.date, ref: r.return_number, book: 'Sales Return', party: r.customer_name, inflow: 0, outflow: r.grand_total })
      );
    purchaseReturns
      .filter((r) => r.company_id === activeCompany.id)
      .forEach((r) =>
        rows.push({ date: r.date, ref: r.return_number, book: 'Purchase Return', party: r.vendor_name, inflow: r.grand_total, outflow: 0 })
      );
    vouchers
      .filter((v) => v.company_id === activeCompany.id)
      .forEach((v) =>
        rows.push({
          date: v.date,
          ref: v.voucher_number,
          book: v.voucher_type,
          party: v.party_name || v.account_name,
          inflow: v.voucher_type === 'RECEIPT' ? v.amount : 0,
          outflow: v.voucher_type === 'PAYMENT' ? v.amount : 0,
        })
      );

    return rows
      .filter((r) => !daybookDate || r.date === daybookDate)
      .filter(
        (r) =>
          !effectiveSearch ||
          r.ref.toLowerCase().includes(effectiveSearch) ||
          r.party.toLowerCase().includes(effectiveSearch) ||
          r.book.toLowerCase().includes(effectiveSearch)
      )
      .sort((a, b) => (a.date < b.date ? 1 : -1));
  }, [sales, purchases, salesReturns, purchaseReturns, vouchers, activeCompany.id, daybookDate, effectiveSearch]);

  // ---------------------------------------------------------
  // ACCOUNT STATEMENT VIEW
  // ---------------------------------------------------------
  if (filterMode === 'Account Statement') {
    const totalDebit = accountStatementRows.reduce((s, r) => s + r.debit, 0);
    const totalCredit = accountStatementRows.reduce((s, r) => s + r.credit, 0);
    const netBalance = totalDebit - totalCredit;

    return (
      <div className="space-y-4 w-full pb-6 font-sans text-slate-800 dark:text-zinc-100">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200 dark:border-indigo-500/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
              <Landmark className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900 dark:text-white">Account Statement</h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400">Select any Bank/Cash Account or Customer/Vendor ledger.</p>
            </div>
          </div>

          <div className="w-full sm:w-80">
            <CustomSelect
              value={selectedAccountKey}
              onChange={setSelectedAccountKey}
              options={accountOptions}
              placeholder="Select Account or Party"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-2xl bg-white dark:bg-[#0d121f] border border-[#d6e0ed] dark:border-zinc-800 px-4 py-3">
            <div className="text-[10px] font-mono uppercase text-slate-400 font-bold">Total Debit (In)</div>
            <div className="text-lg font-black font-mono text-emerald-600 dark:text-emerald-400 mt-0.5">{formatINR(totalDebit)}</div>
          </div>
          <div className="rounded-2xl bg-white dark:bg-[#0d121f] border border-[#d6e0ed] dark:border-zinc-800 px-4 py-3">
            <div className="text-[10px] font-mono uppercase text-slate-400 font-bold">Total Credit (Out)</div>
            <div className="text-lg font-black font-mono text-rose-600 dark:text-rose-400 mt-0.5">{formatINR(totalCredit)}</div>
          </div>
          <div className="rounded-2xl bg-white dark:bg-[#0d121f] border border-[#d6e0ed] dark:border-zinc-800 px-4 py-3">
            <div className="text-[10px] font-mono uppercase text-slate-400 font-bold">Net Period Movement</div>
            <div className="text-lg font-black font-mono text-[#06204c] dark:text-white mt-0.5">
              {formatINR(Math.abs(netBalance))} {netBalance >= 0 ? 'Dr' : 'Cr'}
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#0d121f] border border-[#d6e0ed] dark:border-zinc-800 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#f8fafc] dark:bg-zinc-900/60 text-slate-500 dark:text-zinc-400 text-[10px] font-mono uppercase border-b border-[#d6e0ed] dark:border-zinc-800">
                <tr>
                  <th className="py-3 px-4 font-semibold">Date</th>
                  <th className="py-3 px-4 font-semibold">Ref #</th>
                  <th className="py-3 px-4 font-semibold">Type</th>
                  <th className="py-3 px-4 font-semibold">Particulars</th>
                  <th className="py-3 px-4 font-semibold text-right">Debit (₹)</th>
                  <th className="py-3 px-4 font-semibold text-right">Credit (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/60">
                {accountStatementRows.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-slate-400">
                      No transactions found for the selected account.
                    </td>
                  </tr>
                ) : (
                  accountStatementRows.map((row, idx) => (
                    <tr key={`${row.ref}-${idx}`} className="hover:bg-[#f2f6fc] dark:hover:bg-zinc-800/30">
                      <td className="py-3 px-4 font-mono text-slate-500 dark:text-zinc-400">{row.date}</td>
                      <td className="py-3 px-4 font-mono font-bold text-indigo-600 dark:text-indigo-400">{row.ref}</td>
                      <td className="py-3 px-4">
                        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300">
                          {row.type}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-700 dark:text-zinc-200">{row.particulars}</td>
                      <td className="py-3 px-4 text-right font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                        {row.debit > 0 ? formatINR(row.debit) : '—'}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-semibold text-rose-600 dark:text-rose-400">
                        {row.credit > 0 ? formatINR(row.credit) : '—'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------
  // DAYBOOK VIEW
  // ---------------------------------------------------------
  if (filterMode === 'Daybook') {
    const totalInflow = daybookRows.reduce((s, r) => s + r.inflow, 0);
    const totalOutflow = daybookRows.reduce((s, r) => s + r.outflow, 0);

    return (
      <div className="space-y-4 w-full pb-6 font-sans text-slate-800 dark:text-zinc-100">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-500/30 flex items-center justify-center text-amber-600 dark:text-amber-400">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900 dark:text-white">Daybook</h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400">Daily chronological register of Sales, Purchases, Returns &amp; Vouchers.</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="date"
              value={daybookDate}
              onChange={(e) => setDaybookDate(e.target.value)}
              className="h-9 px-3 rounded-full bg-white dark:bg-[#0d121f] border border-[#d6e0ed] dark:border-zinc-700 text-xs font-mono text-slate-800 dark:text-white"
            />
            {daybookDate && (
              <button
                type="button"
                onClick={() => setDaybookDate('')}
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
              >
                All Dates
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-2xl bg-white dark:bg-[#0d121f] border border-[#d6e0ed] dark:border-zinc-800 px-4 py-3">
            <div className="text-[10px] font-mono uppercase text-slate-400 font-bold">Total Entries</div>
            <div className="text-lg font-black font-mono text-[#06204c] dark:text-white mt-0.5">{daybookRows.length}</div>
          </div>
          <div className="rounded-2xl bg-white dark:bg-[#0d121f] border border-[#d6e0ed] dark:border-zinc-800 px-4 py-3">
            <div className="text-[10px] font-mono uppercase text-slate-400 font-bold">Total Inflow / Sales</div>
            <div className="text-lg font-black font-mono text-emerald-600 dark:text-emerald-400 mt-0.5">{formatINR(totalInflow)}</div>
          </div>
          <div className="rounded-2xl bg-white dark:bg-[#0d121f] border border-[#d6e0ed] dark:border-zinc-800 px-4 py-3">
            <div className="text-[10px] font-mono uppercase text-slate-400 font-bold">Total Outflow / Purchases</div>
            <div className="text-lg font-black font-mono text-rose-600 dark:text-rose-400 mt-0.5">{formatINR(totalOutflow)}</div>
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#0d121f] border border-[#d6e0ed] dark:border-zinc-800 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#f8fafc] dark:bg-zinc-900/60 text-slate-500 dark:text-zinc-400 text-[10px] font-mono uppercase border-b border-[#d6e0ed] dark:border-zinc-800">
                <tr>
                  <th className="py-3 px-4 font-semibold">Date</th>
                  <th className="py-3 px-4 font-semibold">Voucher / Bill #</th>
                  <th className="py-3 px-4 font-semibold">Book</th>
                  <th className="py-3 px-4 font-semibold">Party / Account</th>
                  <th className="py-3 px-4 font-semibold text-right">Inflow (₹)</th>
                  <th className="py-3 px-4 font-semibold text-right">Outflow (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/60">
                {daybookRows.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-slate-400">
                      No daybook entries found{daybookDate ? ` for ${daybookDate}` : ''}.
                    </td>
                  </tr>
                ) : (
                  daybookRows.map((row, idx) => (
                    <tr key={`${row.ref}-${idx}`} className="hover:bg-[#f2f6fc] dark:hover:bg-zinc-800/30">
                      <td className="py-3 px-4 font-mono text-slate-500 dark:text-zinc-400">{row.date}</td>
                      <td className="py-3 px-4 font-mono font-bold text-blue-600 dark:text-blue-400">{row.ref}</td>
                      <td className="py-3 px-4">
                        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/30">
                          {row.book}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-800 dark:text-zinc-200">{row.party}</td>
                      <td className="py-3 px-4 text-right font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                        {row.inflow > 0 ? formatINR(row.inflow) : '—'}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-semibold text-rose-600 dark:text-rose-400">
                        {row.outflow > 0 ? formatINR(row.outflow) : '—'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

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
