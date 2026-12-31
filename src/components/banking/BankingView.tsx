'use client';

import React, { useState } from 'react';
import { useERP } from '@/context/ERPContext';
import { VoucherType, BankCashAccount, Voucher } from '@/types/erp';
import NewVoucherModal from './NewVoucherModal';
import CustomSelect from '../ui/CustomSelect';
import {
  Landmark,
  Wallet,
  Plus,
  Search,
  ArrowUpRight,
  ArrowDownLeft,
  ArrowLeftRight,
  CreditCard,
  Pencil,
  Trash2,
  X,
} from 'lucide-react';

export default function BankingView() {
  const {
    daybooks,
    vouchers,
    activeCompany,
    addDaybook,
    updateDaybook,
    updateVoucher,
    deleteVoucher,
  } = useERP();
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [selectedDaybookId, setSelectedDaybookId] = useState<string | null>(null);
  const [isVoucherModalOpen, setIsVoucherModalOpen] = useState(false);
  const [defaultVoucherType, setDefaultVoucherType] = useState<VoucherType>('RECEIPT');
  const [editingVoucher, setEditingVoucher] = useState<Voucher | null>(null);
  const [deletingVoucher, setDeletingVoucher] = useState<Voucher | null>(null);

  // Add / Edit Daybook state
  const [isAddAccountOpen, setIsAddAccountOpen] = useState(false);
  const [newAccName, setNewAccName] = useState('');
  const [newAccType, setNewAccType] = useState<'CASH' | 'BANK'>('BANK');
  const [newDaybookCode, setNewDaybookCode] = useState('');
  const [editingDaybookId, setEditingDaybookId] = useState<string | null>(null);
  const [editingDaybookName, setEditingDaybookName] = useState('');

  const bankingDaybooks = daybooks.filter(
    (d) => d.company_id === activeCompany.id && (d.type === 'CASH' || d.type === 'BANK')
  );

  const getDaybookBalance = (dbId: string) =>
    vouchers
      .filter((v) => v.company_id === activeCompany.id)
      .reduce((sum, v) => {
        if (v.voucher_type === 'RECEIPT' && v.daybook_id === dbId) return sum + v.amount;
        if (v.voucher_type === 'PAYMENT' && v.daybook_id === dbId) return sum - v.amount;
        if (v.voucher_type === 'CONTRA') {
          if (v.to_account_id === dbId) return sum + v.amount;
          if (v.daybook_id === dbId || v.account_id === dbId) return sum - v.amount;
        }
        return sum;
      }, 0);

  const filteredVouchers = vouchers
    .filter((v) => v.company_id === activeCompany.id)
    .filter((v) => {
      const matchesDaybook =
        !selectedDaybookId ||
        v.daybook_id === selectedDaybookId ||
        v.account_id === selectedDaybookId ||
        v.to_account_id === selectedDaybookId;
      const matchesSearch =
        v.voucher_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (v.party_name && v.party_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (v.reference_no && v.reference_no.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (v.daybook_name && v.daybook_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
        v.account_name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesType = typeFilter === 'ALL' || v.voucher_type === typeFilter;
      return matchesDaybook && matchesSearch && matchesType;
    });

  const handleOpenVoucher = (type: VoucherType) => {
    setDefaultVoucherType(type);
    setIsVoucherModalOpen(true);
  };

  const handleCreateAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAccName.trim()) return;

    addDaybook({
      company_id: activeCompany.id,
      name: newAccName.trim(),
      type: newAccType,
      code: newDaybookCode.trim().toUpperCase() || undefined,
    });

    setIsAddAccountOpen(false);
    setNewAccName('');
    setNewDaybookCode('');
  };

  const formatINR = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(val);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[#d6e0ed]">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-[#06204c] tracking-tight uppercase">
              Treasury, Cash & Bank Ledger
            </h1>
            <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 font-bold">
              Double-Entry Vouchers
            </span>
          </div>
          <p className="text-xs text-[#526077] font-medium mt-0.5">
            Realtime cash registers, commercial bank accounts, voucher journals and contra settlements.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => handleOpenVoucher('RECEIPT')}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full text-xs font-bold shadow-xs transition-colors cursor-pointer"
          >
            <ArrowDownLeft className="w-3.5 h-3.5" />
            <span>+ Receipt</span>
          </button>

          <button
            onClick={() => handleOpenVoucher('PAYMENT')}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-full text-xs font-bold shadow-xs transition-colors cursor-pointer"
          >
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>+ Payment</span>
          </button>

          <button
            onClick={() => handleOpenVoucher('CONTRA')}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-[#0a2046] hover:bg-blue-900 text-white rounded-full text-xs font-bold shadow-xs transition-colors cursor-pointer"
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            <span>+ Contra</span>
          </button>
        </div>
      </div>

      {/* Cash & Bank Daybooks */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400">
              Active Cash &amp; Bank Daybooks ({bankingDaybooks.length})
            </span>
            {selectedDaybookId && (
              <button
                type="button"
                onClick={() => setSelectedDaybookId(null)}
                className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100 cursor-pointer"
              >
                Show All
              </button>
            )}
          </div>
          <button
            onClick={() => setIsAddAccountOpen(!isAddAccountOpen)}
            className="text-xs text-blue-600 hover:text-blue-700 font-bold flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{isAddAccountOpen ? 'Close Form' : 'Add New Daybook'}</span>
          </button>
        </div>

        {isAddAccountOpen && (
          <form
            onSubmit={handleCreateAccount}
            className="bg-white border border-[#d6e0ed] p-5 rounded-3xl grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs shadow-sm"
          >
            <div>
              <label className="block text-[11px] text-slate-500 font-bold mb-1">Daybook Type</label>
              <CustomSelect
                value={newAccType}
                onChange={(val) => setNewAccType(val as 'CASH' | 'BANK')}
                options={[
                  { value: 'BANK', label: 'Bank Daybook' },
                  { value: 'CASH', label: 'Cash Daybook' },
                ]}
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] text-slate-500 font-bold mb-1">Daybook / Bank Name *</label>
              <input
                type="text"
                placeholder="e.g. HDFC Bank Book, ICICI Current Book"
                value={newAccName}
                onChange={(e) => setNewAccName(e.target.value)}
                className="w-full bg-[#f2f6fc] border border-[#d6e0ed] rounded-xl p-2 text-slate-800"
                required
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-500 font-bold mb-1">Code (Optional)</label>
              <input
                type="text"
                placeholder="e.g. BNK-HDFC"
                value={newDaybookCode}
                onChange={(e) => setNewDaybookCode(e.target.value)}
                className="w-full bg-[#f2f6fc] border border-[#d6e0ed] rounded-xl p-2 text-slate-800 font-mono"
              />
            </div>

            <div className="sm:col-span-4 flex justify-end">
              <button
                type="submit"
                className="px-4 py-1.5 bg-[#0a2046] hover:bg-blue-900 text-white font-bold rounded-xl text-xs cursor-pointer"
              >
                Save Daybook
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {bankingDaybooks.map((db) => {
            const isSelected = selectedDaybookId === db.id;
            const netBal = getDaybookBalance(db.id);
            const txCount = vouchers.filter(
              (v) =>
                v.company_id === activeCompany.id &&
                (v.daybook_id === db.id || v.account_id === db.id || v.to_account_id === db.id)
            ).length;
            const isEditingThis = editingDaybookId === db.id;

            return (
              <div
                key={db.id}
                onClick={() => {
                  if (!isEditingThis) {
                    setSelectedDaybookId(isSelected ? null : db.id);
                  }
                }}
                className={`rounded-3xl bg-white border p-5 shadow-[0_4px_25px_rgba(6,39,87,0.05)] transition-all cursor-pointer ${
                  isSelected
                    ? 'border-blue-500 ring-2 ring-blue-500/20'
                    : 'border-[#d6e0ed] hover:border-blue-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div
                      className={`h-9 w-9 rounded-2xl flex items-center justify-center text-xs font-bold shrink-0 ${
                        db.type === 'CASH'
                          ? 'bg-amber-50 text-amber-600 border border-amber-200'
                          : 'bg-blue-50 text-blue-600 border border-blue-200'
                      }`}
                    >
                      {db.type === 'CASH' ? <Wallet className="w-4 h-4" /> : <CreditCard className="w-4 h-4" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      {isEditingThis ? (
                        <div
                          className="flex items-center gap-1.5"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <input
                            type="text"
                            value={editingDaybookName}
                            onChange={(e) => setEditingDaybookName(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' && editingDaybookName.trim()) {
                                updateDaybook(db.id, { name: editingDaybookName.trim() });
                                setEditingDaybookId(null);
                              } else if (e.key === 'Escape') {
                                setEditingDaybookId(null);
                              }
                            }}
                            className="w-full px-2 py-1 text-xs font-bold rounded-lg border border-blue-400 bg-white text-[#06204c] focus:outline-none"
                            autoFocus
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (editingDaybookName.trim()) {
                                updateDaybook(db.id, { name: editingDaybookName.trim() });
                              }
                              setEditingDaybookId(null);
                            }}
                            className="px-2 py-1 rounded-lg bg-blue-600 text-white text-[10px] font-bold cursor-pointer"
                          >
                            Save
                          </button>
                        </div>
                      ) : (
                        <>
                          <h4 className="text-xs font-bold text-[#06204c] truncate">{db.name}</h4>
                          <p className="text-[10px] text-slate-400 font-mono">
                            {db.type} DAYBOOK {db.code ? `• ${db.code}` : ''}
                          </p>
                        </>
                      )}
                    </div>
                  </div>
                  {!isEditingThis && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingDaybookId(db.id);
                        setEditingDaybookName(db.name);
                      }}
                      title="Rename Daybook / Bank Name"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer shrink-0"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex justify-between items-baseline">
                  <span className="text-[11px] text-slate-400 font-mono">
                    {txCount} Entr{txCount === 1 ? 'y' : 'ies'}
                  </span>
                  <span
                    className={`text-lg font-black font-mono tabular-nums ${
                      netBal < 0 ? 'text-rose-600' : 'text-[#06204c]'
                    }`}
                  >
                    {formatINR(netBal)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3 bg-white p-3 rounded-2xl border border-[#d6e0ed] shadow-xs">
        <div className="relative flex-1 flex items-center">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 pointer-events-none" />
          <input
            type="text"
            placeholder="Search voucher #, party name, or bank reference..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full h-9 pl-9 pr-3 rounded-full bg-[#f2f6fc] border border-[#d6e0ed] text-xs text-[#06204c] placeholder-slate-400 focus:outline-none font-medium"
          />
        </div>

        <div className="flex items-center gap-1.5 p-1 bg-[#f2f6fc] border border-[#d6e0ed] rounded-full text-xs font-semibold">
          {['ALL', 'RECEIPT', 'PAYMENT', 'CONTRA'].map((type) => (
            <button
              key={type}
              onClick={() => setTypeFilter(type)}
              className={`px-3.5 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                typeFilter === type
                  ? 'bg-[#0a2046] text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* Vouchers Journal Table */}
      <div className="rounded-3xl bg-white border border-[#d6e0ed] overflow-hidden shadow-[0_4px_25px_rgba(6,39,87,0.05)]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#f8fafc] text-slate-500 text-[10px] font-mono uppercase tracking-wider border-b border-[#d6e0ed]">
              <tr>
                <th className="py-3.5 px-4 font-bold">Voucher #</th>
                <th className="py-3.5 px-4 font-bold">Posting Date</th>
                <th className="py-3.5 px-4 font-bold">Entry Type</th>
                <th className="py-3.5 px-4 font-bold">Party / Destination Account</th>
                <th className="py-3.5 px-4 font-bold">Account</th>
                <th className="py-3.5 px-4 font-bold">Mode & Ref</th>
                <th className="py-3.5 px-4 font-bold">Narration</th>
                <th className="py-3.5 px-4 font-bold text-right">Amount (₹)</th>
                <th className="py-3.5 px-3 font-bold text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredVouchers.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400 text-xs">
                    No vouchers found for this filter.
                  </td>
                </tr>
              ) : (
                filteredVouchers.map((vch) => (
                  <tr key={vch.id} className="hover:bg-[#f2f6fc] transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-700">
                      {vch.voucher_number}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500 font-mono text-[11px]">{vch.date}</td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`text-[10px] font-mono px-2.5 py-0.5 rounded-full font-bold ${
                          vch.voucher_type === 'RECEIPT'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : vch.voucher_type === 'PAYMENT'
                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                            : 'bg-blue-50 text-blue-700 border border-blue-200'
                        }`}
                      >
                        {vch.voucher_type}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-[#06204c]">
                      {vch.party_name || (vch.to_account_name ? `→ ${vch.to_account_name}` : 'Self Transfer')}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 font-mono text-[11px] font-medium">{vch.account_name}</td>
                    <td className="py-3.5 px-4 text-slate-400 font-mono text-[11px]">
                      <div>{vch.payment_mode}</div>
                      {vch.reference_no && (
                        <div className="text-[10px] text-slate-400">Ref: {vch.reference_no}</div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-slate-400 max-w-xs truncate">{vch.narration}</td>
                    <td
                      className={`py-3.5 px-4 text-right font-mono font-black text-sm tabular-nums ${
                        vch.voucher_type === 'RECEIPT'
                          ? 'text-emerald-600'
                          : vch.voucher_type === 'PAYMENT'
                          ? 'text-rose-600'
                          : 'text-blue-600'
                      }`}
                    >
                      {vch.voucher_type === 'RECEIPT' ? '+' : vch.voucher_type === 'PAYMENT' ? '-' : ''}
                      {formatINR(vch.amount)}
                    </td>
                    <td className="py-3.5 px-3 text-center whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => setEditingVoucher({ ...vch })}
                          title="Edit Voucher"
                          className="p-1.5 rounded-lg text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-500/15 transition-colors cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setDeletingVoucher(vch)}
                          title="Delete Voucher"
                          className="p-1.5 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/15 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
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

      <NewVoucherModal
        isOpen={isVoucherModalOpen}
        onClose={() => setIsVoucherModalOpen(false)}
        defaultType={defaultVoucherType}
      />

      {/* Edit Voucher Modal */}
      {editingVoucher && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 dark:bg-black/80 p-4 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#0f1423] border border-[#d6e0ed] dark:border-zinc-800 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden">
            <div className="bg-[#f8fafc] dark:bg-zinc-900/90 px-6 py-3.5 border-b border-[#d6e0ed] dark:border-zinc-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-600/15 border border-indigo-200 dark:border-indigo-500/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                  <Pencil className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-[#06204c] dark:text-zinc-100">
                    Edit Voucher • {editingVoucher.voucher_number}
                  </h2>
                  <p className="text-[11px] text-slate-500 dark:text-zinc-400 font-mono">
                    {editingVoucher.voucher_type} • {editingVoucher.account_name}
                  </p>
                </div>
              </div>
              <button onClick={() => setEditingVoucher(null)} className="text-slate-400 hover:text-[#06204c] dark:text-zinc-400 dark:hover:text-white p-1 rounded-lg cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateVoucher(editingVoucher.id, {
                  voucher_number: editingVoucher.voucher_number,
                  date: editingVoucher.date,
                  party_name: editingVoucher.party_name,
                  amount: Number(editingVoucher.amount) || 0,
                  reference_no: editingVoucher.reference_no,
                  narration: editingVoucher.narration,
                });
                setEditingVoucher(null);
              }}
              className="p-6 space-y-4 text-xs"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[#f8fafc] dark:bg-zinc-900/50 p-3.5 rounded-xl border border-[#d6e0ed] dark:border-zinc-800/80">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-zinc-300 mb-1">Voucher #</label>
                  <input type="text" value={editingVoucher.voucher_number} onChange={(e) => setEditingVoucher({ ...editingVoucher, voucher_number: e.target.value })} className="w-full bg-white dark:bg-zinc-900 border border-[#d6e0ed] dark:border-zinc-700/80 rounded-lg px-2.5 py-1.5 text-[#06204c] dark:text-white font-mono" required />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-zinc-300 mb-1">Posting Date</label>
                  <input type="date" value={editingVoucher.date} onChange={(e) => setEditingVoucher({ ...editingVoucher, date: e.target.value })} className="w-full bg-white dark:bg-zinc-900 border border-[#d6e0ed] dark:border-zinc-700/80 rounded-lg px-2.5 py-1.5 text-[#06204c] dark:text-white font-mono" required />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-zinc-300 mb-1">Amount (₹)</label>
                  <input type="number" min="0" value={editingVoucher.amount} onChange={(e) => setEditingVoucher({ ...editingVoucher, amount: Number(e.target.value) })} className="w-full bg-white dark:bg-zinc-900 border border-[#d6e0ed] dark:border-zinc-700/80 rounded-lg px-2.5 py-1.5 text-[#06204c] dark:text-white font-mono" required />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-zinc-300 mb-1">Party Name</label>
                  <input type="text" value={editingVoucher.party_name || ''} onChange={(e) => setEditingVoucher({ ...editingVoucher, party_name: e.target.value })} className="w-full bg-white dark:bg-zinc-900 border border-[#d6e0ed] dark:border-zinc-700/80 rounded-lg px-2.5 py-1.5 text-[#06204c] dark:text-white" />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-zinc-300 mb-1">Reference No</label>
                  <input type="text" value={editingVoucher.reference_no || ''} onChange={(e) => setEditingVoucher({ ...editingVoucher, reference_no: e.target.value })} className="w-full bg-white dark:bg-zinc-900 border border-[#d6e0ed] dark:border-zinc-700/80 rounded-lg px-2.5 py-1.5 text-[#06204c] dark:text-white font-mono" />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-zinc-300 mb-1">Narration</label>
                <input type="text" value={editingVoucher.narration || ''} onChange={(e) => setEditingVoucher({ ...editingVoucher, narration: e.target.value })} className="w-full bg-white dark:bg-zinc-900 border border-[#d6e0ed] dark:border-zinc-700/80 rounded-lg px-2.5 py-1.5 text-[#06204c] dark:text-white" />
              </div>
              <div className="flex justify-end gap-2.5 pt-3 border-t border-[#d6e0ed] dark:border-zinc-800">
                <button type="button" onClick={() => setEditingVoucher(null)} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-300 font-semibold rounded-lg cursor-pointer">Cancel</button>
                <button type="submit" className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-lg cursor-pointer">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Voucher Dialog */}
      {deletingVoucher && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 dark:bg-black/80 p-4 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#0f1423] border border-[#d6e0ed] dark:border-zinc-800 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
            <div className="p-6 space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 flex items-center justify-center text-rose-600 dark:text-rose-400 shrink-0">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#06204c] dark:text-zinc-100">Delete Voucher?</h3>
                  <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
                    Delete voucher <span className="font-mono font-semibold text-[#06204c] dark:text-white">{deletingVoucher.voucher_number}</span> ({formatINR(deletingVoucher.amount)})?
                  </p>
                </div>
              </div>
              <div className="flex justify-end gap-2.5 pt-2 border-t border-[#d6e0ed] dark:border-zinc-800">
                <button type="button" onClick={() => setDeletingVoucher(null)} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-300 text-xs font-semibold rounded-lg cursor-pointer">Cancel</button>
                <button type="button" onClick={() => { deleteVoucher(deletingVoucher.id); setDeletingVoucher(null); }} className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold rounded-lg cursor-pointer">Delete</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
