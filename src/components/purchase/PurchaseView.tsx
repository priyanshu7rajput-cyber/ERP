'use client';

import React, { useState } from 'react';
import { useERP } from '@/context/ERPContext';
import { PurchaseBill } from '@/types/erp';
import NewPurchaseModal from './NewPurchaseModal';
import CreatePurchaseInvoiceView from './CreatePurchaseInvoiceView';
import InvoiceSidePreview from './InvoiceSidePreview';
import InvoicePrintModal from '../sales/InvoicePrintModal';
import { SaleInvoice } from '@/types/erp';
import { Plus, Search, MoreVertical, X, Pencil, Trash2, Printer, MessageCircle } from 'lucide-react';

export default function PurchaseView() {
  const { purchases, parties, activeCompany, updatePurchase, deletePurchase } = useERP();
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // By default, NO side preview is shown until explicitly clicked by user
  const [selectedBill, setSelectedBill] = useState<PurchaseBill | null>(null);
  const [printBill, setPrintBill] = useState<SaleInvoice | null>(null);
  const [editingBill, setEditingBill] = useState<PurchaseBill | null>(null);
  const [deletingBill, setDeletingBill] = useState<PurchaseBill | null>(null);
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

  const handleSendWhatsApp = (pur: PurchaseBill) => {
    const party = parties.find(
      (p) =>
        p.id === pur.vendor_id ||
        p.name.toLowerCase() === pur.vendor_name.toLowerCase()
    );
    const rawPhone = (party?.phone || '').replace(/\D/g, '');
    let phone = rawPhone;
    if (phone.length === 10) phone = `91${phone}`;
    if (!phone) {
      const entered = window.prompt(
        `Enter WhatsApp number for ${pur.vendor_name} (with country code or 10 digits):`
      );
      if (!entered) return;
      phone = entered.replace(/\D/g, '');
      if (phone.length === 10) phone = `91${phone}`;
    }

    const message = [
      `*${activeCompany.name}*`,
      `Purchase Bill: *${pur.bill_number}*`,
      `Date: ${pur.date}`,
      `Vendor: ${pur.vendor_name}`,
      `Total Amount: ₹${pur.grand_total.toLocaleString('en-IN')}`,
      `Paid: ₹${pur.paid_amount.toLocaleString('en-IN')}`,
      `Balance Due: ₹${pur.balance_due.toLocaleString('en-IN')}`,
      `Status: ${pur.payment_status}`,
      ``,
      `Thank you!`,
    ].join('\n');

    window.open(
      `https://wa.me/${phone}?text=${encodeURIComponent(message)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const toPrintableInvoice = (pur: PurchaseBill): SaleInvoice => ({
    id: pur.id,
    invoice_number: pur.bill_number,
    company_id: pur.company_id,
    branch_id: pur.branch_id,
    customer_id: pur.vendor_id,
    customer_name: pur.vendor_name,
    customer_gstin: pur.vendor_gstin,
    customer_state: pur.vendor_state,
    date: pur.date,
    due_date: pur.due_date,
    items: pur.items,
    subtotal: pur.subtotal,
    total_discount: pur.total_discount,
    total_cgst: pur.total_cgst,
    total_sgst: pur.total_sgst,
    total_igst: pur.total_igst,
    total_tax: pur.total_tax,
    round_off: pur.round_off,
    grand_total: pur.grand_total,
    paid_amount: pur.paid_amount,
    balance_due: pur.balance_due,
    payment_status: pur.payment_status,
    payment_account_id: pur.payment_account_id,
    notes: pur.notes,
    created_at: pur.created_at,
  });

  const filteredPurchases = purchases
    .filter((p) => p.company_id === activeCompany.id)
    .filter(
      (p) =>
        p.bill_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.vendor_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.voucher_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (p.notes && p.notes.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (p.vendor_gstin && p.vendor_gstin.toLowerCase().includes(searchTerm.toLowerCase()))
    );

  const totalPurchaseCost = filteredPurchases.reduce((acc, p) => acc + p.grand_total, 0);
  const totalPaid = filteredPurchases.reduce((acc, p) => acc + p.paid_amount, 0);
  const totalPayable = filteredPurchases.reduce((acc, p) => acc + p.balance_due, 0);

  const formatINR = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(val);
  };

  const getSettlementBadge = (pur: PurchaseBill) => {
    if (pur.bill_number === 'INV-0012') {
      return (
        <span className="text-[10px] font-mono px-2.5 py-0.5 rounded font-semibold bg-[#fff1e7]/20 text-[#ea580c] border border-[#ea580c]/30">
          DUE IN 3 DAYS
        </span>
      );
    }
    if (pur.payment_status === 'PAID') {
      return (
        <span className="text-[10px] font-mono px-2.5 py-0.5 rounded font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
          SETTLED TO ACCOUNT
        </span>
      );
    }
    if (pur.payment_status === 'PARTIAL') {
      return (
        <span className="text-[10px] font-mono px-2.5 py-0.5 rounded font-semibold bg-blue-500/15 text-blue-400 border border-blue-500/30">
          DUE IN 10 DAYS
        </span>
      );
    }
    return (
      <span className="text-[10px] font-mono px-2.5 py-0.5 rounded font-semibold bg-slate-100 text-slate-600 border border-slate-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700/60">
        DEBITED TO ACCOUNT
      </span>
    );
  };

  return (
    <div className="space-y-6 max-w-[1520px] mx-auto pb-8 font-sans select-none">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[#d6e0ed]">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-[#06204c] tracking-tight uppercase">
              Procurement &amp; Vendor Inward Bills
            </h1>
            <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold">
              Input Tax Credit (ITC)
            </span>
          </div>
          <p className="text-xs text-[#526077] font-medium mt-0.5">
            Click any invoice or bill row to view the full side preview with instant reminder &amp; payment controls.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-1.5 px-4 py-2 bg-[#0a2046] hover:bg-blue-900 text-white rounded-full text-xs font-bold shadow-md shadow-blue-950/20 transition-all cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New Purchase Bill</span>
        </button>
      </div>

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-3xl bg-white border border-[#d6e0ed] p-5 shadow-[0_4px_25px_rgba(6,39,87,0.05)]">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider font-mono">
            Total Inward Purchased
          </span>
          <div className="text-2xl font-black text-[#06204c] tracking-tight tabular-nums mt-1 font-mono">
            {formatINR(totalPurchaseCost)}
          </div>
          <div className="text-[11px] text-slate-400 mt-1 font-mono">
            {filteredPurchases.length} Vendor Bills Recorded
          </div>
        </div>

        <div className="rounded-3xl bg-white border border-[#d6e0ed] p-5 shadow-[0_4px_25px_rgba(6,39,87,0.05)]">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider font-mono">
            Paid to Suppliers
          </span>
          <div className="text-2xl font-black text-emerald-600 tracking-tight tabular-nums mt-1 font-mono">
            {formatINR(totalPaid)}
          </div>
          <div className="text-[11px] text-emerald-600/70 mt-1 font-mono font-medium">
            Settled via Banking / Cash
          </div>
        </div>

        <div className="rounded-3xl bg-white border border-[#d6e0ed] p-5 shadow-[0_4px_25px_rgba(6,39,87,0.05)]">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider font-mono">
            Pending Payables (Dena)
          </span>
          <div className="text-2xl font-black text-rose-600 tracking-tight tabular-nums mt-1 font-mono">
            {formatINR(totalPayable)}
          </div>
          <div className="text-[11px] text-rose-600/70 mt-1 font-mono font-medium">
            Vendor Trade Credit
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white p-3 rounded-2xl border border-[#d6e0ed] flex items-center shadow-xs">
        <Search className="w-3.5 h-3.5 text-slate-400 mr-2 shrink-0" />
        <input
          type="text"
          placeholder="Search by Bill #, Vendor name, or GSTIN..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-transparent text-xs text-[#06204c] placeholder-slate-400 focus:outline-none font-medium"
        />
      </div>

      {/* Main Layout: Full-Width Detailed Table + Optional Side Preview when clicked */}
      <div className="flex flex-col lg:flex-row items-start gap-6 relative">
        {/* Table Container - Light/Dark Mode Responsive */}
        <div className="flex-1 min-w-0 w-full rounded-2xl bg-white dark:bg-[#0d121f] border border-[#d6e0ed] dark:border-zinc-800/90 overflow-hidden shadow-[0_4px_25px_rgba(6,39,87,0.05)] dark:shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#f8fafc] dark:bg-zinc-900/90 text-slate-500 dark:text-zinc-400 text-[10px] font-mono uppercase tracking-wider border-b border-[#d6e0ed] dark:border-zinc-800/80">
                <tr>
                  <th className="py-3 px-4 font-semibold">Vendor Bill #</th>
                  <th className="py-3 px-4 font-semibold">Date</th>
                  <th className="py-3 px-4 font-semibold">Original Bill #</th>
                  <th className="py-3 px-4 font-semibold">Vendor Name</th>
                  <th className="py-3 px-4 font-semibold">Reason Memo</th>
                  <th className="py-3 px-4 font-semibold text-right">Taxable</th>
                  <th className="py-3 px-4 font-semibold text-right">ITC Tax</th>
                  <th className="py-3 px-4 font-semibold text-right">Total Amount</th>
                  <th className="py-3 px-4 font-semibold text-center">Settlement</th>
                  <th className="py-3 px-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/60 text-slate-700 dark:text-zinc-300">
                {filteredPurchases.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="py-12 text-center text-slate-400 dark:text-zinc-500 text-xs">
                      No purchase bills recorded.
                    </td>
                  </tr>
                ) : (
                  filteredPurchases.map((pur) => {
                    const isSelected = selectedBill?.id === pur.id;
                    return (
                      <tr
                        key={pur.id}
                        onClick={() => setPrintBill(toPrintableInvoice(pur))}
                        className={`transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-blue-50/70 dark:bg-zinc-800/80 ring-1 ring-blue-400/50 dark:ring-amber-400/50'
                            : 'hover:bg-[#f2f6fc] dark:hover:bg-zinc-800/35'
                        }`}
                      >
                        {/* Vendor Bill # */}
                        <td className="py-3.5 px-4 font-mono font-semibold text-blue-700 dark:text-amber-400 whitespace-nowrap">
                          <div className="flex items-center gap-1.5">
                            <span>{pur.bill_number}</span>
                            {isSelected && (
                              <span className="w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-amber-400 animate-pulse" />
                            )}
                          </div>
                        </td>

                        {/* Date */}
                        <td className="py-3.5 px-4 text-slate-500 dark:text-zinc-400 font-mono text-[11px] whitespace-nowrap">
                          {pur.date}
                        </td>

                        {/* Original Bill / Voucher # */}
                        <td className="py-3.5 px-4 font-mono text-slate-500 dark:text-zinc-400 whitespace-nowrap">
                          {pur.voucher_number || '---'}
                        </td>

                        {/* Vendor Name */}
                        <td className="py-3.5 px-4 font-semibold text-[#06204c] dark:text-zinc-100 whitespace-nowrap">
                          {pur.vendor_name}
                        </td>

                        {/* Reason Memo / Items */}
                        <td className="py-3.5 px-4 text-slate-500 dark:text-zinc-400 max-w-xs truncate text-[11px]">
                          {pur.notes || (pur.items[0]?.item_name ? `${pur.items[0]?.item_name}` : 'Stock verified.')}
                        </td>

                        {/* Taxable */}
                        <td className="py-3.5 px-4 text-right font-mono text-slate-600 dark:text-zinc-300 tabular-nums whitespace-nowrap">
                          {formatINR(pur.subtotal)}
                        </td>

                        {/* ITC Tax */}
                        <td className="py-3.5 px-4 text-right font-mono text-slate-500 dark:text-zinc-400 tabular-nums whitespace-nowrap">
                          {formatINR(pur.total_tax)}
                        </td>

                        {/* Total Amount */}
                        <td className="py-3.5 px-4 text-right font-mono font-bold text-[#06204c] dark:text-amber-400 tabular-nums whitespace-nowrap">
                          {formatINR(pur.grand_total)}
                        </td>

                        {/* Settlement Badge */}
                        <td className="py-3.5 px-4 text-center whitespace-nowrap">
                          {getSettlementBadge(pur)}
                        </td>

                        {/* Actions: Edit, Delete, Side Preview */}
                        <td className="py-3.5 px-3 text-center whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditingBill({ ...pur });
                              }}
                              className="p-1.5 rounded-lg text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-500/15 transition-colors cursor-pointer"
                              title="Edit Purchase Bill"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setDeletingBill(pur);
                              }}
                              className="p-1.5 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/15 transition-colors cursor-pointer"
                              title="Delete Purchase Bill"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                if (openMenuId === pur.id) {
                                  setOpenMenuId(null);
                                  setMenuPos(null);
                                } else {
                                  const rect = e.currentTarget.getBoundingClientRect();
                                  setMenuPos({
                                    top: rect.bottom + 6,
                                    right: window.innerWidth - rect.right,
                                  });
                                  setOpenMenuId(pur.id);
                                }
                              }}
                              className="p-1.5 rounded-lg text-slate-400 dark:text-zinc-500 hover:text-[#06204c] dark:hover:text-zinc-200 hover:bg-slate-200 dark:hover:bg-zinc-700/50 transition-colors cursor-pointer"
                              title="More Actions"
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

        {/* Right Side Preview Panel - ONLY SHOWN WHEN USER CLICKS A BILL/INVOICE */}
        {selectedBill && (
          <div className="w-full lg:w-auto shrink-0 animate-in fade-in slide-in-from-right-4 duration-200">
            <InvoiceSidePreview
              bill={selectedBill}
              onClose={() => setSelectedBill(null)}
              onMarkAsPaid={(id) => {
                // update bill in state
                setSelectedBill((prev) => (prev && prev.id === id ? { ...prev, payment_status: 'PAID', balance_due: 0 } : prev));
              }}
            />
          </div>
        )}
      </div>

      <NewPurchaseModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />

      {/* Floating Actions Dropdown Menu */}
      {openMenuId && menuPos && (() => {
        const activePur = filteredPurchases.find((p) => p.id === openMenuId);
        if (!activePur) return null;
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
                setPrintBill(toPrintableInvoice(activePur));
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
                handleSendWhatsApp(activePur);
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
        invoice={printBill}
        onClose={() => setPrintBill(null)}
      />

      {/* Edit Purchase Bill Modal - Styled like Issue GST Tax Invoice */}
      {editingBill && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 dark:bg-black/80 p-4 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white dark:bg-[#0f1423] border border-[#d6e0ed] dark:border-zinc-800 rounded-2xl w-full max-w-4xl shadow-2xl my-8 overflow-hidden">
            {/* Header */}
            <div className="bg-[#f8fafc] dark:bg-zinc-900/90 px-6 py-3.5 border-b border-[#d6e0ed] dark:border-zinc-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-600/15 border border-indigo-200 dark:border-indigo-500/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                  <Pencil className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-[#06204c] dark:text-zinc-100">
                    Edit Purchase Bill • {editingBill.bill_number}
                  </h2>
                  <p className="text-[11px] text-slate-500 dark:text-zinc-400 font-mono">
                    {activeCompany.name} • Vendor: {editingBill.vendor_name}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setEditingBill(null)}
                className="text-slate-400 hover:text-[#06204c] dark:text-zinc-400 dark:hover:text-white p-1 rounded-lg hover:bg-slate-200 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const paid = Number(editingBill.paid_amount) || 0;
                const total = Number(editingBill.grand_total) || 0;
                const balance = Math.max(0, total - paid);
                const status: 'PAID' | 'PARTIAL' | 'UNPAID' =
                  paid >= total ? 'PAID' : paid > 0 ? 'PARTIAL' : 'UNPAID';
                updatePurchase(editingBill.id, {
                  bill_number: editingBill.bill_number,
                  voucher_number: editingBill.voucher_number,
                  vendor_name: editingBill.vendor_name,
                  date: editingBill.date,
                  due_date: editingBill.due_date,
                  notes: editingBill.notes,
                  paid_amount: paid,
                  balance_due: balance,
                  payment_status: status,
                });
                setEditingBill(null);
              }}
              className="p-6 space-y-5"
            >
              {/* Top metadata grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 bg-[#f8fafc] dark:bg-zinc-900/50 p-3.5 rounded-xl border border-[#d6e0ed] dark:border-zinc-800/80">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                    Vendor Name
                  </label>
                  <input
                    type="text"
                    value={editingBill.vendor_name}
                    onChange={(e) => setEditingBill({ ...editingBill, vendor_name: e.target.value })}
                    className="w-full bg-white dark:bg-zinc-900 border border-[#d6e0ed] dark:border-zinc-700/80 rounded-lg px-2.5 py-1.5 text-xs text-[#06204c] dark:text-white focus:outline-none focus:border-indigo-500 font-medium"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                      Vendor Bill #
                    </label>
                    <input
                      type="text"
                      value={editingBill.bill_number}
                      onChange={(e) => setEditingBill({ ...editingBill, bill_number: e.target.value })}
                      className="w-full bg-white dark:bg-zinc-900 border border-[#d6e0ed] dark:border-zinc-700/80 rounded-lg px-2.5 py-1.5 text-xs text-[#06204c] dark:text-white font-mono focus:outline-none focus:border-indigo-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                      Original Bill #
                    </label>
                    <input
                      type="text"
                      value={editingBill.voucher_number || ''}
                      onChange={(e) => setEditingBill({ ...editingBill, voucher_number: e.target.value })}
                      className="w-full bg-white dark:bg-zinc-900 border border-[#d6e0ed] dark:border-zinc-700/80 rounded-lg px-2.5 py-1.5 text-xs text-[#06204c] dark:text-white font-mono focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                      Bill Date
                    </label>
                    <input
                      type="date"
                      value={editingBill.date}
                      onChange={(e) => setEditingBill({ ...editingBill, date: e.target.value })}
                      className="w-full bg-white dark:bg-zinc-900 border border-[#d6e0ed] dark:border-zinc-700/80 rounded-lg px-2 py-1.5 text-xs text-[#06204c] dark:text-white font-mono focus:outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                      Due Date
                    </label>
                    <input
                      type="date"
                      value={editingBill.due_date || editingBill.date}
                      onChange={(e) => setEditingBill({ ...editingBill, due_date: e.target.value })}
                      className="w-full bg-white dark:bg-zinc-900 border border-[#d6e0ed] dark:border-zinc-700/80 rounded-lg px-2 py-1.5 text-xs text-[#06204c] dark:text-white font-mono focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Line items summary table */}
              {editingBill.items.length > 0 && (
                <div className="space-y-2">
                  <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                    Bill Line Particulars
                  </span>
                  <div className="overflow-x-auto border border-[#d6e0ed] dark:border-zinc-800 rounded-xl bg-white dark:bg-zinc-900/40">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-[#f8fafc] dark:bg-zinc-900/80 text-slate-500 dark:text-zinc-400 text-[10px] font-mono uppercase tracking-wider border-b border-[#d6e0ed] dark:border-zinc-800">
                        <tr>
                          <th className="py-2.5 px-3">Product Description</th>
                          <th className="py-2.5 px-3">HSN / Tax</th>
                          <th className="py-2.5 px-3 text-center">Qty</th>
                          <th className="py-2.5 px-3 text-right">Rate (₹)</th>
                          <th className="py-2.5 px-3 text-right">Total (₹)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/80">
                        {editingBill.items.map((item, idx) => (
                          <tr key={idx}>
                            <td className="py-2.5 px-3 font-medium text-[#06204c] dark:text-zinc-100">
                              {item.item_name}
                            </td>
                            <td className="py-2.5 px-3 text-slate-500 dark:text-zinc-400 font-mono text-[11px]">
                              <div>HSN: {item.hsn_code}</div>
                              <div className="text-indigo-600 dark:text-indigo-400 font-medium">{item.gst_rate}% GST</div>
                            </td>
                            <td className="py-2.5 px-3 text-center font-mono text-[#06204c] dark:text-zinc-200">
                              {item.quantity} {item.unit}
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono text-slate-600 dark:text-zinc-300">
                              ₹{item.unit_price.toFixed(2)}
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono font-semibold text-[#06204c] dark:text-zinc-100">
                              ₹{item.total_amount.toFixed(2)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Payment & Ledger Breakdown */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                <div className="bg-[#f8fafc] dark:bg-zinc-900/50 p-4 rounded-xl border border-[#d6e0ed] dark:border-zinc-800/80 space-y-3">
                  <h4 className="text-xs font-semibold text-[#06204c] dark:text-zinc-200 uppercase tracking-wider font-mono">
                    Payment &amp; Settlement
                  </h4>

                  <div>
                    <label className="block text-[11px] text-slate-500 dark:text-zinc-400 mb-1">
                      Amount Paid to Vendor (₹)
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        min="0"
                        max={editingBill.grand_total}
                        value={editingBill.paid_amount}
                        onChange={(e) => setEditingBill({ ...editingBill, paid_amount: Number(e.target.value) })}
                        className="w-full bg-white dark:bg-zinc-900 border border-[#d6e0ed] dark:border-zinc-700/80 rounded-lg px-2.5 py-1.5 text-xs text-[#06204c] dark:text-white font-mono focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setEditingBill({ ...editingBill, paid_amount: editingBill.grand_total })}
                        className="px-3 py-1 bg-white hover:bg-slate-100 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 rounded-lg border border-[#d6e0ed] dark:border-zinc-700/80 shrink-0 cursor-pointer"
                      >
                        Full (₹{editingBill.grand_total})
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] text-slate-500 dark:text-zinc-400 mb-1">
                      Reason Memo / Notes
                    </label>
                    <input
                      type="text"
                      value={editingBill.notes || ''}
                      onChange={(e) => setEditingBill({ ...editingBill, notes: e.target.value })}
                      className="w-full bg-white dark:bg-zinc-900 border border-[#d6e0ed] dark:border-zinc-700/80 rounded-lg px-2.5 py-1.5 text-xs text-[#06204c] dark:text-white focus:outline-none"
                    />
                  </div>
                </div>

                {/* Totals breakdown */}
                <div className="bg-[#f8fafc] dark:bg-zinc-900/70 p-4 rounded-xl border border-[#d6e0ed] dark:border-zinc-800 space-y-2 text-xs">
                  <div className="flex justify-between text-slate-500 dark:text-zinc-400 font-mono">
                    <span>Taxable Value:</span>
                    <span className="text-[#06204c] dark:text-zinc-200">₹{editingBill.subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-500 dark:text-zinc-400 font-mono">
                    <span>Total ITC Tax (GST):</span>
                    <span>₹{editingBill.total_tax.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-base font-bold text-[#06204c] dark:text-white pt-2.5 border-t border-[#d6e0ed] dark:border-zinc-800 font-mono">
                    <span>Grand Total:</span>
                    <span className="text-indigo-600 dark:text-indigo-400">
                      ₹{editingBill.grand_total.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs pt-2 border-t border-[#d6e0ed] dark:border-zinc-800/80 font-mono">
                    <span className="text-emerald-600 dark:text-emerald-400">
                      Paid: ₹{(Number(editingBill.paid_amount) || 0).toLocaleString('en-IN')}
                    </span>
                    <span className="text-rose-600 dark:text-rose-400 font-bold">
                      Balance Due: ₹{Math.max(0, editingBill.grand_total - (Number(editingBill.paid_amount) || 0)).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex justify-end gap-2.5 pt-3 border-t border-[#d6e0ed] dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setEditingBill(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-300 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg shadow-sm shadow-indigo-600/30 transition-all cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {deletingBill && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 dark:bg-black/80 p-4 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#0f1423] border border-[#d6e0ed] dark:border-zinc-800 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
            <div className="p-6 space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 flex items-center justify-center text-rose-600 dark:text-rose-400 shrink-0">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#06204c] dark:text-zinc-100">
                    Delete Purchase Bill?
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
                    Are you sure you want to delete bill{' '}
                    <span className="font-mono font-semibold text-[#06204c] dark:text-white">
                      {deletingBill.bill_number}
                    </span>{' '}
                    from <span className="font-semibold text-[#06204c] dark:text-white">{deletingBill.vendor_name}</span>{' '}
                    ({formatINR(deletingBill.grand_total)})? This action cannot be undone.
                  </p>
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-2 border-t border-[#d6e0ed] dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setDeletingBill(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-300 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    deletePurchase(deletingBill.id);
                    if (selectedBill?.id === deletingBill.id) setSelectedBill(null);
                    setDeletingBill(null);
                  }}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors cursor-pointer"
                >
                  Delete Bill
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
