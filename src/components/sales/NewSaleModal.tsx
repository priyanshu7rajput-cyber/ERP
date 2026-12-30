'use client';

import React, { useState } from 'react';
import { useERP } from '@/context/ERPContext';
import { TransactionItem, SaleInvoice } from '@/types/erp';
import { Plus, Trash2, X, Calculator, IndianRupee, Store, Building2, Check, Hash } from 'lucide-react';
import SerialNumberModal from '../inventory/SerialNumberModal';
import CustomSelect from '../ui/CustomSelect';

interface NewSaleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (invoice: SaleInvoice) => void;
}

export default function NewSaleModal({ isOpen, onClose, onSuccess }: NewSaleModalProps) {
  const { parties, items, accounts, daybooks, activeCompany, activeBranch, addSale } = useERP();

  const customers = parties.filter((p) => p.type === 'CUSTOMER' || p.type === 'BOTH');
  const salesDaybooks = daybooks.filter(
    (d) => d.company_id === activeCompany.id && d.type === 'SALES'
  );

  const [daybookId, setDaybookId] = useState<string>('');
  const [daybookError, setDaybookError] = useState<string>('');
  const [customerId, setCustomerId] = useState<string>(customers[0]?.id || '');
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [dueDate, setDueDate] = useState<string>(
    new Date(Date.now() + 15 * 86400000).toISOString().split('T')[0]
  );
  const [invoiceNumber, setInvoiceNumber] = useState<string>(
    `INV-${Date.now().toString().slice(-4)}`
  );
  const [notes, setNotes] = useState<string>('Standard 15-day commercial terms apply.');
  const [paymentAccountId, setPaymentAccountId] = useState<string>(accounts[0]?.id || '');
  const [paidAmount, setPaidAmount] = useState<number>(0);

  const [lineItems, setLineItems] = useState<
    {
      item_id: string;
      quantity: number;
      unit_price: number;
      discount_percent: number;
      serial_numbers?: string[];
    }[]
  >([
    {
      item_id: items[0]?.id || '',
      quantity: 1,
      unit_price: items[0]?.selling_price || 0,
      discount_percent: 0,
      serial_numbers: [],
    },
  ]);

  const [serialModalRowIdx, setSerialModalRowIdx] = useState<number | null>(null);

  if (!isOpen) return null;

  const selectedCustomer = parties.find((p) => p.id === customerId);

  const isInterState =
    selectedCustomer &&
    selectedCustomer.state_code &&
    selectedCustomer.state_code !== activeCompany.state_code;

  const calculatedItems: TransactionItem[] = lineItems.map((li) => {
    const matchedItem = items.find((i) => i.id === li.item_id);
    const qty = Number(li.quantity) || 0;
    const price = Number(li.unit_price) || 0;
    const discPct = Number(li.discount_percent) || 0;

    const baseAmount = qty * price;
    const discountAmount = (baseAmount * discPct) / 100;
    const taxableAmount = Math.max(0, baseAmount - discountAmount);

    const gstRate = matchedItem?.gst_rate || 18;
    let cgst = 0;
    let sgst = 0;
    let igst = 0;

    if (isInterState) {
      igst = (taxableAmount * gstRate) / 100;
    } else {
      cgst = (taxableAmount * (gstRate / 2)) / 100;
      sgst = (taxableAmount * (gstRate / 2)) / 100;
    }

    const totalAmount = taxableAmount + cgst + sgst + igst;

    return {
      item_id: li.item_id,
      item_name: matchedItem?.name || 'Selected Item',
      sku: matchedItem?.sku || '',
      hsn_code: matchedItem?.hsn_code || '9999',
      quantity: qty,
      unit: matchedItem?.unit || 'PCS',
      unit_price: price,
      discount_percent: discPct,
      discount_amount: discountAmount,
      taxable_amount: taxableAmount,
      gst_rate: gstRate,
      cgst_amount: cgst,
      sgst_amount: sgst,
      igst_amount: igst,
      total_amount: totalAmount,
      serial_numbers: matchedItem?.item_type === 'SERIAL' ? (li.serial_numbers || []) : undefined,
    };
  });

  const subtotal = calculatedItems.reduce((acc, i) => acc + i.taxable_amount, 0);
  const totalDiscount = calculatedItems.reduce((acc, i) => acc + i.discount_amount, 0);
  const totalCgst = calculatedItems.reduce((acc, i) => acc + i.cgst_amount, 0);
  const totalSgst = calculatedItems.reduce((acc, i) => acc + i.sgst_amount, 0);
  const totalIgst = calculatedItems.reduce((acc, i) => acc + i.igst_amount, 0);
  const totalTax = totalCgst + totalSgst + totalIgst;
  const rawTotal = subtotal + totalTax;
  const grandTotal = Math.round(rawTotal);
  const roundOff = Number((grandTotal - rawTotal).toFixed(2));
  const balanceDue = Math.max(0, grandTotal - paidAmount);

  const handleAddItemRow = () => {
    const firstItem = items[0];
    setLineItems([
      ...lineItems,
      {
        item_id: firstItem ? firstItem.id : '',
        quantity: 1,
        unit_price: firstItem ? firstItem.selling_price : 0,
        discount_percent: 0,
      },
    ]);
  };

  const handleRemoveItemRow = (index: number) => {
    if (lineItems.length <= 1) return;
    setLineItems(lineItems.filter((_, i) => i !== index));
  };

  const handleItemSelect = (index: number, itemId: string) => {
    const product = items.find((i) => i.id === itemId);
    const updated = [...lineItems];
    updated[index] = {
      ...updated[index],
      item_id: itemId,
      unit_price: product ? product.selling_price : 0,
      serial_numbers: [],
    };
    setLineItems(updated);
    if (product?.item_type === 'SERIAL') {
      setSerialModalRowIdx(index);
    }
  };

  const handleRowChange = (index: number, field: string, val: number) => {
    const updated = [...lineItems];
    updated[index] = {
      ...updated[index],
      [field]: val,
    };
    setLineItems(updated);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!daybookId) {
      setDaybookError('Please select a Sales Daybook before saving this invoice.');
      return;
    }
    setDaybookError('');
    if (!selectedCustomer) return;

    const selectedDaybook = salesDaybooks.find((d) => d.id === daybookId);

    let paymentStatus: 'PAID' | 'PARTIAL' | 'UNPAID' = 'UNPAID';
    if (paidAmount >= grandTotal) {
      paymentStatus = 'PAID';
    } else if (paidAmount > 0) {
      paymentStatus = 'PARTIAL';
    }

    const newInvoice: Omit<SaleInvoice, 'id' | 'created_at'> = {
      invoice_number: invoiceNumber,
      company_id: activeCompany.id,
      branch_id: activeBranch.id,
      daybook_id: selectedDaybook?.id,
      daybook_name: selectedDaybook?.name,
      customer_id: selectedCustomer.id,
      customer_name: selectedCustomer.name,
      customer_gstin: selectedCustomer.gstin,
      customer_state: selectedCustomer.state,
      date,
      due_date: dueDate,
      items: calculatedItems,
      subtotal,
      total_discount: totalDiscount,
      total_cgst: totalCgst,
      total_sgst: totalSgst,
      total_igst: totalIgst,
      total_tax: totalTax,
      round_off: roundOff,
      grand_total: grandTotal,
      paid_amount: paidAmount,
      balance_due: balanceDue,
      payment_status: paymentStatus,
      payment_account_id: paidAmount > 0 ? paymentAccountId : undefined,
      notes,
    };

    addSale(newInvoice);
    onSuccess({
      ...newInvoice,
      id: `sale-${Date.now()}`,
      created_at: new Date().toISOString(),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 dark:bg-black/80 p-4 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white dark:bg-[#0f1423] border border-[#d6e0ed] dark:border-zinc-800 rounded-2xl w-full max-w-4xl shadow-2xl my-8 overflow-hidden">
        {/* Terminal Header */}
        <div className="bg-[#f8fafc] dark:bg-zinc-900/90 px-6 py-3.5 border-b border-[#d6e0ed] dark:border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-600/15 border border-indigo-200 dark:border-indigo-500/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold">
              <Calculator className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-[#06204c] dark:text-zinc-100">Issue GST Tax Invoice</h2>
              <p className="text-[11px] text-slate-500 dark:text-zinc-400 font-mono">
                {activeCompany.name} • Branch: {activeBranch.code} ({activeBranch.state})
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-[#06204c] dark:text-zinc-400 dark:hover:text-white p-1 rounded-lg hover:bg-slate-200 dark:hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Mandatory Sales Daybook Selector */}
          <div className="bg-blue-50/70 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/30 rounded-xl p-3">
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
                  placeholder="Select Sales Daybook..."
                  options={salesDaybooks.map((d) => ({
                    value: d.id,
                    label: d.name,
                    sublabel: d.code || undefined,
                    badge: 'SALES',
                    badgeTone: 'blue' as const,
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
          {/* Top metadata grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 bg-[#f8fafc] dark:bg-zinc-900/50 p-3.5 rounded-xl border border-[#d6e0ed] dark:border-zinc-800/80">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                Buyer / Customer
              </label>
              <CustomSelect
                value={customerId}
                onChange={setCustomerId}
                compact
                options={customers.map((c) => ({
                  value: c.id,
                  label: c.name,
                  sublabel: c.gstin ? `${c.gstin.slice(0, 8)}...` : 'Consumer',
                  badge: c.state,
                  badgeTone: 'blue' as const,
                }))}
              />
              {selectedCustomer && (
                <div className="text-[10px] text-slate-500 dark:text-zinc-400 mt-1 flex justify-between font-mono">
                  <span>GST: {selectedCustomer.gstin || 'Unregistered'}</span>
                  <span className={isInterState ? 'text-amber-600 dark:text-amber-400 font-semibold' : 'text-emerald-600 dark:text-emerald-400'}>
                    {isInterState ? 'Inter-State (IGST)' : 'Intra-State (CGST+SGST)'}
                  </span>
                </div>
              )}
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                Invoice Number
              </label>
              <input
                type="text"
                value={invoiceNumber}
                onChange={(e) => setInvoiceNumber(e.target.value)}
                className="w-full bg-white dark:bg-zinc-900 border border-[#d6e0ed] dark:border-zinc-700/80 rounded-lg px-2.5 py-1.5 text-xs text-[#06204c] dark:text-white font-mono focus:outline-none focus:border-indigo-500"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-zinc-300 mb-1">Issue Date</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-white dark:bg-zinc-900 border border-[#d6e0ed] dark:border-zinc-700/80 rounded-lg px-2 py-1.5 text-xs text-[#06204c] dark:text-white font-mono focus:outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-zinc-300 mb-1">Due Date</label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full bg-white dark:bg-zinc-900 border border-[#d6e0ed] dark:border-zinc-700/80 rounded-lg px-2 py-1.5 text-xs text-[#06204c] dark:text-white font-mono focus:outline-none"
                  required
                />
              </div>
            </div>
          </div>

          {/* Line items table */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                Invoice Line Particulars
              </span>
              <button
                type="button"
                onClick={handleAddItemRow}
                className="flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300 font-medium cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Item Line</span>
              </button>
            </div>

            <div className="overflow-x-auto border border-[#d6e0ed] dark:border-zinc-800 rounded-xl bg-white dark:bg-zinc-900/40">
              <table className="w-full text-xs text-left">
                <thead className="bg-[#f8fafc] dark:bg-zinc-900/80 text-slate-500 dark:text-zinc-400 text-[10px] font-mono uppercase tracking-wider border-b border-[#d6e0ed] dark:border-zinc-800">
                  <tr>
                    <th className="py-2.5 px-3 w-5/12">Product Description</th>
                    <th className="py-2.5 px-3 w-2/12">HSN / Tax</th>
                    <th className="py-2.5 px-3 w-1/12 text-center">Qty</th>
                    <th className="py-2.5 px-3 w-2/12 text-right">Unit Rate (₹)</th>
                    <th className="py-2.5 px-3 w-1/12 text-center">Disc%</th>
                    <th className="py-2.5 px-3 w-2/12 text-right">Line Total (₹)</th>
                    <th className="py-2.5 px-2 w-8"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/80">
                  {lineItems.map((row, idx) => {
                    const matched = items.find((i) => i.id === row.item_id);
                    const calc = calculatedItems[idx];

                    return (
                      <tr key={idx} className="hover:bg-[#f2f6fc] dark:hover:bg-zinc-800/30">
                        <td className="py-2 px-3">
                          <CustomSelect
                            value={row.item_id}
                            onChange={(val) => handleItemSelect(idx, val)}
                            compact
                            options={items.map((i) => ({
                              value: i.id,
                              label: i.name,
                              sublabel: i.item_type === 'SERIAL' ? `SERIAL • ${i.sku}` : i.sku,
                              badge: `${i.current_stock} ${i.unit}`,
                              badgeTone: i.current_stock <= i.reorder_level ? ('amber' as const) : ('slate' as const),
                            }))}
                          />
                          {matched?.item_type === 'SERIAL' && (
                            <button
                              type="button"
                              onClick={() => setSerialModalRowIdx(idx)}
                              className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200 dark:border-indigo-500/30 text-[10px] font-mono font-bold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 cursor-pointer"
                            >
                              <Hash className="w-3 h-3" />
                              <span>
                                {(row.serial_numbers || []).length > 0
                                  ? `${row.serial_numbers!.length} S/N Selected — Change`
                                  : 'Select Serial Numbers'}
                              </span>
                            </button>
                          )}
                        </td>

                        <td className="py-2 px-3 text-slate-500 dark:text-zinc-400 font-mono text-[11px]">
                          <div>HSN: {matched?.hsn_code || '---'}</div>
                          <div className="text-indigo-600 dark:text-indigo-400 font-medium">{matched?.gst_rate || 18}% GST</div>
                        </td>

                        <td className="py-2 px-3 text-center">
                          <input
                            type="number"
                            min="1"
                            value={row.quantity}
                            onChange={(e) => handleRowChange(idx, 'quantity', Number(e.target.value))}
                            className="w-16 bg-white dark:bg-zinc-900 border border-[#d6e0ed] dark:border-zinc-700/80 rounded px-2 py-1 text-xs text-center text-[#06204c] dark:text-white font-mono focus:outline-none"
                            required
                          />
                        </td>

                        <td className="py-2 px-3 text-right">
                          <input
                            type="number"
                            step="0.01"
                            value={row.unit_price}
                            onChange={(e) => handleRowChange(idx, 'unit_price', Number(e.target.value))}
                            className="w-24 bg-white dark:bg-zinc-900 border border-[#d6e0ed] dark:border-zinc-700/80 rounded px-2 py-1 text-xs text-right text-[#06204c] dark:text-white font-mono focus:outline-none"
                            required
                          />
                        </td>

                        <td className="py-2 px-3 text-center">
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={row.discount_percent}
                            onChange={(e) =>
                              handleRowChange(idx, 'discount_percent', Number(e.target.value))
                            }
                            className="w-14 bg-white dark:bg-zinc-900 border border-[#d6e0ed] dark:border-zinc-700/80 rounded px-1.5 py-1 text-xs text-center text-[#06204c] dark:text-white font-mono focus:outline-none"
                          />
                        </td>

                        <td className="py-2 px-3 text-right font-mono font-semibold text-[#06204c] dark:text-zinc-100 tabular-nums">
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

          {/* Payment & Ledger Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
            <div className="bg-[#f8fafc] dark:bg-zinc-900/50 p-4 rounded-xl border border-[#d6e0ed] dark:border-zinc-800/80 space-y-3">
              <h4 className="text-xs font-semibold text-[#06204c] dark:text-zinc-200 uppercase tracking-wider font-mono">
                Collection & Settlement
              </h4>

              <div>
                <label className="block text-[11px] text-slate-500 dark:text-zinc-400 mb-1">
                  Immediate Collection Received (₹)
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    min="0"
                    max={grandTotal}
                    value={paidAmount}
                    onChange={(e) => setPaidAmount(Number(e.target.value))}
                    className="w-full bg-white dark:bg-zinc-900 border border-[#d6e0ed] dark:border-zinc-700/80 rounded-lg px-2.5 py-1.5 text-xs text-[#06204c] dark:text-white font-mono focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setPaidAmount(grandTotal)}
                    className="px-3 py-1 bg-white hover:bg-slate-100 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 rounded-lg border border-[#d6e0ed] dark:border-zinc-700/80 shrink-0 cursor-pointer"
                  >
                    Full (₹{grandTotal})
                  </button>
                </div>
              </div>

              {paidAmount > 0 && (
                <div>
                  <label className="block text-[11px] text-slate-500 dark:text-zinc-400 mb-1">
                    Deposit to Account
                  </label>
                  <CustomSelect
                    value={paymentAccountId}
                    onChange={setPaymentAccountId}
                    compact
                    options={accounts.map((a) => ({
                      value: a.id,
                      label: a.name,
                      sublabel: a.type,
                      badge: `₹${a.current_balance.toLocaleString('en-IN')}`,
                      badgeTone: 'emerald' as const,
                    }))}
                  />
                </div>
              )}

              <div>
                <label className="block text-[11px] text-slate-500 dark:text-zinc-400 mb-1">Terms & Memo</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-white dark:bg-zinc-900 border border-[#d6e0ed] dark:border-zinc-700/80 rounded-lg px-2.5 py-1.5 text-xs text-[#06204c] dark:text-white focus:outline-none"
                />
              </div>
            </div>

            {/* Calculations Breakdown */}
            <div className="bg-[#f8fafc] dark:bg-zinc-900/70 p-4 rounded-xl border border-[#d6e0ed] dark:border-zinc-800 space-y-2 text-xs">
              <div className="flex justify-between text-slate-500 dark:text-zinc-400 font-mono">
                <span>Taxable Value:</span>
                <span className="text-[#06204c] dark:text-zinc-200">₹{subtotal.toFixed(2)}</span>
              </div>

              {isInterState ? (
                <div className="flex justify-between text-amber-600 dark:text-amber-400 font-mono">
                  <span>Integrated GST (IGST 18%):</span>
                  <span>₹{totalIgst.toFixed(2)}</span>
                </div>
              ) : (
                <>
                  <div className="flex justify-between text-slate-500 dark:text-zinc-400 font-mono">
                    <span>Central GST (CGST 9%):</span>
                    <span>₹{totalCgst.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-500 dark:text-zinc-400 font-mono">
                    <span>State GST (SGST 9%):</span>
                    <span>₹{totalSgst.toFixed(2)}</span>
                  </div>
                </>
              )}

              {roundOff !== 0 && (
                <div className="flex justify-between text-slate-400 dark:text-zinc-500 font-mono text-[11px]">
                  <span>Round Off Adj:</span>
                  <span>₹{roundOff.toFixed(2)}</span>
                </div>
              )}

              <div className="flex justify-between text-base font-bold text-[#06204c] dark:text-white pt-2.5 border-t border-[#d6e0ed] dark:border-zinc-800 font-mono">
                <span>Grand Total:</span>
                <span className="text-indigo-600 dark:text-indigo-400">₹{grandTotal.toLocaleString('en-IN')}</span>
              </div>

              <div className="flex justify-between text-xs pt-2 border-t border-[#d6e0ed] dark:border-zinc-800/80 font-mono">
                <span className="text-emerald-600 dark:text-emerald-400">Paid: ₹{paidAmount.toLocaleString('en-IN')}</span>
                <span className="text-rose-600 dark:text-rose-400 font-bold">
                  Balance Due: ₹{balanceDue.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </div>

          {/* Action buttons */}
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
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg shadow-sm shadow-indigo-600/30 transition-all cursor-pointer"
            >
              Post Invoice & Update Stock
            </button>
          </div>
        </form>
      </div>

      {serialModalRowIdx !== null && (() => {
        const row = lineItems[serialModalRowIdx];
        const matched = items.find((i) => i.id === row?.item_id);
        if (!row || !matched) return null;
        return (
          <SerialNumberModal
            isOpen={true}
            mode="select"
            itemName={matched.name}
            itemSku={matched.sku}
            existingStockSerials={matched.serial_numbers || []}
            initialSerials={row.serial_numbers || []}
            onClose={() => setSerialModalRowIdx(null)}
            onSave={(serials) => {
              const updated = [...lineItems];
              updated[serialModalRowIdx] = {
                ...updated[serialModalRowIdx],
                serial_numbers: serials,
                quantity: serials.length > 0 ? serials.length : updated[serialModalRowIdx].quantity,
              };
              setLineItems(updated);
            }}
          />
        );
      })()}
    </div>
  );
}
