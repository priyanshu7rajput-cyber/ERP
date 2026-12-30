'use client';

import React, { useState } from 'react';
import { useERP } from '@/context/ERPContext';
import { Voucher, VoucherType } from '@/types/erp';
import { Landmark, X, ArrowUpRight, ArrowDownLeft, ArrowLeftRight, ChevronDown, Check } from 'lucide-react';

interface SelectOption {
  value: string;
  label: string;
  badge?: string;
  badgeTone?: 'emerald' | 'rose' | 'blue' | 'slate';
  sublabel?: string;
}

function CustomSelect({
  value,
  onChange,
  options,
  placeholder = 'Select option',
}: {
  value: string;
  onChange: (val: string) => void;
  options: SelectOption[];
  placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    if (open) document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [open]);

  const selected = options.find((o) => o.value === value);

  const badgeClass = (tone?: SelectOption['badgeTone']) => {
    if (tone === 'emerald')
      return 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30';
    if (tone === 'rose')
      return 'bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-500/30';
    if (tone === 'blue')
      return 'bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-500/30';
    return 'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 border-slate-200 dark:border-zinc-700';
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`w-full flex items-center justify-between gap-2 bg-white dark:bg-zinc-900 border rounded-xl px-3 py-2 text-xs text-left transition-all cursor-pointer ${
          open
            ? 'border-indigo-500 ring-2 ring-indigo-500/15'
            : 'border-[#d6e0ed] dark:border-zinc-700/80 hover:border-slate-300 dark:hover:border-zinc-600'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-semibold text-[#06204c] dark:text-white truncate">
            {selected?.label || placeholder}
          </span>
          {selected?.sublabel && (
            <span className="text-[10px] font-mono text-slate-400 dark:text-zinc-500 shrink-0">
              {selected.sublabel}
            </span>
          )}
        </div>
        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180 text-indigo-500' : ''
          }`}
        />
      </button>

      {open && (
        <div className="absolute left-0 right-0 mt-1.5 bg-white dark:bg-[#131c2e] border border-[#d6e0ed] dark:border-zinc-700 rounded-xl shadow-[0_14px_38px_-10px_rgba(6,39,87,0.22)] p-1.5 z-50 max-h-56 overflow-y-auto animate-in fade-in zoom-in-95 duration-100">
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs text-left transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-indigo-50 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-200 font-semibold'
                    : 'text-slate-700 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-zinc-800'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${
                      isSelected
                        ? 'bg-indigo-600 text-white'
                        : 'border border-slate-200 dark:border-zinc-700'
                    }`}
                  >
                    {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate">{opt.label}</div>
                    {opt.sublabel && (
                      <div className="text-[10px] font-mono text-slate-400 dark:text-zinc-500">
                        {opt.sublabel}
                      </div>
                    )}
                  </div>
                </div>
                {opt.badge && (
                  <span
                    className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border shrink-0 ${badgeClass(
                      opt.badgeTone
                    )}`}
                  >
                    {opt.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

interface NewVoucherModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultType?: VoucherType;
}

export default function NewVoucherModal({ isOpen, onClose, defaultType = 'RECEIPT' }: NewVoucherModalProps) {
  const { parties, accounts, daybooks, activeCompany, activeBranch, addVoucher } = useERP();

  const [voucherType, setVoucherType] = useState<VoucherType>(defaultType);
  const [voucherNumber, setVoucherNumber] = useState<string>(
    `${defaultType === 'RECEIPT' ? 'RCP' : defaultType === 'PAYMENT' ? 'PAY' : 'CNT'}-${Date.now().toString().slice(-4)}`
  );
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [accountId, setAccountId] = useState<string>(accounts[0]?.id || '');
  const [daybookId, setDaybookId] = useState<string>('');
  const [daybookError, setDaybookError] = useState<string>('');

  const selectedSourceAcc = accounts.find((a) => a.id === accountId);
  const expectedDaybookType = selectedSourceAcc?.type === 'BANK' ? 'BANK' : 'CASH';
  const filteredVoucherDaybooks = daybooks.filter(
    (d) => d.company_id === activeCompany.id && d.type === expectedDaybookType
  );
  const [toAccountId, setToAccountId] = useState<string>(accounts[1]?.id || accounts[0]?.id || '');
  const [partyId, setPartyId] = useState<string>(parties[0]?.id || '');
  const [amount, setAmount] = useState<number>(10000);
  const [paymentMode, setPaymentMode] = useState<'CASH' | 'NEFT_RTGS' | 'CHEQUE' | 'UPI'>('UPI');
  const [referenceNo, setReferenceNo] = useState<string>('');
  const [narration, setNarration] = useState<string>('');

  if (!isOpen) return null;

  const relevantParties =
    voucherType === 'RECEIPT'
      ? parties.filter((p) => p.type === 'CUSTOMER' || p.type === 'BOTH')
      : parties.filter((p) => p.type === 'VENDOR' || p.type === 'BOTH');

  const selectedAccount = accounts.find((a) => a.id === accountId);
  const selectedToAccount = accounts.find((a) => a.id === toAccountId);
  const selectedParty = parties.find((p) => p.id === partyId);

  const handleTypeChange = (type: VoucherType) => {
    setVoucherType(type);
    const prefix = type === 'RECEIPT' ? 'RCP' : type === 'PAYMENT' ? 'PAY' : 'CNT';
    setVoucherNumber(`${prefix}-${Date.now().toString().slice(-4)}`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!daybookId) {
      setDaybookError(`Please select a ${expectedDaybookType === 'BANK' ? 'Bank' : 'Cash'} Daybook before saving.`);
      return;
    }
    setDaybookError('');
    const selectedDaybook = filteredVoucherDaybooks.find((d) => d.id === daybookId);
    if (!selectedAccount) return;

    const newVoucher: Omit<Voucher, 'id' | 'created_at'> = {
      voucher_number: voucherNumber,
      company_id: activeCompany.id,
      branch_id: activeBranch.id,
      daybook_id: selectedDaybook?.id,
      daybook_name: selectedDaybook?.name,
      voucher_type: voucherType,
      date,
      account_id: selectedAccount.id,
      account_name: selectedAccount.name,
      to_account_id: voucherType === 'CONTRA' ? selectedToAccount?.id : undefined,
      to_account_name: voucherType === 'CONTRA' ? selectedToAccount?.name : undefined,
      party_id: voucherType !== 'CONTRA' ? selectedParty?.id : undefined,
      party_name: voucherType !== 'CONTRA' ? selectedParty?.name : undefined,
      amount,
      payment_mode: paymentMode,
      reference_no: referenceNo || undefined,
      narration: narration || `${voucherType} entry of ₹${amount}`,
    };

    addVoucher(newVoucher);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 dark:bg-black/80 p-4 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white dark:bg-[#0f1423] border border-[#d6e0ed] dark:border-zinc-800 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden my-8">
        {/* Header */}
        <div className="bg-[#f8fafc] dark:bg-zinc-900/90 px-6 py-3.5 border-b border-[#d6e0ed] dark:border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold ${
                voucherType === 'RECEIPT'
                  ? 'bg-emerald-50 dark:bg-emerald-600/20 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30'
                  : voucherType === 'PAYMENT'
                  ? 'bg-rose-50 dark:bg-rose-600/20 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-500/30'
                  : 'bg-cyan-50 dark:bg-cyan-600/20 text-cyan-600 dark:text-cyan-400 border border-cyan-200 dark:border-cyan-500/30'
              }`}
            >
              <Landmark className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-[#06204c] dark:text-zinc-100">Post Financial Voucher</h2>
              <p className="text-[11px] text-slate-500 dark:text-zinc-400 font-mono">
                {activeCompany.name} • {activeBranch.code}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-[#06204c] dark:text-zinc-400 dark:hover:text-white p-1 rounded-lg hover:bg-slate-200 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Mandatory Cash / Bank Daybook Selector */}
          <div className="bg-emerald-50/70 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 rounded-xl p-3">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
              <label className="text-[11px] font-bold text-[#06204c] dark:text-zinc-200 whitespace-nowrap shrink-0">
                Daybook <span className="text-rose-500">*</span>
              </label>
              <div className="flex-1">
                <CustomSelect
                  value={daybookId}
                  onChange={(val) => {
                    setDaybookId(val);
                    setDaybookError('');
                  }}
                  placeholder={`Select ${expectedDaybookType === 'BANK' ? 'Bank' : 'Cash'} Daybook...`}
                  options={filteredVoucherDaybooks.map((d) => ({
                    value: d.id,
                    label: d.name,
                    sublabel: d.code || undefined,
                    badge: expectedDaybookType,
                    badgeTone: 'emerald' as const,
                  }))}
                />
              </div>
            </div>
            {daybookError && (
              <p className="mt-1.5 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                {daybookError}
              </p>
            )}
          </div>
          {/* Segmented Type Toggle */}
          <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#f2f6fc] dark:bg-zinc-900 border border-[#d6e0ed] dark:border-zinc-800 rounded-xl">
            <button
              type="button"
              onClick={() => handleTypeChange('RECEIPT')}
              className={`py-2 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                voucherType === 'RECEIPT'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-[#06204c] dark:text-zinc-400 dark:hover:text-white'
              }`}
            >
              <ArrowDownLeft className="w-3.5 h-3.5" />
              <span>Receipt (Inflow)</span>
            </button>

            <button
              type="button"
              onClick={() => handleTypeChange('PAYMENT')}
              className={`py-2 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                voucherType === 'PAYMENT'
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-[#06204c] dark:text-zinc-400 dark:hover:text-white'
              }`}
            >
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>Payment (Outflow)</span>
            </button>

            <button
              type="button"
              onClick={() => handleTypeChange('CONTRA')}
              className={`py-2 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                voucherType === 'CONTRA'
                  ? 'bg-cyan-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-[#06204c] dark:text-zinc-400 dark:hover:text-white'
              }`}
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
              <span>Contra (Transfer)</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-zinc-300 mb-1">Voucher Number</label>
              <input
                type="text"
                value={voucherNumber}
                onChange={(e) => setVoucherNumber(e.target.value)}
                className="w-full bg-white dark:bg-zinc-900 border border-[#d6e0ed] dark:border-zinc-700/80 rounded-lg px-2.5 py-1.5 text-xs text-[#06204c] dark:text-white font-mono focus:outline-none focus:border-indigo-500"
                required
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-zinc-300 mb-1">Posting Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-white dark:bg-zinc-900 border border-[#d6e0ed] dark:border-zinc-700/80 rounded-lg px-2.5 py-1.5 text-xs text-[#06204c] dark:text-white font-mono focus:outline-none"
                required
              />
            </div>
          </div>

          {/* Account & Party selection */}
          {voucherType === 'CONTRA' ? (
            <div className="space-y-3 bg-[#f8fafc] dark:bg-zinc-900/50 p-4 rounded-xl border border-[#d6e0ed] dark:border-zinc-800/80">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[11px] font-semibold text-slate-700 dark:text-zinc-300">
                    From Account (Source)
                  </label>
                  {(() => {
                    const acc = accounts.find((a) => a.id === accountId);
                    return acc ? (
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-white dark:bg-zinc-800 border border-[#d6e0ed] dark:border-zinc-700 text-slate-700 dark:text-zinc-200">
                        Bal: ₹{acc.current_balance.toLocaleString('en-IN')}
                      </span>
                    ) : null;
                  })()}
                </div>
                <CustomSelect
                  value={accountId}
                  onChange={setAccountId}
                  options={accounts.map((a) => ({
                    value: a.id,
                    label: a.name,
                    sublabel: a.type,
                    badge: `₹${a.current_balance.toLocaleString('en-IN')}`,
                    badgeTone: 'slate' as const,
                  }))}
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[11px] font-semibold text-slate-700 dark:text-zinc-300">
                    To Account (Destination)
                  </label>
                  {(() => {
                    const acc = accounts.find((a) => a.id === toAccountId);
                    return acc ? (
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-white dark:bg-zinc-800 border border-[#d6e0ed] dark:border-zinc-700 text-slate-700 dark:text-zinc-200">
                        Bal: ₹{acc.current_balance.toLocaleString('en-IN')}
                      </span>
                    ) : null;
                  })()}
                </div>
                <CustomSelect
                  value={toAccountId}
                  onChange={setToAccountId}
                  options={accounts
                    .filter((a) => a.id !== accountId)
                    .map((a) => ({
                      value: a.id,
                      label: a.name,
                      sublabel: a.type,
                      badge: `₹${a.current_balance.toLocaleString('en-IN')}`,
                      badgeTone: 'slate' as const,
                    }))}
                />
              </div>
            </div>
          ) : (
            <div className="space-y-3 bg-[#f8fafc] dark:bg-zinc-900/50 p-4 rounded-xl border border-[#d6e0ed] dark:border-zinc-800/80">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[11px] font-semibold text-slate-700 dark:text-zinc-300">
                    {voucherType === 'RECEIPT' ? 'Deposit To Account' : 'Paid From Account'}
                  </label>
                  {(() => {
                    const acc = accounts.find((a) => a.id === accountId);
                    return acc ? (
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300">
                        Available: ₹{acc.current_balance.toLocaleString('en-IN')}
                      </span>
                    ) : null;
                  })()}
                </div>
                <CustomSelect
                  value={accountId}
                  onChange={setAccountId}
                  options={accounts.map((a) => ({
                    value: a.id,
                    label: a.name,
                    sublabel: a.type,
                    badge: `₹${a.current_balance.toLocaleString('en-IN')}`,
                    badgeTone: 'emerald' as const,
                  }))}
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[11px] font-semibold text-slate-700 dark:text-zinc-300">
                    {voucherType === 'RECEIPT' ? 'Received From (Customer)' : 'Paid To (Vendor)'}
                  </label>
                  {(() => {
                    const pty = relevantParties.find((p) => p.id === partyId);
                    return pty ? (
                      <span
                        className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${
                          pty.current_balance < 0
                            ? 'bg-rose-50 dark:bg-rose-500/15 border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-300'
                            : 'bg-blue-50 dark:bg-blue-500/15 border-blue-200 dark:border-blue-500/30 text-blue-700 dark:text-blue-300'
                        }`}
                      >
                        Balance: ₹{Math.abs(pty.current_balance).toLocaleString('en-IN')}{' '}
                        {pty.current_balance < 0 ? 'Cr' : 'Dr'}
                      </span>
                    ) : null;
                  })()}
                </div>
                <CustomSelect
                  value={partyId}
                  onChange={setPartyId}
                  options={relevantParties.map((p) => ({
                    value: p.id,
                    label: p.name,
                    badge: `₹${Math.abs(p.current_balance).toLocaleString('en-IN')} ${p.current_balance < 0 ? 'Cr' : 'Dr'}`,
                    badgeTone: p.current_balance < 0 ? ('rose' as const) : ('blue' as const),
                  }))}
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                Transaction Amount (₹)
              </label>
              <input
                type="number"
                min="1"
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                className="w-full bg-white dark:bg-zinc-900 border border-[#d6e0ed] dark:border-zinc-700/80 rounded-lg px-2.5 py-1.5 text-sm font-bold text-[#06204c] dark:text-white font-mono"
                required
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-zinc-300 mb-1">Payment Mode</label>
              <CustomSelect
                value={paymentMode}
                onChange={(val) => setPaymentMode(val as any)}
                options={[
                  { value: 'UPI', label: 'UPI (Immediate Transfer)' },
                  { value: 'NEFT_RTGS', label: 'NEFT / RTGS / IMPS' },
                  { value: 'CHEQUE', label: 'Bank Cheque' },
                  { value: 'CASH', label: 'Cash in Hand' },
                ]}
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-700 dark:text-zinc-300 mb-1">
              UTR # / Cheque # / Reference
            </label>
            <input
              type="text"
              placeholder="e.g. UTR89123891829 or Cheque #002198"
              value={referenceNo}
              onChange={(e) => setReferenceNo(e.target.value)}
              className="w-full bg-white dark:bg-zinc-900 border border-[#d6e0ed] dark:border-zinc-700/80 rounded-lg px-2.5 py-1.5 text-xs text-[#06204c] dark:text-white placeholder-slate-400 dark:placeholder-zinc-500 font-mono"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-700 dark:text-zinc-300 mb-1">Narration / Memo</label>
            <input
              type="text"
              placeholder="e.g. Cleared payment against invoice balance"
              value={narration}
              onChange={(e) => setNarration(e.target.value)}
              className="w-full bg-white dark:bg-zinc-900 border border-[#d6e0ed] dark:border-zinc-700/80 rounded-lg px-2.5 py-1.5 text-xs text-[#06204c] dark:text-white placeholder-slate-400 dark:placeholder-zinc-500"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-[#d6e0ed] dark:border-zinc-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-300 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className={`px-5 py-2 text-white text-xs font-semibold rounded-lg shadow-xs cursor-pointer transition-all ${
                voucherType === 'RECEIPT'
                  ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/30'
                  : voucherType === 'PAYMENT'
                  ? 'bg-rose-600 hover:bg-rose-500 shadow-rose-600/30'
                  : 'bg-cyan-600 hover:bg-cyan-500 shadow-cyan-600/30'
              }`}
            >
              Post Ledger Entry
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
