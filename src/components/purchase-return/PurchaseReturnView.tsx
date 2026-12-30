'use client';

import React, { useState } from 'react';
import { useERP } from '@/context/ERPContext';
import { PurchaseReturn, SaleInvoice } from '@/types/erp';
import NewPurchaseReturnModal from './NewPurchaseReturnModal';
import CustomSelect from '../ui/CustomSelect';
import InvoicePrintModal from '../sales/InvoicePrintModal';
import {
  Undo2,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  MoreVertical,
  Printer,
  MessageCircle,
} from 'lucide-react';

export default function PurchaseReturnView() {
  const { purchaseReturns, parties, activeCompany, updatePurchaseReturn, deletePurchaseReturn } = useERP();
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingReturn, setEditingReturn] = useState<PurchaseReturn | null>(null);
  const [deletingReturn, setDeletingReturn] = useState<PurchaseReturn | null>(null);
  const [printReturn, setPrintReturn] = useState<SaleInvoice | null>(null);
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

  const toPrintableInvoice = (ret: PurchaseReturn): SaleInvoice => {
    const total_cgst = ret.items.reduce((sum, item) => sum + (item.cgst_amount || 0), 0);
    const total_sgst = ret.items.reduce((sum, item) => sum + (item.sgst_amount || 0), 0);
    const total_igst = ret.items.reduce((sum, item) => sum + (item.igst_amount || 0), 0);
    return {
      id: ret.id,
      invoice_number: ret.return_number,
      company_id: ret.company_id,
      branch_id: ret.branch_id,
      customer_id: ret.vendor_id,
      customer_name: ret.vendor_name,
      customer_gstin: ret.vendor_gstin,
      customer_state: activeCompany.state,
      date: ret.date,
      due_date: ret.date,
      items: ret.items,
      subtotal: ret.subtotal,
      total_discount: 0,
      total_cgst,
      total_sgst,
      total_igst,
      total_tax: ret.total_tax,
      round_off: 0,
      grand_total: ret.grand_total,
      paid_amount: ret.grand_total,
      balance_due: 0,
      payment_status: 'PAID',
      notes: ret.reason,
      created_at: ret.created_at,
    };
  };

  const handleSendWhatsApp = (ret: PurchaseReturn) => {
    const party = parties.find(
      (p) =>
        p.id === ret.vendor_id ||
        p.name.toLowerCase() === ret.vendor_name.toLowerCase()
    );
    const rawPhone = (party?.phone || '').replace(/\D/g, '');
    let phone = rawPhone;
    if (phone.length === 10) phone = `91${phone}`;
    if (!phone) {
      const entered = window.prompt(
        `Enter WhatsApp number for ${ret.vendor_name} (with country code or 10 digits):`
      );
      if (!entered) return;
      phone = entered.replace(/\D/g, '');
      if (phone.length === 10) phone = `91${phone}`;
    }

    const message = [
      `*${activeCompany.name}*`,
      `Debit Note (Purchase Return): *${ret.return_number}*`,
      `Date: ${ret.date}`,
      ret.original_bill_number ? `Original Bill: ${ret.original_bill_number}` : '',
      `Vendor: ${ret.vendor_name}`,
      `Debited Amount: ₹${ret.grand_total.toLocaleString('en-IN')}`,
      `Settlement: ${ret.adjustment_status.replace(/_/g, ' ')}`,
      ret.reason ? `Reason: ${ret.reason}` : '',
      ``,
      `Thank you!`,
    ]
      .filter((line, idx, arr) => line !== '' || idx === arr.length - 2)
      .join('\n');

    window.open(
      `https://wa.me/${phone}?text=${encodeURIComponent(message)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const filtered = purchaseReturns
    .filter((r) => r.company_id === activeCompany.id)
    .filter(
      (r) =>
        r.return_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.vendor_name.toLowerCase().includes(searchTerm.toLowerCase())
    );

  const totalReturnAmount = filtered.reduce((acc, r) => acc + r.grand_total, 0);

  const formatINR = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(val);
  };

  return (
    <div className="space-y-6 w-full min-w-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[#d6e0ed] dark:border-zinc-800/80">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-[#06204c] dark:text-zinc-100 tracking-tight uppercase">
              Purchase Returns (Debit Notes)
            </h1>
            <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-500/20 font-bold">
              Input Tax Credit (ITC) Reversal
            </span>
          </div>
          <p className="text-xs text-[#526077] dark:text-zinc-400 font-medium mt-0.5">
            Return damaged or non-compliant goods to suppliers, issue Debit Notes, and deduct vendor balances.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-1.5 px-4 py-2 bg-[#0a2046] hover:bg-blue-900 text-white rounded-full text-xs font-bold shadow-md shadow-blue-950/20 transition-all cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New Debit Note</span>
        </button>
      </div>

      {/* Mini Stat */}
      <div className="rounded-2xl bg-white dark:bg-[#0d121f] border border-[#d6e0ed] dark:border-zinc-800/90 p-4 max-w-sm shadow-[0_4px_25px_rgba(6,39,87,0.05)] dark:shadow-none">
        <span className="text-[11px] font-semibold text-slate-400 dark:text-zinc-400 uppercase tracking-wider font-mono">
          Total Debit Notes
        </span>
        <div className="text-xl font-bold text-amber-600 dark:text-amber-400 tracking-tight tabular-nums mt-1">
          {formatINR(totalReturnAmount)}
        </div>
        <div className="text-[11px] text-slate-400 dark:text-zinc-400 mt-1 font-mono">
          {filtered.length} Debit Notes Issued
        </div>
      </div>

      {/* Search */}
      <div className="bg-white dark:bg-[#0d121f] p-2.5 rounded-2xl border border-[#d6e0ed] dark:border-zinc-800/90 flex items-center shadow-xs dark:shadow-none">
        <Search className="w-3.5 h-3.5 text-slate-400 dark:text-zinc-400 mr-2 shrink-0" />
        <input
          type="text"
          placeholder="Search by Debit Note # or Supplier name..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-transparent text-xs text-[#06204c] dark:text-zinc-200 placeholder-slate-400 dark:placeholder-zinc-500 focus:outline-none"
        />
      </div>

      {/* Table */}
      <div className="rounded-2xl bg-white dark:bg-[#0d121f] border border-[#d6e0ed] dark:border-zinc-800/90 overflow-hidden shadow-[0_4px_25px_rgba(6,39,87,0.05)] dark:shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#f8fafc] dark:bg-zinc-900/60 text-slate-500 dark:text-zinc-400 text-[10px] font-mono uppercase tracking-wider border-b border-[#d6e0ed] dark:border-zinc-800/80">
              <tr>
                <th className="py-3 px-4 font-semibold">Debit Note #</th>
                <th className="py-3 px-4 font-semibold">Date</th>
                <th className="py-3 px-4 font-semibold">Original Bill #</th>
                <th className="py-3 px-4 font-semibold">Vendor Name</th>
                <th className="py-3 px-4 font-semibold">Reason Memo</th>
                <th className="py-3 px-4 font-semibold text-right">Taxable</th>
                <th className="py-3 px-4 font-semibold text-right">ITC Reversed</th>
                <th className="py-3 px-4 font-semibold text-right">Total Debited</th>
                <th className="py-3 px-4 font-semibold text-center">Settlement</th>
                <th className="py-3 px-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/60 text-slate-700 dark:text-zinc-300">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-slate-400 dark:text-zinc-400 text-xs">
                    No purchase returns recorded.
                  </td>
                </tr>
              ) : (
                filtered.map((ret) => (
                  <tr key={ret.id} className="hover:bg-[#f2f6fc] dark:hover:bg-zinc-800/30 transition-colors">
                    <td className="py-3 px-4 font-mono font-semibold text-amber-600 dark:text-amber-400">
                      {ret.return_number}
                    </td>
                    <td className="py-3 px-4 text-slate-500 dark:text-zinc-400 font-mono text-[11px]">{ret.date}</td>
                    <td className="py-3 px-4 font-mono text-slate-500 dark:text-zinc-400">
                      {ret.original_bill_number || '---'}
                    </td>
                    <td className="py-3 px-4 font-semibold text-[#06204c] dark:text-zinc-100">{ret.vendor_name}</td>
                    <td className="py-3 px-4 text-slate-500 dark:text-zinc-400 max-w-xs truncate">{ret.reason}</td>
                    <td className="py-3 px-4 text-right font-mono text-slate-600 dark:text-zinc-300 tabular-nums">
                      {formatINR(ret.subtotal)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-slate-500 dark:text-zinc-400 tabular-nums">
                      {formatINR(ret.total_tax)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-amber-600 dark:text-amber-400 tabular-nums">
                      {formatINR(ret.grand_total)}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded font-semibold bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 border border-slate-200 dark:border-zinc-700/60">
                        {ret.adjustment_status.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-center whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => setEditingReturn({ ...ret })}
                          title="Edit Debit Note"
                          className="p-1.5 rounded-lg text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-500/15 transition-colors cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setDeletingReturn(ret)}
                          title="Delete Debit Note"
                          className="p-1.5 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/15 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (openMenuId === ret.id) {
                              setOpenMenuId(null);
                              setMenuPos(null);
                            } else {
                              const rect = e.currentTarget.getBoundingClientRect();
                              setMenuPos({
                                top: rect.bottom + 6,
                                right: window.innerWidth - rect.right,
                              });
                              setOpenMenuId(ret.id);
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
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <NewPurchaseReturnModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />

      {/* Floating Actions Dropdown Menu */}
      {openMenuId && menuPos && (() => {
        const activeRet = filtered.find((r) => r.id === openMenuId);
        if (!activeRet) return null;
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
                setPrintReturn(toPrintableInvoice(activeRet));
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
                handleSendWhatsApp(activeRet);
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
        invoice={printReturn}
        onClose={() => setPrintReturn(null)}
      />

      {/* Edit Purchase Return Modal */}
      {editingReturn && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 dark:bg-black/80 p-4 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#0f1423] border border-[#d6e0ed] dark:border-zinc-800 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden">
            <div className="bg-[#f8fafc] dark:bg-zinc-900/90 px-6 py-3.5 border-b border-[#d6e0ed] dark:border-zinc-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-600/15 border border-amber-200 dark:border-amber-500/30 flex items-center justify-center text-amber-600 dark:text-amber-400">
                  <Pencil className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-[#06204c] dark:text-zinc-100">
                    Edit Debit Note • {editingReturn.return_number}
                  </h2>
                  <p className="text-[11px] text-slate-500 dark:text-zinc-400 font-mono">
                    Vendor: {editingReturn.vendor_name}
                  </p>
                </div>
              </div>
              <button onClick={() => setEditingReturn(null)} className="text-slate-400 hover:text-[#06204c] dark:text-zinc-400 dark:hover:text-white p-1 rounded-lg cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updatePurchaseReturn(editingReturn.id, {
                  return_number: editingReturn.return_number,
                  original_bill_number: editingReturn.original_bill_number,
                  vendor_name: editingReturn.vendor_name,
                  date: editingReturn.date,
                  reason: editingReturn.reason,
                  adjustment_status: editingReturn.adjustment_status,
                });
                setEditingReturn(null);
              }}
              className="p-6 space-y-4 text-xs"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[#f8fafc] dark:bg-zinc-900/50 p-3.5 rounded-xl border border-[#d6e0ed] dark:border-zinc-800/80">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-zinc-300 mb-1">Debit Note #</label>
                  <input type="text" value={editingReturn.return_number} onChange={(e) => setEditingReturn({ ...editingReturn, return_number: e.target.value })} className="w-full bg-white dark:bg-zinc-900 border border-[#d6e0ed] dark:border-zinc-700/80 rounded-lg px-2.5 py-1.5 text-[#06204c] dark:text-white font-mono" required />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-zinc-300 mb-1">Original Bill #</label>
                  <input type="text" value={editingReturn.original_bill_number || ''} onChange={(e) => setEditingReturn({ ...editingReturn, original_bill_number: e.target.value })} className="w-full bg-white dark:bg-zinc-900 border border-[#d6e0ed] dark:border-zinc-700/80 rounded-lg px-2.5 py-1.5 text-[#06204c] dark:text-white font-mono" />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-zinc-300 mb-1">Date</label>
                  <input type="date" value={editingReturn.date} onChange={(e) => setEditingReturn({ ...editingReturn, date: e.target.value })} className="w-full bg-white dark:bg-zinc-900 border border-[#d6e0ed] dark:border-zinc-700/80 rounded-lg px-2.5 py-1.5 text-[#06204c] dark:text-white font-mono" required />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-zinc-300 mb-1">Vendor Name</label>
                  <input type="text" value={editingReturn.vendor_name} onChange={(e) => setEditingReturn({ ...editingReturn, vendor_name: e.target.value })} className="w-full bg-white dark:bg-zinc-900 border border-[#d6e0ed] dark:border-zinc-700/80 rounded-lg px-2.5 py-1.5 text-[#06204c] dark:text-white" required />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-zinc-300 mb-1">Settlement</label>
                  <CustomSelect
                    value={editingReturn.adjustment_status}
                    onChange={(val) => setEditingReturn({ ...editingReturn, adjustment_status: val as any })}
                    compact
                    options={[
                      { value: 'DEBITED_TO_ACCOUNT', label: 'Debited to Vendor Ledger' },
                      { value: 'CASH_RECEIVED', label: 'Cash Refund Received' },
                      { value: 'BANK_RECEIVED', label: 'Bank Refund Received' },
                    ]}
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-zinc-300 mb-1">Reason Memo</label>
                <input type="text" value={editingReturn.reason} onChange={(e) => setEditingReturn({ ...editingReturn, reason: e.target.value })} className="w-full bg-white dark:bg-zinc-900 border border-[#d6e0ed] dark:border-zinc-700/80 rounded-lg px-2.5 py-1.5 text-[#06204c] dark:text-white" required />
              </div>
              <div className="flex justify-end gap-2.5 pt-3 border-t border-[#d6e0ed] dark:border-zinc-800">
                <button type="button" onClick={() => setEditingReturn(null)} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-300 font-semibold rounded-lg cursor-pointer">Cancel</button>
                <button type="submit" className="px-5 py-2 bg-amber-600 hover:bg-amber-500 text-white font-semibold rounded-lg cursor-pointer">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Debit Note Dialog */}
      {deletingReturn && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 dark:bg-black/80 p-4 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#0f1423] border border-[#d6e0ed] dark:border-zinc-800 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
            <div className="p-6 space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 flex items-center justify-center text-rose-600 dark:text-rose-400 shrink-0">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#06204c] dark:text-zinc-100">Delete Debit Note?</h3>
                  <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
                    Delete debit note <span className="font-mono font-semibold text-[#06204c] dark:text-white">{deletingReturn.return_number}</span> for <span className="font-semibold text-[#06204c] dark:text-white">{deletingReturn.vendor_name}</span> ({formatINR(deletingReturn.grand_total)})?
                  </p>
                </div>
              </div>
              <div className="flex justify-end gap-2.5 pt-2 border-t border-[#d6e0ed] dark:border-zinc-800">
                <button type="button" onClick={() => setDeletingReturn(null)} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-300 text-xs font-semibold rounded-lg cursor-pointer">Cancel</button>
                <button type="button" onClick={() => { deletePurchaseReturn(deletingReturn.id); setDeletingReturn(null); }} className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold rounded-lg cursor-pointer">Delete</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
