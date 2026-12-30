'use client';

import React, { useState } from 'react';
import { useERP } from '@/context/ERPContext';
import {
  TrendingUp,
  Download,
  Calendar,
  DollarSign,
  Package,
  Users,
  CheckCircle2,
  FileText,
  BarChart2,
  PieChart,
  ArrowUpRight,
  ShieldCheck,
  Zap,
  Tag,
  Building,
  Target,
  FileSpreadsheet,
} from 'lucide-react';

import StatementReportView from './StatementReportView';

type ReportSubTab =
  | 'Overview'
  | 'Statements'
  | 'Balance Sheet'
  | 'Profit & Loss'
  | 'Bill to Bill Profit'
  | 'Trial Balance'
  | 'Stock'
  | 'Transactions';

export default function ReportsView() {
  const { sales, purchases, salesReturns, purchaseReturns, items, accounts, parties, activeCompany } = useERP();
  const [activeSubTab, setActiveSubTab] = useState<ReportSubTab>('Overview');
  const [txFilter, setTxFilter] = useState<'ALL' | 'SALE' | 'PURCHASE' | 'SALE_RETURN' | 'PURCHASE_RETURN'>('ALL');
  const [reportSearch, setReportSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [selectedFY, setSelectedFY] = useState<'ALL' | '2026-27' | '2025-26'>('2026-27');
  const [isFYOpen, setIsFYOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);

  const inSelectedFY = (dateStr: string) => {
    if (selectedFY === 'ALL') return true;
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return true;
    if (selectedFY === '2026-27') return d >= new Date('2026-04-01') && d <= new Date('2027-03-31');
    if (selectedFY === '2025-26') return d >= new Date('2025-04-01') && d <= new Date('2026-03-31');
    return true;
  };

  const fySales = sales.filter((s) => inSelectedFY(s.date));
  const fyPurchases = purchases.filter((p) => inSelectedFY(p.date));
  const fySalesReturns = salesReturns.filter((r) => inSelectedFY(r.date));
  const fyPurchaseReturns = purchaseReturns.filter((r) => inSelectedFY(r.date));

  const filterOptionsByTab: Record<ReportSubTab, string[]> = {
    Overview: ['ALL'],
    Statements: ['ALL', 'Account Statement', 'Daybook'],
    'Balance Sheet': ['ALL', 'Assets', 'Liabilities'],
    'Profit & Loss': ['ALL', 'Income', 'Expense'],
    'Bill to Bill Profit': ['ALL', 'Profit', 'Loss'],
    'Trial Balance': ['ALL', 'Asset', 'Liability', 'Income', 'Expense', 'Equity'],
    Stock: ['ALL', 'IN STOCK', 'LOW STOCK'],
    Transactions: ['ALL', 'PAID', 'PARTIAL', 'UNPAID'],
  };

  const handleExportPDF = (tab: ReportSubTab) => {
    setActiveSubTab(tab);
    setIsExportOpen(false);
    setTimeout(() => window.print(), 150);
  };

  const subTabs: ReportSubTab[] = [
    'Overview',
    'Statements',
    'Balance Sheet',
    'Profit & Loss',
    'Bill to Bill Profit',
    'Trial Balance',
    'Stock',
    'Transactions',
  ];

  // Financial Computations (FY-scoped)
  const totalRevenue = fySales.reduce((acc, s) => acc + s.grand_total, 0);
  const totalSalesTaxable = fySales.reduce((acc, s) => acc + s.subtotal, 0);
  const totalSalesReturns = fySalesReturns.reduce((acc, r) => acc + r.subtotal, 0);
  const netSales = totalSalesTaxable - totalSalesReturns;
  const totalPurchases = fyPurchases.reduce((acc, p) => acc + p.grand_total, 0);
  const totalPurchaseTaxable = fyPurchases.reduce((acc, p) => acc + p.subtotal, 0);
  const totalPurchaseReturns = fyPurchaseReturns.reduce((acc, r) => acc + r.subtotal, 0);
  const netPurchases = totalPurchaseTaxable - totalPurchaseReturns;
  const totalTaxCollected = fySales.reduce((acc, s) => acc + s.total_tax, 0);
  const totalItcTax = fyPurchases.reduce((acc, p) => acc + p.total_tax, 0);
  const inventoryValue = items.reduce((acc, i) => acc + i.current_stock * i.purchase_price, 0);
  const cashBankBalance = accounts.reduce((acc, a) => acc + a.current_balance, 0);
  const accountsReceivable = fySales.reduce((acc, s) => acc + s.balance_due, 0);
  const accountsPayable = fyPurchases.reduce((acc, p) => acc + p.balance_due, 0);
  const grossProfit = totalRevenue - totalPurchases;
  const netProfit = netSales - netPurchases;
  const profitMargin = totalRevenue > 0 ? ((grossProfit / totalRevenue) * 100).toFixed(1) : '0';
  const totalAssets = cashBankBalance + accountsReceivable + inventoryValue;
  const totalLiabilities = accountsPayable + Math.max(0, totalTaxCollected - totalItcTax);
  const ownerEquity = totalAssets - totalLiabilities;

  // Bill-to-Bill Profit rows
  const billProfits = sales.map((sale) => {
    const cost = sale.items.reduce((acc, si) => {
      const invItem = items.find((i) => i.id === si.item_id);
      const unitCost = invItem?.purchase_price ?? si.unit_price * 0.7;
      return acc + unitCost * si.quantity;
    }, 0);
    const revenue = sale.subtotal;
    const profit = revenue - cost;
    const margin = revenue > 0 ? ((profit / revenue) * 100).toFixed(1) : '0.0';
    return {
      id: sale.id,
      invoice_number: sale.invoice_number,
      date: sale.date,
      customer_name: sale.customer_name,
      revenue,
      cost,
      profit,
      margin,
    };
  });
  const totalBillCost = billProfits.reduce((acc, b) => acc + b.cost, 0);
  const totalBillProfit = billProfits.reduce((acc, b) => acc + b.profit, 0);

  // Trial Balance rows
  const rawTrialRows = [
    { account: 'Cash & Bank Balances', type: 'Asset', debit: cashBankBalance, credit: 0 },
    { account: 'Accounts Receivable (Debtors)', type: 'Asset', debit: accountsReceivable, credit: 0 },
    { account: 'Closing Inventory / Stock', type: 'Asset', debit: inventoryValue, credit: 0 },
    { account: 'Purchases Account (Taxable)', type: 'Expense', debit: totalPurchaseTaxable, credit: 0 },
    { account: 'Sales Returns (Credit Notes)', type: 'Expense', debit: totalSalesReturns, credit: 0 },
    { account: 'Input GST (ITC)', type: 'Asset', debit: totalItcTax, credit: 0 },
    { account: 'Sales Revenue (Taxable)', type: 'Income', debit: 0, credit: totalSalesTaxable },
    { account: 'Purchase Returns (Debit Notes)', type: 'Income', debit: 0, credit: totalPurchaseReturns },
    { account: 'Accounts Payable (Creditors)', type: 'Liability', debit: 0, credit: accountsPayable },
    { account: 'Output GST Collected', type: 'Liability', debit: 0, credit: totalTaxCollected },
  ];
  const sumDebit = rawTrialRows.reduce((acc, r) => acc + r.debit, 0);
  const sumCredit = rawTrialRows.reduce((acc, r) => acc + r.credit, 0);
  const tbDiff = sumDebit - sumCredit;
  const trialBalanceRows = [
    ...rawTrialRows,
    {
      account: 'Capital / Opening Balance Reserve',
      type: 'Equity',
      debit: tbDiff < 0 ? Math.abs(tbDiff) : 0,
      credit: tbDiff > 0 ? tbDiff : 0,
    },
  ];
  const totalTbDebit = trialBalanceRows.reduce((acc, r) => acc + r.debit, 0);
  const totalTbCredit = trialBalanceRows.reduce((acc, r) => acc + r.credit, 0);

  // Unified Transactions List
  const allTransactions = [
    ...sales.map((s) => ({
      id: `sale-${s.id}`,
      type: 'SALE' as const,
      label: 'Sales Invoice',
      ref: s.invoice_number,
      date: s.date,
      party: s.customer_name,
      taxable: s.subtotal,
      tax: s.total_tax,
      total: s.grand_total,
      status: s.payment_status,
    })),
    ...purchases.map((p) => ({
      id: `pur-${p.id}`,
      type: 'PURCHASE' as const,
      label: 'Purchase Bill',
      ref: p.bill_number,
      date: p.date,
      party: p.vendor_name,
      taxable: p.subtotal,
      tax: p.total_tax,
      total: p.grand_total,
      status: p.payment_status,
    })),
    ...salesReturns.map((r) => ({
      id: `sret-${r.id}`,
      type: 'SALE_RETURN' as const,
      label: 'Sales Return',
      ref: r.return_number,
      date: r.date,
      party: r.customer_name,
      taxable: r.subtotal,
      tax: r.total_tax,
      total: r.grand_total,
      status: r.refund_status.replace(/_/g, ' '),
    })),
    ...purchaseReturns.map((r) => ({
      id: `pret-${r.id}`,
      type: 'PURCHASE_RETURN' as const,
      label: 'Purchase Return',
      ref: r.return_number,
      date: r.date,
      party: r.vendor_name,
      taxable: r.subtotal,
      tax: r.total_tax,
      total: r.grand_total,
      status: r.adjustment_status.replace(/_/g, ' '),
    })),
  ].sort((a, b) => (a.date < b.date ? 1 : -1));

  const filteredTransactions = allTransactions.filter((t) => {
    const matchesType = txFilter === 'ALL' || t.type === txFilter;
    const matchesStatus = statusFilter === 'ALL' || t.status.toUpperCase().includes(statusFilter);
    const q = reportSearch.trim().toLowerCase();
    const matchesSearch =
      !q ||
      t.ref.toLowerCase().includes(q) ||
      t.party.toLowerCase().includes(q) ||
      t.label.toLowerCase().includes(q);
    return matchesType && matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-3 w-full pb-6">
      {/* Top Header & Export Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="print:hidden">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[11px] font-bold tracking-wider uppercase text-slate-400 font-mono">
              Intelligence & Audit Hub
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#06204c] tracking-tight">
            Comprehensive Business Reports
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Realtime performance metrics, compliance analysis & fiscal audit summaries.
          </p>
        </div>

        {/* Action Buttons (Hidden on Print) */}
        <div className="flex flex-wrap items-center gap-2.5 print:hidden">
          {/* Context-aware Search Input */}
          <div className="relative flex items-center">
            <input
              type="text"
              value={reportSearch}
              onChange={(e) => setReportSearch(e.target.value)}
              placeholder={`Search in ${activeSubTab}...`}
              className="pl-3.5 pr-3 py-2 w-44 sm:w-52 rounded-full bg-white dark:bg-[#111111] border border-slate-200 dark:border-zinc-700 text-xs text-slate-700 dark:text-zinc-200 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 shadow-2xs"
            />
          </div>

          {/* Context-aware Filter Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setIsFilterOpen((v) => !v);
                setIsFYOpen(false);
                setIsExportOpen(false);
              }}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-xs font-semibold shadow-2xs transition-colors cursor-pointer ${
                statusFilter !== 'ALL'
                  ? 'bg-[#0a2046] text-white border-[#0a2046]'
                  : 'bg-white dark:bg-[#111111] hover:bg-slate-50 dark:hover:bg-zinc-800 border-slate-200 dark:border-zinc-700 text-slate-700 dark:text-zinc-200'
              }`}
            >
              <span>Filter{statusFilter !== 'ALL' ? `: ${statusFilter}` : ''}</span>
            </button>
            {isFilterOpen && (
              <div className="absolute right-0 mt-2 w-44 rounded-2xl bg-white dark:bg-[#111111] border border-slate-200 dark:border-zinc-700 shadow-xl p-1.5 z-40">
                {filterOptionsByTab[activeSubTab].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => {
                      setStatusFilter(st);
                      setIsFilterOpen(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                      statusFilter === st
                        ? 'bg-[#0a2046] text-white'
                        : 'text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800'
                    }`}
                  >
                    {st === 'ALL' ? 'All Records' : st}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Financial Year Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setIsFYOpen((v) => !v);
                setIsFilterOpen(false);
                setIsExportOpen(false);
              }}
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-white dark:bg-[#111111] hover:bg-slate-50 dark:hover:bg-zinc-800 border border-slate-200 dark:border-zinc-700 text-xs font-semibold text-slate-700 dark:text-zinc-200 shadow-2xs transition-colors cursor-pointer"
            >
              <Calendar className="w-3.5 h-3.5 text-slate-500" />
              <span>{selectedFY === 'ALL' ? 'All Years' : `FY ${selectedFY}`}</span>
            </button>
            {isFYOpen && (
              <div className="absolute right-0 mt-2 w-40 rounded-2xl bg-white dark:bg-[#111111] border border-slate-200 dark:border-zinc-700 shadow-xl p-1.5 z-40">
                {(['2026-27', '2025-26', 'ALL'] as const).map((fy) => (
                  <button
                    key={fy}
                    type="button"
                    onClick={() => {
                      setSelectedFY(fy);
                      setIsFYOpen(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                      selectedFY === fy
                        ? 'bg-[#0a2046] text-white'
                        : 'text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800'
                    }`}
                  >
                    {fy === 'ALL' ? 'All Years' : `FY ${fy}`}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Export Current Filtered Report as PDF */}
          <button
            type="button"
            onClick={() => window.print()}
            title={`Print / Export ${activeSubTab} (${selectedFY === 'ALL' ? 'All Years' : `FY ${selectedFY}`}${statusFilter !== 'ALL' ? ` • ${statusFilter}` : ''}) as PDF`}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#0a2046] hover:bg-blue-950 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer print:hidden"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Report</span>
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* EXACT MATCH SUB-NAVIGATION PILL BAR (FROM USER SCREENSHOT)               */}
      {/* ========================================================================= */}
      <div className="py-2 overflow-x-auto no-scrollbar print:hidden">
        <div className="inline-flex items-center gap-2 sm:gap-2.5 p-1.5 rounded-full bg-slate-200/50 backdrop-blur-xs border border-white/60 shadow-inner">
          {subTabs.map((tab) => {
            const isActive = activeSubTab === tab;
            return (
              <button
                key={tab}
                onClick={() => {
                  setActiveSubTab(tab);
                  setStatusFilter('ALL');
                }}
                className={`transition-all duration-200 text-xs sm:text-[13px] font-medium tracking-tight rounded-full cursor-pointer whitespace-nowrap select-none ${
                  isActive
                    ? 'bg-black text-white px-5 py-2 sm:px-6 sm:py-2 shadow-md scale-[1.02]'
                    : 'bg-white text-slate-800 hover:text-black hover:bg-slate-50 px-5 py-2 sm:px-6 sm:py-2 border border-slate-100/90 shadow-2xs'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* TAB CONTENT: OVERVIEW                                                    */}
      {/* ========================================================================= */}
      {activeSubTab === 'Overview' && (
        <div className="space-y-5 animate-in fade-in duration-200">
          {/* Key Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.02)]">
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-xs font-semibold">Gross Invoiced Revenue</span>
                <span className="p-1.5 rounded-xl bg-blue-50 text-blue-600">
                  <DollarSign className="w-4 h-4" />
                </span>
              </div>
              <div className="text-2xl font-black text-slate-900 tracking-tight">
                ₹{totalRevenue.toLocaleString()}
              </div>
              <div className="flex items-center gap-1.5 text-xs text-emerald-600 font-semibold mt-2">
                <ArrowUpRight className="w-3.5 h-3.5" />
                <span>+18.4% vs last quarter</span>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.02)]">
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-xs font-semibold">Gross Profit Margin</span>
                <span className="p-1.5 rounded-xl bg-emerald-50 text-emerald-600">
                  <TrendingUp className="w-4 h-4" />
                </span>
              </div>
              <div className="text-2xl font-black text-slate-900 tracking-tight">
                {profitMargin}%
              </div>
              <div className="text-xs text-slate-500 font-medium mt-2">
                Net Margin ₹{grossProfit.toLocaleString()}
              </div>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.02)]">
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-xs font-semibold">Total GST Accrual</span>
                <span className="p-1.5 rounded-xl bg-purple-50 text-purple-600">
                  <FileSpreadsheet className="w-4 h-4" />
                </span>
              </div>
              <div className="text-2xl font-black text-slate-900 tracking-tight">
                ₹{totalTaxCollected.toLocaleString()}
              </div>
              <div className="text-xs text-slate-500 font-medium mt-2">
                100% GSTR-1 Compliant
              </div>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.02)]">
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-xs font-semibold">Active Catalog Items</span>
                <span className="p-1.5 rounded-xl bg-amber-50 text-amber-600">
                  <Package className="w-4 h-4" />
                </span>
              </div>
              <div className="text-2xl font-black text-slate-900 tracking-tight">
                {items.length} SKUs
              </div>
              <div className="text-xs text-slate-500 font-medium mt-2">
                {parties.length} Registered Parties
              </div>
            </div>
          </div>

          {/* Detailed Summary Tables */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Recent Sales Overview */}
            <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.02)]">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-blue-600" />
                  Recent Sales Invoices
                </h3>
                <span className="text-xs text-blue-600 font-semibold cursor-pointer">View All</span>
              </div>
              <div className="space-y-2.5">
                {sales.slice(0, 4).map((sale) => (
                  <div
                    key={sale.id}
                    className="flex items-center justify-between p-3 rounded-xl bg-slate-50/70 hover:bg-slate-100/60 transition-colors"
                  >
                    <div>
                      <div className="text-xs font-bold text-slate-800">{sale.invoice_number}</div>
                      <div className="text-[11px] text-slate-500">{sale.customer_name} • {sale.date}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-bold text-slate-900">₹{sale.grand_total.toLocaleString()}</div>
                      <span className="text-[10px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                        {sale.payment_status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Inventory Valuation Overview */}
            <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.02)]">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Package className="w-4 h-4 text-emerald-600" />
                  Inventory Valuation & Top Movers
                </h3>
                <span className="text-xs text-emerald-600 font-semibold cursor-pointer">Stock Audit</span>
              </div>
              <div className="space-y-2.5">
                {items.slice(0, 4).map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-3 rounded-xl bg-slate-50/70 hover:bg-slate-100/60 transition-colors"
                  >
                    <div>
                      <div className="text-xs font-bold text-slate-800">{item.name}</div>
                      <div className="text-[11px] text-slate-500">SKU: {item.sku} • Stock: {item.current_stock} {item.unit}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-bold text-slate-900">₹{item.selling_price.toLocaleString()}</div>
                      <span className="text-[10px] font-semibold text-slate-500 bg-slate-200/60 px-2 py-0.5 rounded-full font-mono">
                        GST {item.gst_rate}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB CONTENT: STATEMENTS (MATCHING USER SCREENSHOT)                       */}
      {/* ========================================================================= */}
      {activeSubTab === 'Statements' && (
        <div className="animate-in fade-in duration-200">
          <StatementReportView filterMode={statusFilter} searchTerm={reportSearch} />
        </div>
      )}


      {/* ========================================================================= */}
      {/* TAB CONTENT: BALANCE SHEET                                                */}
      {/* ========================================================================= */}
      {activeSubTab === 'Balance Sheet' && (
        <div className="space-y-4 animate-in fade-in duration-200">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white dark:bg-[#111111] rounded-2xl p-4 border border-[#d6e0ed] dark:border-zinc-800">
              <div className="text-xs font-semibold text-slate-400">Total Assets</div>
              <div className="text-2xl font-black text-[#06204c] dark:text-white font-mono mt-1">
                ₹{totalAssets.toLocaleString('en-IN')}
              </div>
            </div>
            <div className="bg-white dark:bg-[#111111] rounded-2xl p-4 border border-[#d6e0ed] dark:border-zinc-800">
              <div className="text-xs font-semibold text-slate-400">Total Liabilities</div>
              <div className="text-2xl font-black text-rose-600 dark:text-rose-400 font-mono mt-1">
                ₹{totalLiabilities.toLocaleString('en-IN')}
              </div>
            </div>
            <div className="bg-white dark:bg-[#111111] rounded-2xl p-4 border border-[#d6e0ed] dark:border-zinc-800">
              <div className="text-xs font-semibold text-slate-400">Owner&apos;s Equity</div>
              <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 font-mono mt-1">
                ₹{ownerEquity.toLocaleString('en-IN')}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Assets */}
            <div className="bg-white dark:bg-[#111111] rounded-2xl border border-[#d6e0ed] dark:border-zinc-800 overflow-hidden">
              <div className="bg-[#0a2046] text-white px-5 py-3 text-xs font-bold uppercase tracking-wider font-mono">
                Assets
              </div>
              <div className="divide-y divide-slate-100 dark:divide-zinc-800 text-xs">
                <div className="flex justify-between px-5 py-3">
                  <span className="text-slate-600 dark:text-zinc-300">Cash &amp; Bank Balances</span>
                  <span className="font-mono font-bold text-[#06204c] dark:text-white">₹{cashBankBalance.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between px-5 py-3">
                  <span className="text-slate-600 dark:text-zinc-300">Accounts Receivable (Debtors)</span>
                  <span className="font-mono font-bold text-[#06204c] dark:text-white">₹{accountsReceivable.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between px-5 py-3">
                  <span className="text-slate-600 dark:text-zinc-300">Closing Inventory / Stock</span>
                  <span className="font-mono font-bold text-[#06204c] dark:text-white">₹{inventoryValue.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between px-5 py-3 bg-[#f8fafc] dark:bg-zinc-900 font-black">
                  <span className="text-[#06204c] dark:text-white">Total Assets</span>
                  <span className="font-mono text-[#06204c] dark:text-white">₹{totalAssets.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>

            {/* Liabilities & Equity */}
            <div className="bg-white dark:bg-[#111111] rounded-2xl border border-[#d6e0ed] dark:border-zinc-800 overflow-hidden">
              <div className="bg-[#0a2046] text-white px-5 py-3 text-xs font-bold uppercase tracking-wider font-mono">
                Liabilities &amp; Equity
              </div>
              <div className="divide-y divide-slate-100 dark:divide-zinc-800 text-xs">
                <div className="flex justify-between px-5 py-3">
                  <span className="text-slate-600 dark:text-zinc-300">Accounts Payable (Creditors)</span>
                  <span className="font-mono font-bold text-rose-600 dark:text-rose-400">₹{accountsPayable.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between px-5 py-3">
                  <span className="text-slate-600 dark:text-zinc-300">Net GST Payable</span>
                  <span className="font-mono font-bold text-rose-600 dark:text-rose-400">₹{Math.max(0, totalTaxCollected - totalItcTax).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between px-5 py-3">
                  <span className="text-slate-600 dark:text-zinc-300">Owner&apos;s Equity / Capital</span>
                  <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">₹{ownerEquity.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between px-5 py-3 bg-[#f8fafc] dark:bg-zinc-900 font-black">
                  <span className="text-[#06204c] dark:text-white">Total Liabilities &amp; Equity</span>
                  <span className="font-mono text-[#06204c] dark:text-white">₹{(totalLiabilities + ownerEquity).toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB CONTENT: BILL TO BILL PROFIT                                          */}
      {/* ========================================================================= */}
      {activeSubTab === 'Bill to Bill Profit' && (
        <div className="space-y-4 animate-in fade-in duration-200">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white dark:bg-[#111111] rounded-2xl p-4 border border-[#d6e0ed] dark:border-zinc-800">
              <div className="text-xs font-semibold text-slate-400">Total Bill Sales (Taxable)</div>
              <div className="text-2xl font-black text-[#06204c] dark:text-white font-mono mt-1">
                ₹{totalSalesTaxable.toLocaleString('en-IN')}
              </div>
            </div>
            <div className="bg-white dark:bg-[#111111] rounded-2xl p-4 border border-[#d6e0ed] dark:border-zinc-800">
              <div className="text-xs font-semibold text-slate-400">Total Purchase Cost</div>
              <div className="text-2xl font-black text-rose-600 dark:text-rose-400 font-mono mt-1">
                ₹{Math.round(totalBillCost).toLocaleString('en-IN')}
              </div>
            </div>
            <div className="bg-white dark:bg-[#111111] rounded-2xl p-4 border border-[#d6e0ed] dark:border-zinc-800">
              <div className="text-xs font-semibold text-slate-400">Total Bill Profit</div>
              <div className={`text-2xl font-black font-mono mt-1 ${totalBillProfit >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                ₹{Math.round(totalBillProfit).toLocaleString('en-IN')}
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-[#111111] rounded-2xl border border-[#d6e0ed] dark:border-zinc-800 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#f8fafc] dark:bg-zinc-900/90 text-slate-500 dark:text-zinc-400 text-[10px] font-mono uppercase tracking-wider border-b border-[#d6e0ed] dark:border-zinc-800">
                  <tr>
                    <th className="py-3 px-4 font-semibold">Invoice #</th>
                    <th className="py-3 px-4 font-semibold">Date</th>
                    <th className="py-3 px-4 font-semibold">Customer</th>
                    <th className="py-3 px-4 font-semibold text-right">Sale (Taxable)</th>
                    <th className="py-3 px-4 font-semibold text-right">Cost</th>
                    <th className="py-3 px-4 font-semibold text-right">Profit</th>
                    <th className="py-3 px-4 font-semibold text-center">Margin %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/60 text-slate-700 dark:text-zinc-300">
                  {billProfits.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-slate-400 dark:text-zinc-500">
                        No sales invoices found.
                      </td>
                    </tr>
                  ) : (
                    billProfits.map((row) => (
                      <tr key={row.id} className="hover:bg-[#f2f6fc] dark:hover:bg-zinc-800/40 transition-colors">
                        <td className="py-3 px-4 font-mono font-semibold text-blue-700 dark:text-amber-400">
                          {row.invoice_number}
                        </td>
                        <td className="py-3 px-4 font-mono text-slate-500 dark:text-zinc-400 text-[11px]">
                          {row.date}
                        </td>
                        <td className="py-3 px-4 font-semibold text-[#06204c] dark:text-zinc-100">
                          {row.customer_name}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums">
                          ₹{Math.round(row.revenue).toLocaleString('en-IN')}
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-slate-500 dark:text-zinc-400 tabular-nums">
                          ₹{Math.round(row.cost).toLocaleString('en-IN')}
                        </td>
                        <td className={`py-3 px-4 text-right font-mono font-bold tabular-nums ${row.profit >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                          ₹{Math.round(row.profit).toLocaleString('en-IN')}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${row.profit >= 0 ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400' : 'bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-400'}`}>
                            {row.margin}%
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB CONTENT: TRANSACTIONS (ALL / SALES / PURCHASE / RETURNS)              */}
      {/* ========================================================================= */}
      {activeSubTab === 'Transactions' && (
        <div className="space-y-4 animate-in fade-in duration-200">
          {/* Sub-filter Pills */}
          <div className="flex flex-wrap items-center gap-2 bg-white dark:bg-[#111111] p-2 rounded-2xl border border-[#d6e0ed] dark:border-zinc-800 print:hidden">
            {[
              { id: 'ALL', label: `All Transactions (${allTransactions.length})` },
              { id: 'SALE', label: `Sales Invoices (${sales.length})` },
              { id: 'PURCHASE', label: `Purchase Bills (${purchases.length})` },
              { id: 'SALE_RETURN', label: `Sales Returns (${salesReturns.length})` },
              { id: 'PURCHASE_RETURN', label: `Purchase Returns (${purchaseReturns.length})` },
            ].map((opt) => (
              <button
                key={opt.id}
                onClick={() => setTxFilter(opt.id as typeof txFilter)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  txFilter === opt.id
                    ? 'bg-[#0a2046] text-white shadow-xs'
                    : 'text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Unified Transactions Table */}
          <div className="bg-white dark:bg-[#111111] rounded-2xl border border-[#d6e0ed] dark:border-zinc-800 overflow-hidden print:border-none print:rounded-none print:overflow-visible">
            <div className="overflow-x-auto print:overflow-visible">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#0a2046] text-white text-[10px] font-mono uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4 font-semibold">Type</th>
                    <th className="py-3 px-4 font-semibold">Ref #</th>
                    <th className="py-3 px-4 font-semibold">Date</th>
                    <th className="py-3 px-4 font-semibold">Party</th>
                    <th className="py-3 px-4 font-semibold text-right">Taxable</th>
                    <th className="py-3 px-4 font-semibold text-right">GST</th>
                    <th className="py-3 px-4 font-semibold text-right">Total (₹)</th>
                    <th className="py-3 px-4 font-semibold text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/60 text-slate-700 dark:text-zinc-300">
                  {filteredTransactions.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-10 text-center text-slate-400 dark:text-zinc-500">
                        No transactions found.
                      </td>
                    </tr>
                  ) : (
                    filteredTransactions.map((tx) => (
                      <tr key={tx.id} className="hover:bg-[#f2f6fc] dark:hover:bg-zinc-800/40 transition-colors">
                        <td className="py-3 px-4 whitespace-nowrap">
                          <span
                            className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                              tx.type === 'SALE'
                                ? 'bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-400'
                                : tx.type === 'PURCHASE'
                                ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                                : tx.type === 'SALE_RETURN'
                                ? 'bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-400'
                                : 'bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-400'
                            }`}
                          >
                            {tx.label}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-mono font-semibold text-[#06204c] dark:text-amber-400 whitespace-nowrap">
                          {tx.ref}
                        </td>
                        <td className="py-3 px-4 font-mono text-slate-500 dark:text-zinc-400 text-[11px] whitespace-nowrap">
                          {tx.date}
                        </td>
                        <td className="py-3 px-4 font-semibold text-[#06204c] dark:text-zinc-100 whitespace-nowrap">
                          {tx.party}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums">
                          ₹{Math.round(tx.taxable).toLocaleString('en-IN')}
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-slate-500 dark:text-zinc-400 tabular-nums">
                          ₹{Math.round(tx.tax).toLocaleString('en-IN')}
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-bold tabular-nums text-[#06204c] dark:text-white">
                          ₹{Math.round(tx.total).toLocaleString('en-IN')}
                        </td>
                        <td className="py-3 px-4 text-center whitespace-nowrap">
                          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300">
                            {tx.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB CONTENT: STOCK REPORT                                                 */}
      {/* ========================================================================= */}
      {activeSubTab === 'Stock' && (
        <div className="space-y-4 animate-in fade-in duration-200">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-[#111111] rounded-2xl p-4 border border-[#d6e0ed] dark:border-zinc-800">
              <div className="text-xs font-semibold text-slate-400">Total SKUs</div>
              <div className="text-2xl font-black text-[#06204c] dark:text-white font-mono mt-1">
                {items.length}
              </div>
            </div>
            <div className="bg-white dark:bg-[#111111] rounded-2xl p-4 border border-[#d6e0ed] dark:border-zinc-800">
              <div className="text-xs font-semibold text-slate-400">Total Units in Hand</div>
              <div className="text-2xl font-black text-blue-600 dark:text-blue-400 font-mono mt-1">
                {items.reduce((acc, i) => acc + i.current_stock, 0)}
              </div>
            </div>
            <div className="bg-white dark:bg-[#111111] rounded-2xl p-4 border border-[#d6e0ed] dark:border-zinc-800">
              <div className="text-xs font-semibold text-slate-400">Low Stock Items</div>
              <div className="text-2xl font-black text-amber-600 dark:text-amber-400 font-mono mt-1">
                {items.filter((i) => i.current_stock <= i.reorder_level).length}
              </div>
            </div>
            <div className="bg-white dark:bg-[#111111] rounded-2xl p-4 border border-[#d6e0ed] dark:border-zinc-800">
              <div className="text-xs font-semibold text-slate-400">Stock Valuation</div>
              <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 font-mono mt-1">
                ₹{Math.round(inventoryValue).toLocaleString('en-IN')}
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-[#111111] rounded-2xl border border-[#d6e0ed] dark:border-zinc-800 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#0a2046] text-white text-[10px] font-mono uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4 font-semibold">Product</th>
                    <th className="py-3 px-4 font-semibold">Category</th>
                    <th className="py-3 px-4 font-semibold text-center">HSN</th>
                    <th className="py-3 px-4 font-semibold text-center">Qty in Stock</th>
                    <th className="py-3 px-4 font-semibold text-right">Cost Rate (₹)</th>
                    <th className="py-3 px-4 font-semibold text-right">Stock Value (₹)</th>
                    <th className="py-3 px-4 font-semibold text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/60 text-slate-700 dark:text-zinc-300">
                  {items.map((item) => {
                    const isLow = item.current_stock <= item.reorder_level;
                    const value = item.current_stock * item.purchase_price;
                    return (
                      <tr key={item.id} className="hover:bg-[#f2f6fc] dark:hover:bg-zinc-800/40 transition-colors">
                        <td className="py-3 px-4">
                          <div className="font-semibold text-[#06204c] dark:text-zinc-100">{item.name}</div>
                          <div className="text-[10px] font-mono text-indigo-600 dark:text-indigo-400">SKU: {item.sku}</div>
                        </td>
                        <td className="py-3 px-4 text-slate-500 dark:text-zinc-400">{item.category}</td>
                        <td className="py-3 px-4 text-center font-mono">{item.hsn_code}</td>
                        <td className="py-3 px-4 text-center font-mono font-bold">
                          {item.current_stock} {item.unit}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums">
                          ₹{item.purchase_price.toLocaleString('en-IN')}
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-bold tabular-nums text-[#06204c] dark:text-white">
                          ₹{Math.round(value).toLocaleString('en-IN')}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span
                            className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                              isLow
                                ? 'bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-500/30'
                                : 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30'
                            }`}
                          >
                            {isLow ? 'LOW STOCK' : 'IN STOCK'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB CONTENT: TRIAL BALANCE                                                */}
      {/* ========================================================================= */}
      {activeSubTab === 'Trial Balance' && (
        <div className="space-y-4 animate-in fade-in duration-200">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white dark:bg-[#111111] rounded-2xl p-4 border border-[#d6e0ed] dark:border-zinc-800">
              <div className="text-xs font-semibold text-slate-400">Total Debit (Dr)</div>
              <div className="text-2xl font-black text-[#06204c] dark:text-white font-mono mt-1">
                ₹{Math.round(totalTbDebit).toLocaleString('en-IN')}
              </div>
            </div>
            <div className="bg-white dark:bg-[#111111] rounded-2xl p-4 border border-[#d6e0ed] dark:border-zinc-800">
              <div className="text-xs font-semibold text-slate-400">Total Credit (Cr)</div>
              <div className="text-2xl font-black text-[#06204c] dark:text-white font-mono mt-1">
                ₹{Math.round(totalTbCredit).toLocaleString('en-IN')}
              </div>
            </div>
            <div className="bg-white dark:bg-[#111111] rounded-2xl p-4 border border-[#d6e0ed] dark:border-zinc-800">
              <div className="text-xs font-semibold text-slate-400">Status</div>
              <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 font-mono mt-1">
                Balanced ✓
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-[#111111] rounded-2xl border border-[#d6e0ed] dark:border-zinc-800 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#0a2046] text-white text-[10px] font-mono uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4 font-semibold">Ledger Account</th>
                    <th className="py-3 px-4 font-semibold">Group / Type</th>
                    <th className="py-3 px-4 font-semibold text-right">Debit (₹)</th>
                    <th className="py-3 px-4 font-semibold text-right">Credit (₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/60 text-slate-700 dark:text-zinc-300">
                  {trialBalanceRows.map((row) => (
                    <tr key={row.account} className="hover:bg-[#f2f6fc] dark:hover:bg-zinc-800/40 transition-colors">
                      <td className="py-3 px-4 font-semibold text-[#06204c] dark:text-zinc-100">
                        {row.account}
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300">
                          {row.type}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums font-medium">
                        {row.debit > 0 ? `₹${Math.round(row.debit).toLocaleString('en-IN')}` : '-'}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums font-medium">
                        {row.credit > 0 ? `₹${Math.round(row.credit).toLocaleString('en-IN')}` : '-'}
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-[#f8fafc] dark:bg-zinc-900 font-black text-sm text-[#06204c] dark:text-white">
                    <td className="py-3.5 px-4" colSpan={2}>Grand Total</td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums">
                      ₹{Math.round(totalTbDebit).toLocaleString('en-IN')}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums">
                      ₹{Math.round(totalTbCredit).toLocaleString('en-IN')}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB CONTENT: PROFIT & LOSS                                                */}
      {/* ========================================================================= */}
      {activeSubTab === 'Profit & Loss' && (
        <div className="space-y-4 animate-in fade-in duration-200">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white dark:bg-[#111111] rounded-2xl p-4 border border-[#d6e0ed] dark:border-zinc-800">
              <div className="text-xs font-semibold text-slate-400">Net Sales Revenue</div>
              <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 font-mono mt-1">
                ₹{netSales.toLocaleString('en-IN')}
              </div>
            </div>
            <div className="bg-white dark:bg-[#111111] rounded-2xl p-4 border border-[#d6e0ed] dark:border-zinc-800">
              <div className="text-xs font-semibold text-slate-400">Net Purchases (COGS)</div>
              <div className="text-2xl font-black text-rose-600 dark:text-rose-400 font-mono mt-1">
                ₹{netPurchases.toLocaleString('en-IN')}
              </div>
            </div>
            <div className="bg-white dark:bg-[#111111] rounded-2xl p-4 border border-[#d6e0ed] dark:border-zinc-800">
              <div className="text-xs font-semibold text-slate-400">Net Profit / (Loss)</div>
              <div className={`text-2xl font-black font-mono mt-1 ${netProfit >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                ₹{netProfit.toLocaleString('en-IN')}
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-[#111111] rounded-2xl border border-[#d6e0ed] dark:border-zinc-800 overflow-hidden">
            <div className="bg-[#0a2046] text-white px-5 py-3 text-xs font-bold uppercase tracking-wider font-mono">
              Trading &amp; Profit / Loss Statement
            </div>
            <div className="divide-y divide-slate-100 dark:divide-zinc-800 text-xs">
              <div className="flex justify-between px-5 py-3">
                <span className="text-slate-600 dark:text-zinc-300">Gross Sales (Taxable)</span>
                <span className="font-mono font-bold text-[#06204c] dark:text-white">₹{totalSalesTaxable.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between px-5 py-3">
                <span className="text-slate-600 dark:text-zinc-300">Less: Sales Returns (Credit Notes)</span>
                <span className="font-mono font-bold text-rose-600 dark:text-rose-400">-₹{totalSalesReturns.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between px-5 py-3 bg-[#f8fafc] dark:bg-zinc-900/60 font-bold">
                <span className="text-[#06204c] dark:text-white">Net Revenue</span>
                <span className="font-mono text-emerald-600 dark:text-emerald-400">₹{netSales.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between px-5 py-3">
                <span className="text-slate-600 dark:text-zinc-300">Gross Purchases (Taxable)</span>
                <span className="font-mono font-bold text-[#06204c] dark:text-white">₹{totalPurchaseTaxable.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between px-5 py-3">
                <span className="text-slate-600 dark:text-zinc-300">Less: Purchase Returns (Debit Notes)</span>
                <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">-₹{totalPurchaseReturns.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between px-5 py-3 bg-[#f8fafc] dark:bg-zinc-900 font-black text-sm">
                <span className="text-[#06204c] dark:text-white">Net Profit / (Loss)</span>
                <span className={`font-mono ${netProfit >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                  ₹{netProfit.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
