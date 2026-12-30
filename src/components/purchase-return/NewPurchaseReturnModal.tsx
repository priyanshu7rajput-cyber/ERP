'use client';

import React, { useState } from 'react';
import { useERP } from '@/context/ERPContext';
import { PurchaseReturn, TransactionItem } from '@/types/erp';
import { Undo2, X, Plus, Trash2 } from 'lucide-react';
import CustomSelect from '../ui/CustomSelect';

interface NewPurchaseReturnModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function NewPurchaseReturnModal({ isOpen, onClose }: NewPurchaseReturnModalProps) {
  const { parties, items, accounts, daybooks, activeCompany, activeBranch, addPurchaseReturn } = useERP();

  const vendors = parties.filter((p) => p.type === 'VENDOR' || p.type === 'BOTH');
  const prDaybooks = daybooks.filter(
    (d) => d.company_id === activeCompany.id && d.type === 'PURCHASE_RETURN'
  );

  const [daybookId, setDaybookId] = useState<string>('');
  const [daybookError, setDaybookError] = useState<string>('');
  const [vendorId, setVendorId] = useState<string>(vendors[0]?.id || '');
  const [returnNumber, setReturnNumber] = useState<string>(`DN-${Date.now().toString().slice(-4)}`);
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [originalBillNumber, setOriginalBillNumber] = useState<string>('');
  const [reason, setReason] = useState<string>('Damaged in transit / quality rejection');
  const [adjustmentStatus, setAdjustmentStatus] = useState<
    'DEBITED_TO_ACCOUNT' | 'CASH_RECEIVED' | 'BANK_RECEIVED'
  >('DEBITED_TO_ACCOUNT');
  const [adjustmentAccountId, setAdjustmentAccountId] = useState<string>(accounts[0]?.id || '');

  const [lineItems, setLineItems] = useState<
    { item_id: string; quantity: number; unit_price: number }[]
  >([
    {
      item_id: items[0]?.id || '',
      quantity: 1,
      unit_price: items[0]?.purchase_price || 0,
    },
  ]);

  if (!isOpen) return null;

  const selectedVendor = parties.find((p) => p.id === vendorId);

  const calculatedItems: TransactionItem[] = lineItems.map((li) => {
    const matchedItem = items.find((i) => i.id === li.item_id);
    const qty = Number(li.quantity) || 0;
    const price = Number(li.unit_price) || 0;
    const taxable = qty * price;
    const gstRate = matchedItem?.gst_rate || 18;
    const tax = (taxable * gstRate) / 100;

    return {
      item_id: li.item_id,
      item_name: matchedItem?.name || '',
      sku: matchedItem?.sku || '',
      hsn_code: matchedItem?.hsn_code || '9999',
      quantity: qty,
      unit: matchedItem?.unit || 'PCS',
      unit_price: price,
      discount_percent: 0,
      discount_amount: 0,
      taxable_amount: taxable,
      gst_rate: gstRate,
      cgst_amount: tax / 2,
      sgst_amount: tax / 2,
      igst_amount: 0,
      total_amount: taxable + tax,
    };
  });

  const subtotal = calculatedItems.reduce((acc, i) => acc + i.taxable_amount, 0);
  const totalTax = calculatedItems.reduce(
    (acc, i) => acc + (i.cgst_amount + i.sgst_amount + i.igst_amount),
    0
  );
  const grandTotal = Math.round(subtotal + totalTax);

  const handleAddItemRow = () => {
    const first = items[0];
    setLineItems([
      ...lineItems,
      { item_id: first?.id || '', quantity: 1, unit_price: first?.purchase_price || 0 },
    ]);
  };

  const handleRemoveItemRow = (index: number) => {
    if (lineItems.length <= 1) return;
    setLineItems(lineItems.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!daybookId) {
      setDaybookError('Please select a Purchase Return Daybook before saving.');
      return;
    }
    setDaybookError('');
    if (!selectedVendor) return;

    const selectedDaybook = prDaybooks.find((d) => d.id === daybookId);

    const newReturn: Omit<PurchaseReturn, 'id' | 'created_at'> = {
      return_number: returnNumber,
      original_bill_number: originalBillNumber || undefined,
      company_id: activeCompany.id,
      branch_id: activeBranch.id,
      daybook_id: selectedDaybook?.id,
      daybook_name: selectedDaybook?.name,
      vendor_id: selectedVendor.id,
      vendor_name: selectedVendor.name,
      vendor_gstin: selectedVendor.gstin,
      date,
      items: calculatedItems,
      subtotal,
      total_tax: totalTax,
      grand_total: grandTotal,
      reason,
      adjustment_status: adjustmentStatus,
      adjustment_account_id:
        adjustmentStatus !== 'DEBITED_TO_ACCOUNT' ? adjustmentAccountId : undefined,
    };

    addPurchaseReturn(newReturn);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 dark:bg-black/80 p-4 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white dark:bg-[#0f1423] border border-[#d6e0ed] dark:border-zinc-800 rounded-2xl w-full max-w-3xl shadow-2xl overflow-hidden my-8">
        <div className="bg-[#f8fafc] dark:bg-zinc-900/90 px-6 py-3.5 border-b border-[#d6e0ed] dark:border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-600/15 border border-amber-200 dark:border-amber-500/30 flex items-center justify-center text-amber-600 dark:text-amber-400 font-bold">
              <Undo2 className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-[#06204c] dark:text-zinc-100">Issue Purchase Return (Debit Note)</h2>
              <p className="text-[11px] text-slate-500 dark:text-zinc-400 font-mono">
                Returns goods to vendor & reverses ITC and payables
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-[#06204c] dark:text-zinc-400 dark:hover:text-white p-1 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Mandatory Purchase Return Daybook Selector */}
          <div className="bg-orange-50/70 dark:bg-orange-500/10 border border-orange-200 dark:border-orange-500/30 rounded-xl p-3">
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
                  compact
                  placeholder="Select Purchase Return Daybook..."
                  options={prDaybooks.map((d) => ({
                    value: d.id,
                    label: d.name,
                    sublabel: d.code || undefined,
                    badge: 'PURCHASE RETURN',
                    badgeTone: 'amber' as const,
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
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 bg-[#f8fafc] dark:bg-zinc-900/50 p-3.5 rounded-xl border border-[#d6e0ed] dark:border-zinc-800/80">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-zinc-300 mb-1">Vendor</label>
              <CustomSelect
                value={vendorId}
                onChange={setVendorId}
                compact
                options={vendors.map((v) => ({
                  value: v.id,
                  label: v.name,
                  sublabel: v.state,
                }))}
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-zinc-300 mb-1">Debit Note #</label>
              <input
                type="text"
                value={returnNumber}
                onChange={(e) => setReturnNumber(e.target.value)}
                className="w-full bg-white dark:bg-zinc-900 border border-[#d6e0ed] dark:border-zinc-700/80 rounded-lg px-2.5 py-1.5 text-xs text-[#06204c] dark:text-white font-mono"
                required
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-zinc-300 mb-1">Return Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-white dark:bg-zinc-900 border border-[#d6e0ed] dark:border-zinc-700/80 rounded-lg px-2.5 py-1.5 text-xs text-[#06204c] dark:text-white font-mono"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                Original Vendor Bill # (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. SUP-9921"
                value={originalBillNumber}
                onChange={(e) => setOriginalBillNumber(e.target.value)}
                className="w-full bg-white dark:bg-zinc-900 border border-[#d6e0ed] dark:border-zinc-700/80 rounded-lg px-2.5 py-1.5 text-xs text-[#06204c] dark:text-white placeholder-slate-400 dark:placeholder-zinc-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                Adjustment Method
              </label>
              <CustomSelect
                value={adjustmentStatus}
                onChange={(val) => setAdjustmentStatus(val as any)}
                compact
                options={[
                  { value: 'DEBITED_TO_ACCOUNT', label: 'Debit to Vendor Ledger (Deduct Payable)' },
                  { value: 'CASH_RECEIVED', label: 'Cash Refund Received' },
                  { value: 'BANK_RECEIVED', label: 'Bank Refund Received' },
                ]}
              />
            </div>
          </div>

          {/* Line items */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                Returned Items
              </span>
              <button
                type="button"
                onClick={handleAddItemRow}
                className="text-xs text-amber-600 hover:text-amber-500 dark:text-amber-400 dark:hover:text-amber-300 font-medium flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Row
              </button>
            </div>

            <div className="border border-[#d6e0ed] dark:border-zinc-800 rounded-xl overflow-x-auto bg-white dark:bg-zinc-900/40">
              <table className="w-full text-xs text-left">
                <thead className="bg-[#f8fafc] dark:bg-zinc-900/80 text-slate-500 dark:text-zinc-400 text-[10px] font-mono uppercase tracking-wider border-b border-[#d6e0ed] dark:border-zinc-800">
                  <tr>
                    <th className="py-2.5 px-3">Product</th>
                    <th className="py-2.5 px-3 text-center">Return Qty</th>
                    <th className="py-2.5 px-3 text-right">Cost Rate (₹)</th>
                    <th className="py-2.5 px-3 text-right">Total with GST (₹)</th>
                    <th className="py-2.5 px-2 w-8"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/80 text-slate-700 dark:text-zinc-300">
                  {lineItems.map((row, idx) => {
                    const calc = calculatedItems[idx];
                    return (
                      <tr key={idx}>
                        <td className="py-2 px-3">
                          <CustomSelect
                            value={row.item_id}
                            onChange={(val) => {
                              const itm = items.find((i) => i.id === val);
                              const updated = [...lineItems];
                              updated[idx] = {
                                ...updated[idx],
                                item_id: val,
                                unit_price: itm?.purchase_price || 0,
                              };
                              setLineItems(updated);
                            }}
                            compact
                            options={items.map((i) => ({
                              value: i.id,
                              label: i.name,
                              badge: `${i.current_stock} ${i.unit}`,
                              badgeTone: 'slate' as const,
                            }))}
                          />
                        </td>
                        <td className="py-2 px-3 text-center">
                          <input
                            type="number"
                            min="1"
                            value={row.quantity}
                            onChange={(e) => {
                              const updated = [...lineItems];
                              updated[idx].quantity = Number(e.target.value);
                              setLineItems(updated);
                            }}
                            className="w-16 bg-white dark:bg-zinc-900 border border-[#d6e0ed] dark:border-zinc-700/80 rounded px-2 py-1 text-xs text-center text-[#06204c] dark:text-white font-mono"
                          />
                        </td>
                        <td className="py-2 px-3 text-right">
                          <input
                            type="number"
                            value={row.unit_price}
                            onChange={(e) => {
                              const updated = [...lineItems];
                              updated[idx].unit_price = Number(e.target.value);
                              setLineItems(updated);
                            }}
                            className="w-24 bg-white dark:bg-zinc-900 border border-[#d6e0ed] dark:border-zinc-700/80 rounded px-2 py-1 text-xs text-right text-[#06204c] dark:text-white font-mono"
                          />
                        </td>
                        <td className="py-2 px-3 text-right font-mono font-bold text-[#06204c] dark:text-white tabular-nums">
                          ₹{calc?.total_amount.toFixed(2) || '0.00'}
                        </td>
                        <td className="py-2 px-2 text-center">
                          <button
                            type="button"
                            onClick={() => handleRemoveItemRow(idx)}
                            disabled={lineItems.length <= 1}
                            className="text-slate-400 dark:text-zinc-500 hover:text-rose-500 dark:hover:text-rose-400 disabled:opacity-20 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-700 dark:text-zinc-300 mb-1">
              Reason for Return
            </label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full bg-white dark:bg-zinc-900 border border-[#d6e0ed] dark:border-zinc-700/80 rounded-lg px-2.5 py-1.5 text-xs text-[#06204c] dark:text-white"
              required
            />
          </div>

          <div className="bg-[#f8fafc] dark:bg-zinc-900/70 p-3.5 rounded-xl flex justify-between items-center text-sm font-mono border border-[#d6e0ed] dark:border-zinc-800">
            <span className="font-semibold text-slate-700 dark:text-zinc-300">Total Debit Note Amount:</span>
            <span className="font-bold text-amber-600 dark:text-amber-400 text-lg tabular-nums">
              ₹{grandTotal.toLocaleString('en-IN')}
            </span>
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-300 text-xs font-semibold rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold rounded-lg shadow-xs cursor-pointer"
            >
              Post Debit Note & Deduct Stock
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
