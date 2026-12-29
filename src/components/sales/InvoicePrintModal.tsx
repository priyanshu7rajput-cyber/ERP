'use client';

import React from 'react';
import { useERP } from '@/context/ERPContext';
import { SaleInvoice } from '@/types/erp';
import { Printer, X } from 'lucide-react';

interface InvoicePrintModalProps {
  invoice: SaleInvoice | null;
  onClose: () => void;
}

export default function InvoicePrintModal({ invoice, onClose }: InvoicePrintModalProps) {
  const { activeCompany, activeBranch, parties } = useERP();

  if (!invoice) return null;

  const customer = parties.find((p) => p.id === invoice.customer_id);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-4 backdrop-blur-sm print:p-0 print:bg-white print:block"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white text-zinc-900 rounded-xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden print:shadow-none print:w-full print:max-w-none print:max-h-none print:rounded-none"
      >
        {/* Top Control Bar (Always visible, Hidden on Print) */}
        <div className="bg-[#0b0f19] px-5 py-3 flex items-center justify-between text-white shrink-0 print:hidden border-b border-zinc-800">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-zinc-200">
              Tax Invoice Document • {invoice.invoice_number}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print A4 Invoice</span>
            </button>
            <button
              onClick={onClose}
              className="flex items-center gap-1 px-2.5 py-1.5 text-zinc-200 hover:text-white rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold transition-colors cursor-pointer"
              title="Close Invoice Preview"
            >
              <X className="w-4 h-4" />
              <span className="hidden sm:inline">Close</span>
            </button>
          </div>
        </div>

        {/* Authentic Indian GST Tax Invoice */}
        <div className="p-6 sm:p-8 print:p-6 text-xs bg-white text-zinc-900 space-y-5 font-sans overflow-y-auto flex-1 print:overflow-visible">
          {/* Header */}
          <div className="border-b-2 border-zinc-900 pb-4 flex justify-between items-start">
            <div>
              <span className="text-[10px] font-mono font-bold tracking-widest uppercase text-zinc-500">
                GST TAX INVOICE
              </span>
              <h1 className="text-xl font-bold tracking-tight text-zinc-900 uppercase mt-0.5">
                {activeCompany.name}
              </h1>
              <p className="text-zinc-600 text-[11px] max-w-md mt-0.5">{activeCompany.address}</p>
              <div className="text-zinc-700 text-[11px] font-mono mt-1 space-x-3">
                <span>
                  <strong>GSTIN:</strong> {activeCompany.gstin}
                </span>
                <span>
                  <strong>State Code:</strong> {activeCompany.state_code} ({activeCompany.state})
                </span>
              </div>
            </div>

            <div className="text-right">
              <div className="inline-block bg-zinc-900 text-white font-mono px-3 py-1 rounded text-xs font-bold uppercase tracking-wider">
                ORIGINAL FOR RECIPIENT
              </div>
              <div className="mt-2 text-zinc-800 font-mono text-[11px] space-y-0.5">
                <p>
                  <strong>Invoice No:</strong> {invoice.invoice_number}
                </p>
                <p>
                  <strong>Invoice Date:</strong> {invoice.date}
                </p>
                <p>
                  <strong>Due Date:</strong> {invoice.due_date}
                </p>
                <p>
                  <strong>Branch:</strong> {activeBranch.name} ({activeBranch.code})
                </p>
              </div>
            </div>
          </div>

          {/* Details of Receiver & Place of Supply */}
          <div className="grid grid-cols-2 gap-4 border border-zinc-300 rounded p-3 text-xs bg-zinc-50/50">
            <div>
              <div className="text-[10px] font-bold text-zinc-500 uppercase font-mono tracking-wider">
                Details of Receiver (Billed To):
              </div>
              <div className="font-bold text-zinc-900 text-sm mt-0.5">{invoice.customer_name}</div>
              <div className="text-zinc-600 text-[11px] mt-0.5">{customer?.address || 'Direct Consumer'}</div>
              <div className="text-zinc-700 text-[11px] font-mono mt-1">
                <strong>GSTIN:</strong> {invoice.customer_gstin || 'Unregistered'}
              </div>
              <div className="text-zinc-700 text-[11px] font-mono">
                <strong>State:</strong> {invoice.customer_state}
              </div>
            </div>

            <div className="text-right flex flex-col justify-between">
              <div>
                <div className="text-[10px] font-bold text-zinc-500 uppercase font-mono tracking-wider">
                  Place of Supply:
                </div>
                <div className="text-sm font-bold text-zinc-900 font-mono mt-0.5">
                  {invoice.customer_state} (State Code:{' '}
                  {activeCompany.state === invoice.customer_state
                    ? activeCompany.state_code
                    : 'Interstate'}
                  )
                </div>
              </div>

              <div>
                <span className="text-[10px] font-bold text-zinc-500 uppercase font-mono tracking-wider mr-2">
                  Payment Status:
                </span>
                <span className="font-mono font-bold uppercase px-2 py-0.5 rounded text-[11px] bg-zinc-200 text-zinc-800">
                  {invoice.payment_status}
                </span>
              </div>
            </div>
          </div>

          {/* Table of Goods / Services */}
          <div className="border border-zinc-300 rounded overflow-hidden">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-zinc-100 text-zinc-700 font-mono text-[10px] uppercase tracking-wider border-b border-zinc-300">
                  <th className="p-2 border-r border-zinc-300 w-8 text-center">#</th>
                  <th className="p-2 border-r border-zinc-300">Description of Goods</th>
                  <th className="p-2 border-r border-zinc-300 text-center">HSN</th>
                  <th className="p-2 border-r border-zinc-300 text-center">Qty</th>
                  <th className="p-2 border-r border-zinc-300 text-right">Rate (₹)</th>
                  <th className="p-2 border-r border-zinc-300 text-right">Taxable (₹)</th>
                  <th className="p-2 border-r border-zinc-300 text-center">GST %</th>
                  <th className="p-2 text-right">Total (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200">
                {invoice.items.map((item, idx) => (
                  <tr key={idx} className="hover:bg-zinc-50">
                    <td className="p-2 border-r border-zinc-200 text-center font-mono">{idx + 1}</td>
                    <td className="p-2 border-r border-zinc-200">
                      <div className="font-semibold text-zinc-900">{item.item_name}</div>
                      <div className="text-[10px] text-zinc-500 font-mono">SKU: {item.sku}</div>
                    </td>
                    <td className="p-2 border-r border-zinc-200 text-center font-mono text-[11px]">
                      {item.hsn_code}
                    </td>
                    <td className="p-2 border-r border-zinc-200 text-center font-mono">
                      {item.quantity} {item.unit}
                    </td>
                    <td className="p-2 border-r border-zinc-200 text-right font-mono">
                      {item.unit_price.toFixed(2)}
                    </td>
                    <td className="p-2 border-r border-zinc-200 text-right font-mono">
                      {item.taxable_amount.toFixed(2)}
                    </td>
                    <td className="p-2 border-r border-zinc-200 text-center font-mono font-semibold">
                      {item.gst_rate}%
                    </td>
                    <td className="p-2 text-right font-mono font-bold">
                      {item.total_amount.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Calculations & Bank Particulars */}
          <div className="grid grid-cols-12 gap-4 items-start">
            {/* Bank details & Terms */}
            <div className="col-span-7 space-y-3">
              <div className="border border-zinc-300 rounded p-3 bg-zinc-50/50 text-[11px] font-mono">
                <span className="font-bold text-zinc-900 block mb-1 uppercase tracking-wider text-[10px]">
                  Bank Details for Wire Transfer (NEFT/RTGS):
                </span>
                <div>Bank Name: HDFC Bank Limited</div>
                <div>Account Name: {activeCompany.legal_name}</div>
                <div>A/c No: 50200088991122</div>
                <div>IFSC Code: HDFC0001234</div>
                <div>Branch: Okhla Industrial Area Phase-III</div>
              </div>

              <div className="text-[10px] text-zinc-500 leading-relaxed">
                <strong>Declaration:</strong> We declare that this invoice shows the actual price of the
                goods described and that all particulars are true and correct. Goods once sold are
                covered under warranty terms as applicable.
              </div>
            </div>

            {/* Tax Ledger Summary */}
            <div className="col-span-5 border border-zinc-300 rounded overflow-hidden">
              <div className="divide-y divide-zinc-200 text-xs font-mono">
                <div className="flex justify-between p-2">
                  <span className="text-zinc-600">Total Taxable Value:</span>
                  <span className="font-semibold">₹{invoice.subtotal.toFixed(2)}</span>
                </div>
                {invoice.total_igst > 0 ? (
                  <div className="flex justify-between p-2 bg-zinc-50">
                    <span className="text-zinc-600">IGST (18%):</span>
                    <span className="font-semibold">₹{invoice.total_igst.toFixed(2)}</span>
                  </div>
                ) : (
                  <>
                    <div className="flex justify-between p-2 bg-zinc-50">
                      <span className="text-zinc-600">Central Tax (CGST 9%):</span>
                      <span className="font-semibold">₹{invoice.total_cgst.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between p-2 bg-zinc-50">
                      <span className="text-zinc-600">State Tax (SGST 9%):</span>
                      <span className="font-semibold">₹{invoice.total_sgst.toFixed(2)}</span>
                    </div>
                  </>
                )}
                {invoice.round_off !== 0 && (
                  <div className="flex justify-between p-2 text-zinc-500 text-[11px]">
                    <span>Round off Adjustment:</span>
                    <span>₹{invoice.round_off.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between p-2.5 bg-zinc-900 text-white font-bold text-sm">
                  <span>Grand Total:</span>
                  <span>₹{invoice.grand_total.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between p-2 text-[11px] bg-zinc-50">
                  <span className="text-zinc-700">Amount Paid:</span>
                  <span className="font-semibold">₹{invoice.paid_amount.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between p-2 text-[11px] bg-zinc-50">
                  <span className="text-rose-700 font-bold">Balance Due:</span>
                  <span className="font-bold text-rose-700">
                    ₹{invoice.balance_due.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Authorized Signatory */}
          <div className="pt-8 flex justify-between items-end border-t border-zinc-200">
            <div className="text-[10px] text-zinc-400 font-mono">
              Computer Generated Invoice • Authenticated Digital Ledger
            </div>
            <div className="text-center font-mono">
              <div className="font-semibold text-zinc-900 text-xs mb-8">
                For {activeCompany.legal_name}
              </div>
              <div className="border-t border-zinc-400 pt-1 text-[10px] text-zinc-600">
                Authorised Signatory
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
