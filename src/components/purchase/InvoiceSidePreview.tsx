'use client';

import React from 'react';
import { PurchaseBill } from '@/types/erp';
import {
  X,
  Send,
  CheckCircle2,
  Calendar,
  Building,
  FileText,
  Clock,
  Printer,
} from 'lucide-react';

interface InvoiceSidePreviewProps {
  bill: PurchaseBill;
  onClose: () => void;
  onMarkAsPaid?: (id: string) => void;
}

export default function InvoiceSidePreview({ bill, onClose, onMarkAsPaid }: InvoiceSidePreviewProps) {
  // Format currency
  const formatAmount = (val: number) => {
    return `$${val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  // Determine status badge
  const isPaid = bill.payment_status === 'PAID';
  const isPartial = bill.payment_status === 'PARTIAL';

  return (
    <div className="w-full lg:w-[400px] xl:w-[430px] shrink-0 bg-white rounded-3xl border border-slate-200/90 shadow-xl p-5 sm:p-6 space-y-5 animate-in slide-in-from-right duration-200 select-none font-sans text-slate-800">
      {/* ========================================================================= */}
      {/* HEADER: INVOICE ID & STATUS BADGE & CLOSE BUTTON                         */}
      {/* ========================================================================= */}
      <div className="flex items-start justify-between">
        <div>
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-0.5">
            Invoice
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight font-mono">
            {bill.bill_number}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          {/* Status Badge (Matching Screenshot: Due in 3 days / Paid) */}
          <span
            className={`text-xs font-semibold px-3 py-1 rounded-full border ${
              isPaid
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : isPartial
                ? 'bg-blue-50 text-blue-700 border-blue-200'
                : 'bg-[#fff1e7] text-[#ea580c] border-[#ffedd5]'
            }`}
          >
            {isPaid ? 'Paid' : 'Due in 3 days'}
          </span>

          {/* Close X Button */}
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
            title="Close Preview"
          >
            <X className="w-4 h-4 stroke-[2.2]" />
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* AMOUNT DUE CARD (MATCHING SCREENSHOT)                                     */}
      {/* ========================================================================= */}
      <div className="bg-slate-50/70 border border-slate-200/80 rounded-2xl p-4 sm:p-5 space-y-3 shadow-2xs">
        <div>
          <span className="text-xs font-semibold text-slate-400 block mb-1">
            Amount Due
          </span>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 font-mono tracking-tight">
            +{formatAmount(bill.balance_due || bill.grand_total)}
          </div>
          <span className="text-[11px] text-slate-400 block mt-1 font-medium">
            Due on {bill.due_date || 'Jul 15, 2025'}
          </span>
        </div>

        {/* Action Buttons: Send Reminder & Mark as Paid */}
        <div className="flex items-center gap-2 pt-1 flex-wrap">
          <button
            onClick={() => alert(`Payment reminder email dispatched to ${bill.vendor_name}`)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-black hover:bg-slate-800 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Send Reminder</span>
          </button>

          <button
            onClick={() => {
              if (onMarkAsPaid) onMarkAsPaid(bill.id);
              alert(`Invoice ${bill.bill_number} marked as Paid!`);
            }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Mark as Paid</span>
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* DETAILS KEY-VALUE LIST (MATCHING SCREENSHOT)                              */}
      {/* ========================================================================= */}
      <div className="space-y-2 text-xs border-y border-slate-100 py-3.5">
        <div className="flex items-center justify-between">
          <span className="text-slate-400 font-medium">Customer</span>
          <span className="font-bold text-slate-900">{bill.vendor_name}</span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-slate-400 font-medium">Project</span>
          <span className="font-semibold text-slate-800">
            {bill.notes && bill.notes.includes('Website') ? 'Website development' : 'Procurement Order'}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-slate-400 font-medium">Payment terms</span>
          <span className="font-semibold text-slate-800">Net 14</span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-slate-400 font-medium">Invoice number</span>
          <span className="font-mono font-bold text-slate-800">{bill.bill_number}</span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-slate-400 font-medium">Issue Date</span>
          <span className="font-medium text-slate-700">{bill.date || 'Oct 12, 2026'}</span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-slate-400 font-medium">Due Date</span>
          <span className="font-medium text-slate-700">{bill.due_date || 'Oct 26, 2026'}</span>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* INVOICE ITEMS CARD WITH TIMELINE MARKERS (MATCHING SCREENSHOT)            */}
      {/* ========================================================================= */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-4 space-y-3.5 shadow-2xs">
        <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
          Invoice items
        </div>

        {/* Connected Timeline of Items */}
        <div className="space-y-3 relative">
          {bill.items.map((item, idx) => {
            const isLast = idx === bill.items.length - 1;
            return (
              <div key={item.item_id || idx} className="relative flex items-start gap-3 text-xs">
                {/* Timeline connector circle and line */}
                <div className="flex flex-col items-center shrink-0 mt-0.5">
                  <div className="w-3.5 h-3.5 rounded-full border-2 border-slate-400 bg-white" />
                  {!isLast && <div className="w-0.5 h-7 bg-slate-200 my-0.5" />}
                </div>

                {/* Item Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-bold text-slate-900 truncate">
                      {item.item_name}
                    </span>
                    <span className="font-mono font-bold text-slate-900 shrink-0">
                      {formatAmount(item.total_amount || item.unit_price * item.quantity)}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                    {item.quantity} x {formatAmount(item.unit_price)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Subtotal & Tax breakdown */}
        <div className="border-t border-slate-100 pt-2.5 space-y-1.5 text-xs">
          <div className="flex items-center justify-between text-slate-600">
            <span className="font-medium">Subtotal</span>
            <span className="font-mono font-semibold text-slate-800">
              {formatAmount(bill.subtotal)}
            </span>
          </div>

          <div className="flex items-center justify-between text-slate-600">
            <span className="font-medium">Tax (0%)</span>
            <span className="font-mono text-slate-500">
              {formatAmount(bill.total_tax || 0)}
            </span>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* BOTTOM TOTAL CARD (MATCHING SCREENSHOT)                                   */}
      {/* ========================================================================= */}
      <div className="bg-slate-100/90 rounded-2xl p-4 flex items-center justify-between">
        <span className="text-sm font-bold text-slate-700">Total</span>
        <span className="text-lg font-black font-mono text-slate-900">
          {formatAmount(bill.grand_total)}
        </span>
      </div>

      {/* Print PDF Action */}
      <button
        onClick={() => window.print()}
        className="w-full py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center justify-center gap-2 transition-colors cursor-pointer"
      >
        <Printer className="w-3.5 h-3.5" />
        <span>Print Invoice Copy</span>
      </button>
    </div>
  );
}
