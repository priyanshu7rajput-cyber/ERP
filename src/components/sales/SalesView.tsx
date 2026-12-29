'use client';

import React, { useState } from 'react';
import { useERP } from '@/context/ERPContext';
import { SaleInvoice } from '@/types/erp';
import NewSaleModal from './NewSaleModal';
import InvoicePrintModal from './InvoicePrintModal';
import {
  Plus,
  Search,
  Printer,
  Download,
  Filter,
  ArrowUpDown,
  MoreVertical,
  CheckCircle2,
  Clock,
  AlertCircle,
  Pencil,
  Trash2,
  X,
  MessageCircle,
} from 'lucide-react';

export default function SalesView() {
  const { sales, parties, activeCompany, updateSale, deleteSale } = useERP();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<SaleInvoice | null>(null);
  const [editingSale, setEditingSale] = useState<SaleInvoice | null>(null);
  const [deletingSale, setDeletingSale] = useState<SaleInvoice | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [menuPos, setMenuPos] = useState<{ top: number; right: number } | null>(null);

  React.useEffect(() => {
    const closeMenu = () => {
      setOpenMenuId(null);
      setMenuPos(null);
    };
    if (openMenuId) {
      document.addEventListener('click', closeMenu);
      window.addEventListener('scroll', closeMenu, true);
      window.addEventListener('resize', closeMenu);
    }
    return () => {
      document.removeEventListener('click', closeMenu);
      window.removeEventListener('scroll', closeMenu, true);
      window.removeEventListener('resize', closeMenu);
    };
  }, [openMenuId]);

  const handleSendWhatsApp = (sale: SaleInvoice) => {
    const party = parties.find(
      (p) =>
        p.id === sale.customer_id ||
        p.name.toLowerCase() === sale.customer_name.toLowerCase()
    );
    const rawPhone = (party?.phone || '').replace(/\D/g, '');
    let phone = rawPhone;
    if (phone.length === 10) phone = `91${phone}`;
    if (!phone) {
      const entered = window.prompt(
        `Enter WhatsApp number for ${sale.customer_name} (with country code or 10 digits):`
      );
      if (!entered) return;
      phone = entered.replace(/\D/g, '');
      if (phone.length === 10) phone = `91${phone}`;
    }

    const message = [
      `*${activeCompany.name}*`,
      `Tax Invoice: *${sale.invoice_number}*`,
      `Date: ${sale.date}`,
      `Customer: ${sale.customer_name}`,
      `Total Amount: ₹${sale.grand_total.toLocaleString('en-IN')}`,
      `Paid: ₹${sale.paid_amount.toLocaleString('en-IN')}`,
      `Balance Due: ₹${sale.balance_due.toLocaleString('en-IN')}`,
      `Status: ${sale.payment_status}`,
      ``,
      `Thank you for your business!`,
    ].join('\n');

    window.open(
      `https://wa.me/${phone}?text=${encodeURIComponent(message)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const filteredSales = sales
    .filter((s) => s.company_id === activeCompany.id)
    .filter((s) => {
      const matchesSearch =
        s.invoice_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.customer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (s.customer_gstin && s.customer_gstin.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesStatus = statusFilter === 'ALL' || s.payment_status === statusFilter;
      return matchesSearch && matchesStatus;
    });

  const totalInvoiced = filteredSales.reduce((acc, s) => acc + s.grand_total, 0);
  const totalReceived = filteredSales.reduce((acc, s) => acc + s.paid_amount, 0);
  const totalReceivable = filteredSales.reduce((acc, s) => acc + s.balance_due, 0);

  const formatINR = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(val);
  };

  const getSettlementBadge = (sale: SaleInvoice) => {
    if (sale.payment_status === 'PAID') {
      return (
        <span className="text-[10px] font-mono px-2.5 py-0.5 rounded font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
          SETTLED TO ACCOUNT
        </span>
      );
    }
    if (sale.payment_status === 'PARTIAL') {
      return (
        <span className="text-[10px] font-mono px-2.5 py-0.5 rounded font-semibold bg-blue-500/15 text-blue-400 border border-blue-500/30">
          PARTIAL RECEIVED
        </span>
      );
    }
    return (
      <span className="text-[10px] font-mono px-2.5 py-0.5 rounded font-semibold bg-rose-500/15 text-rose-400 border border-rose-500/30">
        PAYMENT PENDING
      </span>
    );
  };

  return (
    <div className="space-y-3 w-full pb-4 min-w-0 font-sans select-none">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[#d6e0ed]">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-[#06204c] tracking-tight uppercase">
              Sales Invoices & Billing
            </h1>
            <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 font-bold">
              GST Compliant
            </span>
          </div>
          <p className="text-xs text-[#526077] font-medium mt-0.5">
            Manage tax compliant sales invoices, payment realization, and print legal GST documents.
          </p>
        </div>

        <button
          onClick={() => setIsNewModalOpen(true)}
          className="flex items-center gap-1.5 px-4 py-2 bg-[#0a2046] hover:bg-blue-900 text-white rounded-full text-xs font-bold shadow-md shadow-blue-950/20 transition-all cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Create Sale Invoice</span>
        </button>
      </div>

      {/* Financial Summary Cards Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-2xl bg-white border border-[#d6e0ed] px-4 py-3 shadow-[0_4px_20px_rgba(6,39,87,0.04)]">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">
            Total Invoiced Amount
          </span>
          <div className="text-xl font-black text-[#06204c] tracking-tight tabular-nums mt-0.5 font-mono">
            {formatINR(totalInvoiced)}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5 font-mono">
            {filteredSales.length} Invoices Recorded
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-[#d6e0ed] px-4 py-3 shadow-[0_4px_20px_rgba(6,39,87,0.04)]">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">
            Realized Collections
          </span>
          <div className="text-xl font-black text-emerald-600 tracking-tight tabular-nums mt-0.5 font-mono">
            {formatINR(totalReceived)}
          </div>
          <div className="text-[10px] text-emerald-600/70 mt-0.5 font-mono font-medium">
            Realized into Cash &amp; Bank
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-[#d6e0ed] px-4 py-3 shadow-[0_4px_20px_rgba(6,39,87,0.04)]">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">
            Customer Receivables (Lena)
          </span>
          <div className="text-xl font-black text-amber-600 tracking-tight tabular-nums mt-0.5 font-mono">
            {formatINR(totalReceivable)}
          </div>
          <div className="text-[10px] text-amber-600/70 mt-0.5 font-mono font-medium">
            Pending Realization
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3 bg-white p-3 rounded-2xl border border-[#d6e0ed] shadow-xs">
        <div className="relative flex-1 flex items-center">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 pointer-events-none" />
          <input
            type="text"
            placeholder="Search invoice number, buyer name, or GSTIN..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full h-9 pl-9 pr-3 rounded-full bg-[#f2f6fc] border border-[#d6e0ed] text-xs text-[#06204c] placeholder-slate-400 focus:outline-none focus:border-blue-500 font-medium"
          />
        </div>

        <div className="flex items-center gap-1.5 p-1 bg-[#f2f6fc] border border-[#d6e0ed] rounded-full text-xs font-semibold overflow-x-auto max-w-full">
          {['ALL', 'PAID', 'PARTIAL', 'UNPAID'].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3.5 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer ${statusFilter === status
                  ? 'bg-[#0a2046] text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
                }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Invoices Table - Light/Dark Mode Responsive */}
      <div className="flex-1 min-w-0 w-full min-h-[380px] rounded-2xl bg-white dark:bg-[#0d121f] border border-[#d6e0ed] dark:border-zinc-800/90 overflow-hidden shadow-[0_4px_25px_rgba(6,39,87,0.05)] dark:shadow-xl">
        <div className="w-full overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#f8fafc] dark:bg-zinc-900/90 text-slate-500 dark:text-zinc-400 text-[10px] font-mono uppercase tracking-wider border-b border-[#d6e0ed] dark:border-zinc-800/80">
              <tr>
                <th className="py-3 px-4 font-semibold">Invoice #</th>
                <th className="py-3 px-4 font-semibold">Issue Date</th>
                <th className="py-3 px-4 font-semibold">Buyer Particulars</th>
                <th className="py-3 px-4 font-semibold">Item / Memo</th>
                <th className="py-3 px-4 font-semibold text-right">Taxable</th>
                <th className="py-3 px-4 font-semibold text-right">Tax (GST)</th>
                <th className="py-3 px-4 font-semibold text-right">Total Amount</th>
                <th className="py-3 px-4 font-semibold text-right">Balance Due</th>
                <th className="py-3 px-4 font-semibold text-center">Settlement</th>
                <th className="py-3 px-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/60 text-slate-700 dark:text-zinc-300">
              {filteredSales.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-slate-400 dark:text-zinc-500 text-xs">
                    No sales invoices match the selected criteria.
                  </td>
                </tr>
              ) : (
                filteredSales.map((sale) => {
                  const isSelected = selectedInvoice?.id === sale.id;
                  return (
                    <tr
                      key={sale.id}
                      onClick={() => setSelectedInvoice(sale)}
                      className={`transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-blue-50/70 dark:bg-zinc-800/80 ring-1 ring-blue-400/50 dark:ring-amber-400/50'
                          : 'hover:bg-[#f2f6fc] dark:hover:bg-zinc-800/35'
                      }`}
                    >
                      {/* Invoice # */}
                      <td className="py-3.5 px-4 font-mono font-semibold text-blue-700 dark:text-amber-400 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <span>{sale.invoice_number}</span>
                          {isSelected && (
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-amber-400 animate-pulse" />
                          )}
                        </div>
                      </td>

                      {/* Issue Date */}
                      <td className="py-3.5 px-4 text-slate-500 dark:text-zinc-400 font-mono text-[11px] whitespace-nowrap">
                        {sale.date}
                      </td>

                      {/* Buyer Particulars */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="font-semibold text-[#06204c] dark:text-zinc-100">{sale.customer_name}</div>
                        <div className="text-[10px] text-slate-400 dark:text-zinc-500 font-mono">
                          {sale.customer_gstin ? `GST: ${sale.customer_gstin}` : 'Consumer'} • {sale.customer_state}
                        </div>
                      </td>

                      {/* Item / Memo */}
                      <td className="py-3.5 px-4 text-slate-500 dark:text-zinc-400 max-w-xs truncate text-[11px]">
                        {sale.notes || (sale.items[0]?.item_name ? `${sale.items[0]?.item_name}` : 'GST tax invoice.')}
                      </td>

                      {/* Taxable */}
                      <td className="py-3.5 px-4 text-right font-mono text-slate-600 dark:text-zinc-300 tabular-nums whitespace-nowrap">
                        {formatINR(sale.subtotal)}
                      </td>

                      {/* Tax (GST) */}
                      <td className="py-3.5 px-4 text-right font-mono text-slate-500 dark:text-zinc-400 tabular-nums whitespace-nowrap">
                        {formatINR(sale.total_tax)}
                      </td>

                      {/* Grand Total */}
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-[#06204c] dark:text-amber-400 tabular-nums whitespace-nowrap">
                        {formatINR(sale.grand_total)}
                      </td>

                      {/* Balance Due */}
                      <td className="py-3.5 px-4 text-right font-mono font-bold tabular-nums whitespace-nowrap">
                        {sale.balance_due > 0 ? (
                          <span className="text-rose-600 dark:text-rose-400">{formatINR(sale.balance_due)}</span>
                        ) : (
                          <span className="text-slate-400 dark:text-zinc-500">₹0</span>
                        )}
                      </td>

                      {/* Settlement Badge */}
                      <td className="py-3.5 px-4 text-center whitespace-nowrap">
                        {getSettlementBadge(sale)}
                      </td>

                      {/* Actions: Edit, Delete, Print */}
                      <td className="py-3.5 px-3 text-center whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditingSale({ ...sale });
                            }}
                            title="Edit Sale Invoice"
                            className="p-1.5 rounded-lg text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-500/15 transition-colors cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setDeletingSale(sale);
                            }}
                            title="Delete Sale Invoice"
                            className="p-1.5 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/15 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              if (openMenuId === sale.id) {
                                setOpenMenuId(null);
                                setMenuPos(null);
                              } else {
                                const rect = e.currentTarget.getBoundingClientRect();
                                setMenuPos({
                                  top: rect.bottom + 6,
                                  right: window.innerWidth - rect.right,
                                });
                                setOpenMenuId(sale.id);
                              }
                            }}
                            title="More Actions"
                            className="p-1.5 rounded-lg text-slate-400 dark:text-zinc-500 hover:text-[#06204c] dark:hover:text-zinc-200 hover:bg-slate-200 dark:hover:bg-zinc-700/50 cursor-pointer"
                          >
                            <MoreVertical className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <NewSaleModal
        isOpen={isNewModalOpen}
        onClose={() => setIsNewModalOpen(false)}
        onSuccess={(inv) => setSelectedInvoice(inv)}
      />

      {/* Floating Actions Dropdown Menu (Fixed position so table never scrolls/clips) */}
      {openMenuId && menuPos && (() => {
        const activeSale = filteredSales.find((s) => s.id === openMenuId);
        if (!activeSale) return null;
        return (
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ top: menuPos.top, right: menuPos.right }}
            className="fixed w-44 rounded-xl bg-white dark:bg-[#131c2e] border border-slate-200 dark:border-zinc-700 shadow-2xl py-1.5 z-[999] text-left"
          >
            <button
              onClick={() => {
                setOpenMenuId(null);
                setMenuPos(null);
                setSelectedInvoice(activeSale);
              }}
              className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-zinc-800 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              <span>Print</span>
            </button>
            <button
              onClick={() => {
                setOpenMenuId(null);
                setMenuPos(null);
                handleSendWhatsApp(activeSale);
              }}
              className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 cursor-pointer"
            >
              <MessageCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Send WhatsApp</span>
            </button>
          </div>
        );
      })()}

      <InvoicePrintModal
        invoice={selectedInvoice}
        onClose={() => setSelectedInvoice(null)}
      />

      {/* Edit Sale Invoice Modal */}
      {editingSale && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 dark:bg-black/80 p-4 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white dark:bg-[#0f1423] border border-[#d6e0ed] dark:border-zinc-800 rounded-2xl w-full max-w-4xl shadow-2xl my-8 overflow-hidden">
            <div className="bg-[#f8fafc] dark:bg-zinc-900/90 px-6 py-3.5 border-b border-[#d6e0ed] dark:border-zinc-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-600/15 border border-indigo-200 dark:border-indigo-500/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                  <Pencil className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-[#06204c] dark:text-zinc-100">
                    Edit Sales Invoice • {editingSale.invoice_number}
                  </h2>
                  <p className="text-[11px] text-slate-500 dark:text-zinc-400 font-mono">
                    {activeCompany.name} • Customer: {editingSale.customer_name}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setEditingSale(null)}
                className="text-slate-400 hover:text-[#06204c] dark:text-zinc-400 dark:hover:text-white p-1 rounded-lg hover:bg-slate-200 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const paid = Number(editingSale.paid_amount) || 0;
                const total = Number(editingSale.grand_total) || 0;
                const balance = Math.max(0, total - paid);
                const status: 'PAID' | 'PARTIAL' | 'UNPAID' =
                  paid >= total ? 'PAID' : paid > 0 ? 'PARTIAL' : 'UNPAID';
                updateSale(editingSale.id, {
                  invoice_number: editingSale.invoice_number,
                  customer_name: editingSale.customer_name,
                  date: editingSale.date,
                  due_date: editingSale.due_date,
                  notes: editingSale.notes,
                  paid_amount: paid,
                  balance_due: balance,
                  payment_status: status,
                });
                setEditingSale(null);
              }}
              className="p-6 space-y-5"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 bg-[#f8fafc] dark:bg-zinc-900/50 p-3.5 rounded-xl border border-[#d6e0ed] dark:border-zinc-800/80">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-zinc-300 mb-1">Buyer / Customer</label>
                  <input
                    type="text"
                    value={editingSale.customer_name}
                    onChange={(e) => setEditingSale({ ...editingSale, customer_name: e.target.value })}
                    className="w-full bg-white dark:bg-zinc-900 border border-[#d6e0ed] dark:border-zinc-700/80 rounded-lg px-2.5 py-1.5 text-xs text-[#06204c] dark:text-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-zinc-300 mb-1">Invoice Number</label>
                  <input
                    type="text"
                    value={editingSale.invoice_number}
                    onChange={(e) => setEditingSale({ ...editingSale, invoice_number: e.target.value })}
                    className="w-full bg-white dark:bg-zinc-900 border border-[#d6e0ed] dark:border-zinc-700/80 rounded-lg px-2.5 py-1.5 text-xs text-[#06204c] dark:text-white font-mono"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 dark:text-zinc-300 mb-1">Issue Date</label>
                    <input
                      type="date"
                      value={editingSale.date}
                      onChange={(e) => setEditingSale({ ...editingSale, date: e.target.value })}
                      className="w-full bg-white dark:bg-zinc-900 border border-[#d6e0ed] dark:border-zinc-700/80 rounded-lg px-2 py-1.5 text-xs text-[#06204c] dark:text-white font-mono"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 dark:text-zinc-300 mb-1">Due Date</label>
                    <input
                      type="date"
                      value={editingSale.due_date || editingSale.date}
                      onChange={(e) => setEditingSale({ ...editingSale, due_date: e.target.value })}
                      className="w-full bg-white dark:bg-zinc-900 border border-[#d6e0ed] dark:border-zinc-700/80 rounded-lg px-2 py-1.5 text-xs text-[#06204c] dark:text-white font-mono"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                <div className="bg-[#f8fafc] dark:bg-zinc-900/50 p-4 rounded-xl border border-[#d6e0ed] dark:border-zinc-800/80 space-y-3">
                  <h4 className="text-xs font-semibold text-[#06204c] dark:text-zinc-200 uppercase tracking-wider font-mono">
                    Collection &amp; Settlement
                  </h4>
                  <div>
                    <label className="block text-[11px] text-slate-500 dark:text-zinc-400 mb-1">Amount Paid (₹)</label>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        min="0"
                        max={editingSale.grand_total}
                        value={editingSale.paid_amount}
                        onChange={(e) => setEditingSale({ ...editingSale, paid_amount: Number(e.target.value) })}
                        className="w-full bg-white dark:bg-zinc-900 border border-[#d6e0ed] dark:border-zinc-700/80 rounded-lg px-2.5 py-1.5 text-xs text-[#06204c] dark:text-white font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => setEditingSale({ ...editingSale, paid_amount: editingSale.grand_total })}
                        className="px-3 py-1 bg-white hover:bg-slate-100 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 rounded-lg border border-[#d6e0ed] dark:border-zinc-700/80 shrink-0 cursor-pointer"
                      >
                        Full (₹{editingSale.grand_total})
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-500 dark:text-zinc-400 mb-1">Terms &amp; Memo</label>
                    <input
                      type="text"
                      value={editingSale.notes || ''}
                      onChange={(e) => setEditingSale({ ...editingSale, notes: e.target.value })}
                      className="w-full bg-white dark:bg-zinc-900 border border-[#d6e0ed] dark:border-zinc-700/80 rounded-lg px-2.5 py-1.5 text-xs text-[#06204c] dark:text-white"
                    />
                  </div>
                </div>
                <div className="bg-[#f8fafc] dark:bg-zinc-900/70 p-4 rounded-xl border border-[#d6e0ed] dark:border-zinc-800 space-y-2 text-xs font-mono">
                  <div className="flex justify-between text-slate-500 dark:text-zinc-400">
                    <span>Taxable Value:</span>
                    <span className="text-[#06204c] dark:text-zinc-200">₹{editingSale.subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-500 dark:text-zinc-400">
                    <span>Total GST:</span>
                    <span>₹{editingSale.total_tax.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-base font-bold text-[#06204c] dark:text-white pt-2.5 border-t border-[#d6e0ed] dark:border-zinc-800">
                    <span>Grand Total:</span>
                    <span className="text-indigo-600 dark:text-indigo-400">₹{editingSale.grand_total.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-xs pt-2 border-t border-[#d6e0ed] dark:border-zinc-800/80">
                    <span className="text-emerald-600 dark:text-emerald-400">Paid: ₹{(Number(editingSale.paid_amount) || 0).toLocaleString('en-IN')}</span>
                    <span className="text-rose-600 dark:text-rose-400 font-bold">
                      Balance Due: ₹{Math.max(0, editingSale.grand_total - (Number(editingSale.paid_amount) || 0)).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-[#d6e0ed] dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setEditingSale(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-300 text-xs font-semibold rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg shadow-sm cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Sale Invoice Dialog */}
      {deletingSale && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 dark:bg-black/80 p-4 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#0f1423] border border-[#d6e0ed] dark:border-zinc-800 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
            <div className="p-6 space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 flex items-center justify-center text-rose-600 dark:text-rose-400 shrink-0">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#06204c] dark:text-zinc-100">Delete Sales Invoice?</h3>
                  <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
                    Are you sure you want to delete invoice{' '}
                    <span className="font-mono font-semibold text-[#06204c] dark:text-white">{deletingSale.invoice_number}</span>{' '}
                    for <span className="font-semibold text-[#06204c] dark:text-white">{deletingSale.customer_name}</span>{' '}
                    ({formatINR(deletingSale.grand_total)})? This action cannot be undone.
                  </p>
                </div>
              </div>
              <div className="flex justify-end gap-2.5 pt-2 border-t border-[#d6e0ed] dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setDeletingSale(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-300 text-xs font-semibold rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    deleteSale(deletingSale.id);
                    if (selectedInvoice?.id === deletingSale.id) setSelectedInvoice(null);
                    setDeletingSale(null);
                  }}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold rounded-lg shadow-sm cursor-pointer"
                >
                  Delete Invoice
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
