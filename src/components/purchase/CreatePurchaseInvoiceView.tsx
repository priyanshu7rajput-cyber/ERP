'use client';

import React, { useState, useRef } from 'react';
import { useERP } from '@/context/ERPContext';
import { PurchaseBill, TransactionItem } from '@/types/erp';
import {
  ArrowLeft,
  UploadCloud,
  User,
  Package,
  Plus,
  Trash2,
  Calendar,
  Search,
  ChevronDown,
  Info,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  List,
  ListOrdered,
  AlignLeft,
} from 'lucide-react';

interface CreatePurchaseInvoiceViewProps {
  onBack: () => void;
}

interface ProductLineItem {
  id: string;
  name: string;
  quantity: number;
  unitPrice: number;
  discount: number;
  netAmount: number;
}

export default function CreatePurchaseInvoiceView({ onBack }: CreatePurchaseInvoiceViewProps) {
  const { parties, items, activeCompany, activeBranch, addPurchase } = useERP();

  const vendorsAndCustomers = parties.length > 0 ? parties : [
    { id: 'party-1', name: 'Adam Laney', gstin: '07AAAAA1234A1Z5', state: 'Delhi' },
    { id: 'party-2', name: 'Honeywell Aerospace', gstin: '27BBBBB5678B1Z2', state: 'Maharashtra' },
  ];

  // Form State matching screenshot
  const [customerName, setCustomerName] = useState('Adam Laney');
  const [invoiceNumber, setInvoiceNumber] = useState(`INV-${Math.floor(1000 + Math.random() * 9000)}`);
  const [orderNumber, setOrderNumber] = useState('123456');
  const [invoiceDate, setInvoiceDate] = useState('2023-07-31');
  const [dueDate, setDueDate] = useState('2023-07-31');

  // Product Selection row
  const [selectedProductId, setSelectedProductId] = useState(items[0]?.id || '');
  const [addQty, setAddQty] = useState<number>(5);

  // Line Items matching screenshot
  const [lineItems, setLineItems] = useState<ProductLineItem[]>([
    {
      id: 'p-1',
      name: 'Test122',
      quantity: 5,
      unitPrice: 2300,
      discount: 0,
      netAmount: 11500,
    },
    {
      id: 'p-2',
      name: 'Test1202',
      quantity: 5,
      unitPrice: 2300,
      discount: 0,
      netAmount: 11500,
    },
  ]);

  // Overall Discount (%)
  const [globalDiscountPercent, setGlobalDiscountPercent] = useState<number>(5);

  // Notes & Terms
  const [customerNotes, setCustomerNotes] = useState('');
  const [termsAndConditions, setTermsAndConditions] = useState(
    "• Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley.\n\n• Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley."
  );

  // Toggles matching screenshot
  const [isTdsApplicable, setIsTdsApplicable] = useState(false);
  const [isTcsApplicable, setIsTcsApplicable] = useState(true);
  const [tcsType, setTcsType] = useState('TCS @ 0.1%');
  const [tcsAmount, setTcsAmount] = useState<number>(400);

  // File upload ref
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadedLogo, setUploadedLogo] = useState<string | null>(null);

  // Calculations
  const subTotal = lineItems.reduce((acc, item) => acc + item.quantity * item.unitPrice, 0);
  const discountAmount = Math.round((subTotal * globalDiscountPercent) / 100);
  const totalAmount = subTotal - discountAmount + (isTcsApplicable ? -tcsAmount : 0);

  // Handlers
  const handleQuantityChange = (id: string, qty: number) => {
    const validQty = Math.max(1, qty);
    setLineItems((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const net = validQty * item.unitPrice - (item.discount || 0);
          return { ...item, quantity: validQty, netAmount: net };
        }
        return item;
      })
    );
  };

  const handlePriceChange = (id: string, price: number) => {
    const validPrice = Math.max(0, price);
    setLineItems((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const net = item.quantity * validPrice - (item.discount || 0);
          return { ...item, unitPrice: validPrice, netAmount: net };
        }
        return item;
      })
    );
  };

  const handleDiscountChange = (id: string, disc: number) => {
    setLineItems((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const net = item.quantity * item.unitPrice - disc;
          return { ...item, discount: disc, netAmount: net };
        }
        return item;
      })
    );
  };

  const handleDeleteItem = (id: string) => {
    setLineItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleAddProductToBill = () => {
    const matched = items.find((i) => i.id === selectedProductId);
    const name = matched ? matched.name : `Product-${lineItems.length + 1}`;
    const price = matched ? matched.purchase_price : 2300;
    const qty = addQty || 1;
    const newItem: ProductLineItem = {
      id: `p-${Date.now()}`,
      name,
      quantity: qty,
      unitPrice: price,
      discount: 0,
      netAmount: qty * price,
    };
    setLineItems((prev) => [...prev, newItem]);
  };

  const handleSaveInvoice = (isSend: boolean = false) => {
    const selectedVendor = parties.find((p) => p.name === customerName) || parties[0];

    const transactionItems: TransactionItem[] = lineItems.map((li) => ({
      item_id: li.id,
      item_name: li.name,
      sku: `SKU-${li.name.slice(0, 4).toUpperCase()}`,
      hsn_code: '8471',
      quantity: li.quantity,
      unit: 'PCS',
      unit_price: li.unitPrice,
      discount_percent: globalDiscountPercent,
      discount_amount: li.discount,
      taxable_amount: li.netAmount,
      gst_rate: 18,
      cgst_amount: Math.round(li.netAmount * 0.09),
      sgst_amount: Math.round(li.netAmount * 0.09),
      igst_amount: 0,
      total_amount: Math.round(li.netAmount * 1.18),
    }));

    const newPurchase: Omit<PurchaseBill, 'id' | 'created_at'> = {
      bill_number: invoiceNumber,
      voucher_number: `PUR-${orderNumber}`,
      company_id: activeCompany.id,
      branch_id: activeBranch.id,
      vendor_id: selectedVendor ? selectedVendor.id : 'v-1',
      vendor_name: customerName,
      vendor_gstin: selectedVendor?.gstin || '07AAAAA1234A1Z5',
      vendor_state: selectedVendor?.state || 'Delhi',
      date: invoiceDate,
      due_date: dueDate,
      items: transactionItems,
      subtotal: subTotal,
      total_discount: discountAmount,
      total_cgst: Math.round(subTotal * 0.09),
      total_sgst: Math.round(subTotal * 0.09),
      total_igst: 0,
      total_tax: Math.round(subTotal * 0.18),
      round_off: 0,
      grand_total: totalAmount,
      paid_amount: 0,
      balance_due: totalAmount,
      payment_status: 'UNPAID',
      notes: customerNotes || 'Terms verified.',
    };

    addPurchase(newPurchase);
    alert(isSend ? `Invoice ${invoiceNumber} saved and dispatched successfully!` : `Invoice ${invoiceNumber} created successfully!`);
    onBack();
  };

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm max-w-6xl mx-auto space-y-7 animate-in fade-in duration-200 font-sans text-slate-800">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={onBack}
          className="p-1 rounded-full hover:bg-slate-100 text-slate-600 transition-colors cursor-pointer"
          title="Back to Purchase Bills"
        >
          <ArrowLeft className="w-5 h-5 stroke-[2.5]" />
        </button>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Create Invoice
        </h1>
      </div>

      {/* Add Company Logo Dropzone */}
      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-2">
          Add Company Logo
        </label>
        <div
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-blue-200/90 hover:border-blue-400 bg-blue-50/20 hover:bg-blue-50/40 rounded-2xl py-7 px-4 flex flex-col items-center justify-center text-center cursor-pointer transition-all"
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) {
                setUploadedLogo(URL.createObjectURL(e.target.files[0]));
              }
            }}
          />
          {uploadedLogo ? (
            <div className="flex items-center gap-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={uploadedLogo} alt="Company Logo" className="h-10 object-contain" />
              <span className="text-xs text-blue-600 font-medium">Logo selected (click to replace)</span>
            </div>
          ) : (
            <>
              <div className="w-8 h-8 rounded-full bg-blue-100/60 text-blue-600 flex items-center justify-center mb-1.5">
                <UploadCloud className="w-5 h-5 stroke-[2]" />
              </div>
              <p className="text-[11px] text-slate-400 font-medium">Max. file size 5MB</p>
              <p className="text-xs text-slate-600 mt-0.5">
                Drag &amp; Drop your file or{' '}
                <span className="text-blue-600 font-semibold hover:underline">browse</span>
              </p>
            </>
          )}
        </div>
      </div>

      {/* Customer Details */}
      <div>
        <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-blue-600 mb-3">
          <User className="w-4 h-4 stroke-[2.2]" />
          <span>Customer Details</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5">
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1.5">
              Customer Name
            </label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3 pointer-events-none" />
              <select
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full pl-8 pr-7 py-2 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-700 focus:outline-none focus:border-blue-500 shadow-2xs appearance-none cursor-pointer"
              >
                {vendorsAndCustomers.map((p) => (
                  <option key={p.id} value={p.name}>
                    {p.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-3 pointer-events-none" />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1.5">
              Invoice
            </label>
            <input
              type="text"
              value={invoiceNumber}
              onChange={(e) => setInvoiceNumber(e.target.value)}
              placeholder="INV-001"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-700 focus:outline-none focus:border-blue-500 shadow-2xs"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1.5">
              Order Number
            </label>
            <input
              type="text"
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-700 focus:outline-none focus:border-blue-500 shadow-2xs font-mono"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1.5">
              Invoice Date
            </label>
            <input
              type="date"
              value={invoiceDate}
              onChange={(e) => setInvoiceDate(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-700 focus:outline-none focus:border-blue-500 shadow-2xs"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1.5">
              Due Date
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-700 focus:outline-none focus:border-blue-500 shadow-2xs"
            />
          </div>
        </div>
      </div>

      {/* Product Details */}
      <div>
        <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-blue-600 mb-3">
          <Package className="w-4 h-4 stroke-[2.2]" />
          <span>Product Details</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end mb-4">
          <div className="sm:col-span-6">
            <label className="block text-[11px] font-semibold text-slate-600 mb-1.5">
              Select Products
            </label>
            <select
              value={selectedProductId}
              onChange={(e) => setSelectedProductId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-700 focus:outline-none focus:border-blue-500 shadow-2xs cursor-pointer"
            >
              {items.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.name} (SKU: {i.sku}) - ₹{i.purchase_price}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-3">
            <label className="block text-[11px] font-semibold text-slate-600 mb-1.5">
              Quantity
            </label>
            <input
              type="number"
              min={1}
              value={addQty}
              onChange={(e) => setAddQty(Number(e.target.value))}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-700 focus:outline-none focus:border-blue-500 shadow-2xs font-mono"
            />
          </div>

          <div className="sm:col-span-3">
            <button
              type="button"
              onClick={handleAddProductToBill}
              className="w-full flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Add to Bill</span>
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="border border-slate-200/90 rounded-2xl overflow-hidden shadow-2xs">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#f8fafc] text-slate-600 font-semibold border-b border-slate-200/80">
              <tr>
                <th className="py-3 px-4">Product Name</th>
                <th className="py-3 px-4 w-28">Quantity</th>
                <th className="py-3 px-4 w-36">Unit Price</th>
                <th className="py-3 px-4 w-44">Discount (Total Amount)</th>
                <th className="py-3 px-4 text-right w-36">Net Amount</th>
                <th className="py-3 px-4 text-center w-12"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {lineItems.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/60 transition-colors">
                  <td className="py-3 px-4 font-semibold text-slate-800">
                    {item.name}
                  </td>
                  <td className="py-3 px-4">
                    <input
                      type="number"
                      min={1}
                      value={item.quantity}
                      onChange={(e) => handleQuantityChange(item.id, Number(e.target.value))}
                      className="w-20 px-2 py-1.5 rounded-lg border border-slate-200 text-xs text-center font-mono focus:outline-none focus:border-blue-500"
                    />
                  </td>
                  <td className="py-3 px-4">
                    <input
                      type="number"
                      value={item.unitPrice}
                      onChange={(e) => handlePriceChange(item.id, Number(e.target.value))}
                      className="w-28 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-mono focus:outline-none focus:border-blue-500"
                    />
                  </td>
                  <td className="py-3 px-4">
                    <input
                      type="number"
                      placeholder="0"
                      value={item.discount || ''}
                      onChange={(e) => handleDiscountChange(item.id, Number(e.target.value))}
                      className="w-32 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-mono focus:outline-none focus:border-blue-500"
                    />
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-bold text-slate-800">
                    {item.netAmount.toFixed(2)}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <button
                      type="button"
                      onClick={() => handleDeleteItem(item.id)}
                      className="text-red-400 hover:text-red-600 p-1 transition-colors cursor-pointer"
                      title="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Global discount */}
        <div className="flex items-center gap-2 mt-3 text-xs text-slate-600">
          <span>Apply discount(%) to all items?</span>
          <Info className="w-3.5 h-3.5 text-slate-400" />
          <input
            type="number"
            min={0}
            max={100}
            value={globalDiscountPercent}
            onChange={(e) => setGlobalDiscountPercent(Number(e.target.value))}
            className="w-16 px-2 py-1 rounded-lg border border-slate-200 text-center font-mono text-xs focus:outline-none focus:border-blue-500"
          />
        </div>
      </div>

      {/* Bottom Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start pt-2">
        <div className="lg:col-span-7 space-y-5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Customers Notes
            </label>
            <textarea
              rows={3}
              value={customerNotes}
              onChange={(e) => setCustomerNotes(e.target.value)}
              placeholder="Add any specific instructions or notes..."
              className="w-full p-3 rounded-2xl border border-slate-200 text-xs text-slate-700 focus:outline-none focus:border-blue-500 shadow-2xs"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Terms &amp; Conditions
            </label>
            <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-2xs">
              <div className="bg-[#f8fafc] px-3 py-2 border-b border-slate-200 flex items-center gap-1.5 text-slate-600">
                <button type="button" className="p-1 rounded hover:bg-slate-200/60" title="Bold">
                  <Bold className="w-3.5 h-3.5" />
                </button>
                <button type="button" className="p-1 rounded hover:bg-slate-200/60" title="Italic">
                  <Italic className="w-3.5 h-3.5" />
                </button>
                <button type="button" className="p-1 rounded hover:bg-slate-200/60" title="Underline">
                  <Underline className="w-3.5 h-3.5" />
                </button>
                <button type="button" className="p-1 rounded hover:bg-slate-200/60" title="Strikethrough">
                  <Strikethrough className="w-3.5 h-3.5" />
                </button>
                <div className="w-px h-4 bg-slate-300 mx-1" />
                <button type="button" className="p-1 rounded hover:bg-slate-200/60" title="Bullet List">
                  <List className="w-3.5 h-3.5" />
                </button>
                <button type="button" className="p-1 rounded hover:bg-slate-200/60" title="Numbered List">
                  <ListOrdered className="w-3.5 h-3.5" />
                </button>
                <button type="button" className="p-1 rounded hover:bg-slate-200/60" title="Align Left">
                  <AlignLeft className="w-3.5 h-3.5" />
                </button>
              </div>

              <textarea
                rows={5}
                value={termsAndConditions}
                onChange={(e) => setTermsAndConditions(e.target.value)}
                className="w-full p-3.5 text-xs text-slate-600 leading-relaxed focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Calculation Card */}
        <div className="lg:col-span-5 bg-slate-50/80 rounded-3xl p-6 border border-slate-200/80 space-y-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700">Sub Total</span>
            <span className="font-mono font-bold text-slate-800">{subTotal.toFixed(2)}</span>
          </div>

          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700">Discount</span>
            <div className="flex items-center gap-2">
              <div className="flex items-center rounded-lg border border-slate-200 bg-white overflow-hidden shadow-2xs">
                <input
                  type="number"
                  value={globalDiscountPercent}
                  onChange={(e) => setGlobalDiscountPercent(Number(e.target.value))}
                  className="w-10 px-1.5 py-1 text-center font-mono text-xs focus:outline-none"
                />
                <span className="px-1.5 py-1 text-slate-500 text-xs bg-slate-50 border-l border-slate-200">
                  % ▾
                </span>
              </div>
              <span className="font-mono text-slate-600 font-medium">-{discountAmount.toFixed(2)}</span>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsTdsApplicable(!isTdsApplicable)}
                className={`w-9 h-5 rounded-full transition-colors relative cursor-pointer ${
                  isTdsApplicable ? 'bg-blue-600' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`block w-3.5 h-3.5 rounded-full bg-white shadow-xs transition-transform transform ${
                    isTdsApplicable ? 'translate-x-4.5' : 'translate-x-0.5'
                  } top-0.5`}
                />
              </button>
              <span className="text-slate-600 font-medium">TDS Applicable ?</span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsTcsApplicable(!isTcsApplicable)}
                  className={`w-9 h-5 rounded-full transition-colors relative cursor-pointer ${
                    isTcsApplicable ? 'bg-blue-600' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`block w-3.5 h-3.5 rounded-full bg-white shadow-xs transition-transform transform ${
                      isTcsApplicable ? 'translate-x-4.5' : 'translate-x-0.5'
                    } top-0.5`}
                  />
                </button>
                <span className="text-slate-600 font-medium">TCS Applicable ?</span>
              </div>
            </div>

            {isTcsApplicable && (
              <div className="flex items-center justify-between gap-2 pl-11">
                <select
                  value={tcsType}
                  onChange={(e) => setTcsType(e.target.value)}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-700 focus:outline-none shadow-2xs cursor-pointer flex-1"
                >
                  <option>Select</option>
                  <option>TCS @ 0.1%</option>
                  <option>TCS @ 1%</option>
                </select>
                <span className="font-mono text-xs font-medium text-slate-600">
                  -{tcsAmount.toFixed(2)}
                </span>
              </div>
            )}
          </div>

          <div className="border-t border-slate-200 pt-3 flex items-center justify-between">
            <span className="text-sm font-bold text-slate-900">Total Amount:</span>
            <span className="text-xl font-black font-mono text-slate-900">
              {totalAmount.toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
        <button
          type="button"
          onClick={() => handleSaveInvoice(false)}
          className="px-6 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
        >
          Save
        </button>
        <button
          type="button"
          onClick={() => handleSaveInvoice(true)}
          className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
        >
          Save and Send
        </button>
      </div>
    </div>
  );
}

