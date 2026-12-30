'use client';

import React, { useState } from 'react';
import { useERP } from '@/context/ERPContext';
import { SaleReturn, TransactionItem } from '@/types/erp';
import { RotateCcw, X, Plus, Trash2 } from 'lucide-react';
import CustomSelect from '../ui/CustomSelect';

interface NewSalesReturnModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function NewSalesReturnModal({ isOpen, onClose }: NewSalesReturnModalProps) {
  const { parties, items, accounts, sales, daybooks, activeCompany, activeBranch, addSaleReturn } = useERP();

  const customers = parties.filter((p) => p.type === 'CUSTOMER' || p.type === 'BOTH');
  const srDaybooks = daybooks.filter(
    (d) => d.company_id === activeCompany.id && d.type === 'SALES_RETURN'
  );

  const [daybookId, setDaybookId] = useState<string>('');
  const [daybookError, setDaybookError] = useState<string>('');
  const [customerId, setCustomerId] = useState<string>(customers[0]?.id || '');
  const [returnNumber, setReturnNumber] = useState<string>(`CN-${Date.now().toString().slice(-4)}`);
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [originalInvoiceNumber, setOriginalInvoiceNumber] = useState<string>('');
  const [reason, setReason] = useState<string>('Defective goods or customer exchange');
  const [refundStatus, setRefundStatus] = useState<
    'CREDITED_TO_ACCOUNT' | 'CASH_REFUNDED' | 'BANK_REFUNDED'
  >('CREDITED_TO_ACCOUNT');
  const [refundAccountId, setRefundAccountId] = useState<string>(accounts[0]?.id || '');

  const [lineItems, setLineItems] = useState<
    { item_id: string; quantity: number; unit_price: number }[]
  >([
    {
      item_id: items[0]?.id || '',
      quantity: 1,
      unit_price: items[0]?.selling_price || 0,
    },
  ]);

  if (!isOpen) return null;

  const selectedCustomer = parties.find((p) => p.id === customerId);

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
  const totalTax = calculatedItems.reduce((acc, i) => acc + (i.cgst_amount + i.sgst_amount + i.igst_amount), 0);
  const grandTotal = Math.round(subtotal + totalTax);

  const handleAddItemRow = () => {
    const first = items[0];
    setLineItems([...lineItems, { item_id: first?.id || '', quantity: 1, unit_price: first?.selling_price || 0 }]);
  };

  const handleRemoveItemRow = (index: number) => {
    if (lineItems.length <= 1) return;
    setLineItems(lineItems.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!daybookId) {
      setDaybookError('Please select a Sales Return Daybook before saving.');
      return;
    }
    setDaybookError('');
    if (!selectedCustomer) return;

    const selectedDaybook = srDaybooks.find((d) => d.id === daybookId);

    const newReturn: Omit<SaleReturn, 'id' | 'created_at'> = {
      return_number: returnNumber,
      original_invoice_number: originalInvoiceNumber || undefined,
      company_id: activeCompany.id,
      branch_id: activeBranch.id,
      daybook_id: selectedDaybook?.id,
      daybook_name: selectedDaybook?.name,
      customer_id: selectedCustomer.id,
      customer_name: selectedCustomer.name,
      customer_gstin: selectedCustomer.gstin,
      date,
      items: calculatedItems,
      subtotal,
      total_tax: totalTax,
      grand_total: grandTotal,
      reason,
      refund_status: refundStatus,
      refund_account_id: refundStatus !== 'CREDITED_TO_ACCOUNT' ? refundAccountId : undefined,
    };

    addSaleReturn(newReturn);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 dark:bg-black/80 p-4 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white dark:bg-[#0f1423] border border-[#d6e0ed] dark:border-zinc-800 rounded-2xl w-full max-w-3xl shadow-2xl overflow-hidden my-8">
        <div className="bg-[#f8fafc] dark:bg-zinc-900/90 px-6 py-3.5 border-b border-[#d6e0ed] dark:border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-rose-50 dark:bg-rose-600/15 border border-rose-200 dark:border-rose-500/30 flex items-center justify-center text-rose-600 dark:text-rose-400 font-bold">
              <RotateCcw className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-[#06204c] dark:text-zinc-100">Issue Sales Return (Credit Note)</h2>
              <p className="text-[11px] text-slate-500 dark:text-zinc-400 font-mono">
                Goods inward reversal & customer ledger adjustment
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-[#06204c] dark:text-zinc-400 dark:hover:text-white p-1 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Mandatory Sales Return Daybook Selector */}
          <div className="bg-amber-50/70 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 rounded-xl p-3">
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
                  placeholder="Select Sales Return Daybook..."
                  options={srDaybooks.map((d) => ({
                    value: d.id,
                    label: d.name,
                    sublabel: d.code || undefined,
                    badge: 'SALES RETURN',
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
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-zinc-300 mb-1">Customer</label>
              <CustomSelect
                value={customerId}
                onChange={setCustomerId}
                compact
                options={customers.map((c) => ({
                  value: c.id,
                  label: c.name,
                  sublabel: c.state,
                }))}
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-zinc-300 mb-1">Credit Note #</label>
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
                Original Invoice # (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. INV-2026-001"
                value={originalInvoiceNumber}
                onChange={(e) => setOriginalInvoiceNumber(e.target.value)}
                className="w-full bg-white dark:bg-zinc-900 border border-[#d6e0ed] dark:border-zinc-700/80 rounded-lg px-2.5 py-1.5 text-xs text-[#06204c] dark:text-white placeholder-slate-400 dark:placeholder-zinc-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-zinc-300 mb-1">Settlement Method</label>
              <CustomSelect
                value={refundStatus}
                onChange={(val) => setRefundStatus(val as any)}
                compact
                options={[
                  { value: 'CREDITED_TO_ACCOUNT', label: 'Credit to Customer Ledger (Deduct Balance)' },
                  { value: 'CASH_REFUNDED', label: 'Instant Cash Payout' },
                  { value: 'BANK_REFUNDED', label: 'Bank Account Payout' },
                ]}
              />
            </div>
          </div>

          {/* Line items */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                Returned Products
              </span>
              <button
                type="button"
                onClick={handleAddItemRow}
                className="text-xs text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300 font-medium flex items-center gap-1 cursor-pointer"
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
                    <th className="py-2.5 px-3 text-right">Selling Rate (₹)</th>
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
                                unit_price: itm?.selling_price || 0,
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
            <label className="block text-[11px] font-semibold text-slate-700 dark:text-zinc-300 mb-1">Reason for Return</label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full bg-white dark:bg-zinc-900 border border-[#d6e0ed] dark:border-zinc-700/80 rounded-lg px-2.5 py-1.5 text-xs text-[#06204c] dark:text-white"
              required
            />
          </div>

          <div className="bg-[#f8fafc] dark:bg-zinc-900/70 p-3.5 rounded-xl flex justify-between items-center text-sm font-mono border border-[#d6e0ed] dark:border-zinc-800">
            <span className="font-semibold text-slate-700 dark:text-zinc-300">Total Credit Note Value:</span>
            <span className="font-bold text-rose-600 dark:text-rose-400 text-lg tabular-nums">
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
              className="px-5 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold rounded-lg shadow-xs cursor-pointer"
            >
              Post Credit Note & Restock
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
