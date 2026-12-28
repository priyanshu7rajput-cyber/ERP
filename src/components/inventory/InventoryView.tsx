'use client';

import React, { useState } from 'react';
import { useERP } from '@/context/ERPContext';
import { Item } from '@/types/erp';
import { Boxes, Plus, Search, AlertTriangle, X, Edit2, CheckCircle2 } from 'lucide-react';

export default function InventoryView() {
  const { items, activeCompany, addItem, updateItem } = useERP();
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Item | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [hsnCode, setHsnCode] = useState('8471');
  const [category, setCategory] = useState('General');
  const [unit, setUnit] = useState('PCS');
  const [purchasePrice, setPurchasePrice] = useState(100);
  const [sellingPrice, setSellingPrice] = useState(150);
  const [gstRate, setGstRate] = useState(18);
  const [currentStock, setCurrentStock] = useState(10);
  const [reorderLevel, setReorderLevel] = useState(5);
  const [description, setDescription] = useState('');

  const companyItems = items.filter((i) => i.company_id === activeCompany.id);

  const filteredItems = companyItems.filter(
    (i) =>
      i.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      i.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      i.hsn_code.includes(searchTerm) ||
      i.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatINR = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(val);
  };

  const handleOpenAdd = () => {
    setEditingItem(null);
    setName('');
    setSku(`SKU-${Math.floor(100 + Math.random() * 900)}`);
    setHsnCode('8471');
    setCategory('General');
    setUnit('PCS');
    setPurchasePrice(500);
    setSellingPrice(750);
    setGstRate(18);
    setCurrentStock(20);
    setReorderLevel(5);
    setDescription('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: Item) => {
    setEditingItem(item);
    setName(item.name);
    setSku(item.sku);
    setHsnCode(item.hsn_code);
    setCategory(item.category);
    setUnit(item.unit);
    setPurchasePrice(item.purchase_price);
    setSellingPrice(item.selling_price);
    setGstRate(item.gst_rate);
    setCurrentStock(item.current_stock);
    setReorderLevel(item.reorder_level);
    setDescription(item.description || '');
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingItem) {
      updateItem(editingItem.id, {
        name,
        sku,
        hsn_code: hsnCode,
        category,
        unit,
        purchase_price: Number(purchasePrice),
        selling_price: Number(sellingPrice),
        gst_rate: Number(gstRate),
        current_stock: Number(currentStock),
        reorder_level: Number(reorderLevel),
        description,
      });
    } else {
      addItem({
        company_id: activeCompany.id,
        name,
        sku,
        hsn_code: hsnCode,
        category,
        unit,
        purchase_price: Number(purchasePrice),
        selling_price: Number(sellingPrice),
        gst_rate: Number(gstRate),
        current_stock: Number(currentStock),
        reorder_level: Number(reorderLevel),
        description,
      });
    }
    setIsModalOpen(false);
  };

  const totalInventoryValuation = companyItems.reduce(
    (acc, i) => acc + i.current_stock * i.purchase_price,
    0
  );

  return (
    <div className="space-y-6 w-full min-w-0">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[#d6e0ed] dark:border-zinc-800/80">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-[#06204c] dark:text-zinc-100 tracking-tight uppercase">
              Inventory &amp; Product Catalog Master
            </h1>
            <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/20 font-bold">
              Valuation: {formatINR(totalInventoryValuation)}
            </span>
          </div>
          <p className="text-xs text-[#526077] dark:text-zinc-400 font-medium mt-0.5">
            SKU masters, HSN codes, Indian GST slabs, reorder thresholds, and live warehouse stock.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="flex items-center gap-1.5 px-4 py-2 bg-[#0a2046] hover:bg-blue-900 text-white rounded-full text-xs font-bold shadow-md shadow-blue-950/20 transition-all cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Product</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white dark:bg-[#0d121f] p-2.5 rounded-2xl border border-[#d6e0ed] dark:border-zinc-800/90 flex items-center shadow-xs dark:shadow-none">
        <Search className="w-3.5 h-3.5 text-slate-400 dark:text-zinc-400 mr-2 shrink-0" />
        <input
          type="text"
          placeholder="Filter by product name, SKU, HSN, or category..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-transparent text-xs text-[#06204c] dark:text-zinc-200 placeholder-slate-400 dark:placeholder-zinc-500 focus:outline-none"
        />
      </div>

      {/* Data Table */}
      <div className="rounded-2xl bg-white dark:bg-[#0d121f] border border-[#d6e0ed] dark:border-zinc-800/90 overflow-hidden shadow-[0_4px_25px_rgba(6,39,87,0.05)] dark:shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#f8fafc] dark:bg-zinc-900/60 text-slate-500 dark:text-zinc-400 text-[10px] font-mono uppercase tracking-wider border-b border-[#d6e0ed] dark:border-zinc-800/80">
              <tr>
                <th className="py-3 px-4 font-semibold">Product Description</th>
                <th className="py-3 px-4 font-semibold">Category</th>
                <th className="py-3 px-4 font-semibold text-center">HSN Code</th>
                <th className="py-3 px-4 font-semibold text-center">GST Slab</th>
                <th className="py-3 px-4 font-semibold text-right">Cost (₹)</th>
                <th className="py-3 px-4 font-semibold text-right">Selling (₹)</th>
                <th className="py-3 px-4 font-semibold text-center">Gross Margin</th>
                <th className="py-3 px-4 font-semibold text-center">Current Stock</th>
                <th className="py-3 px-4 font-semibold text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/60 text-slate-700 dark:text-zinc-300">
              {filteredItems.map((item) => {
                const isLow = item.current_stock <= item.reorder_level;
                const margin =
                  item.selling_price > 0
                    ? Math.round(
                        ((item.selling_price - item.purchase_price) / item.selling_price) * 100
                      )
                    : 0;

                return (
                  <tr key={item.id} className="hover:bg-[#f2f6fc] dark:hover:bg-zinc-800/30 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-[#06204c] dark:text-zinc-100">{item.name}</div>
                      <div className="text-[10px] text-indigo-600 dark:text-indigo-400 font-mono">SKU: {item.sku}</div>
                    </td>
                    <td className="py-3 px-4 text-slate-500 dark:text-zinc-400">{item.category}</td>
                    <td className="py-3 px-4 text-center font-mono text-slate-600 dark:text-zinc-300 font-medium">
                      {item.hsn_code}
                    </td>
                    <td className="py-3 px-4 text-center font-mono font-semibold text-indigo-600 dark:text-indigo-300">
                      {item.gst_rate}%
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-slate-500 dark:text-zinc-400 tabular-nums">
                      {formatINR(item.purchase_price)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-[#06204c] dark:text-zinc-100 tabular-nums">
                      {formatINR(item.selling_price)}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 px-1.5 py-0.5 rounded">
                        +{margin}%
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center font-mono font-bold tabular-nums">
                      {isLow ? (
                        <span className="inline-flex items-center gap-1 text-[11px] text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 px-2 py-0.5 rounded border border-amber-200 dark:border-amber-500/20">
                          <AlertTriangle className="w-3 h-3" />
                          {item.current_stock} {item.unit} (Low)
                        </span>
                      ) : (
                        <span className="text-slate-700 dark:text-zinc-200">
                          {item.current_stock} {item.unit}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        onClick={() => handleOpenEdit(item)}
                        className="p-1.5 rounded-lg bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 text-slate-600 dark:text-zinc-300 hover:text-[#06204c] dark:hover:text-white border border-slate-200 dark:border-zinc-700/60 transition-colors cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Product Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="bg-[#0f1423] border border-zinc-800 rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden">
            <div className="bg-zinc-900/90 px-6 py-3.5 border-b border-zinc-800 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-zinc-100">
                {editingItem ? 'Edit Product Particulars' : 'Add New Inventory Master Item'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-zinc-400 hover:text-white p-1 rounded-lg hover:bg-zinc-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-zinc-400 mb-1 font-semibold">Product Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-700/80 rounded-lg p-2 text-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1 font-semibold">SKU Identifier</label>
                  <input
                    type="text"
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-700/80 rounded-lg p-2 text-white font-mono"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-zinc-400 mb-1 font-semibold">HSN Code</label>
                  <input
                    type="text"
                    value={hsnCode}
                    onChange={(e) => setHsnCode(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-700/80 rounded-lg p-2 text-white font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1 font-semibold">Category</label>
                  <input
                    type="text"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-700/80 rounded-lg p-2 text-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1 font-semibold">Base Unit</label>
                  <select
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-700/80 rounded-lg p-2 text-white"
                  >
                    <option value="PCS">PCS</option>
                    <option value="BOX">BOX</option>
                    <option value="KG">KG</option>
                    <option value="LTR">LTR</option>
                    <option value="MTR">MTR</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-zinc-400 mb-1 font-semibold">Purchase Cost (₹)</label>
                  <input
                    type="number"
                    value={purchasePrice}
                    onChange={(e) => setPurchasePrice(Number(e.target.value))}
                    className="w-full bg-zinc-900 border border-zinc-700/80 rounded-lg p-2 text-white font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1 font-semibold">Selling Price (₹)</label>
                  <input
                    type="number"
                    value={sellingPrice}
                    onChange={(e) => setSellingPrice(Number(e.target.value))}
                    className="w-full bg-zinc-900 border border-zinc-700/80 rounded-lg p-2 text-white font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1 font-semibold">GST Rate (%)</label>
                  <select
                    value={gstRate}
                    onChange={(e) => setGstRate(Number(e.target.value))}
                    className="w-full bg-zinc-900 border border-zinc-700/80 rounded-lg p-2 text-white"
                  >
                    <option value={0}>0% (Exempt)</option>
                    <option value={5}>5%</option>
                    <option value={12}>12%</option>
                    <option value={18}>18%</option>
                    <option value={28}>28%</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-zinc-400 mb-1 font-semibold">Physical Stock</label>
                  <input
                    type="number"
                    value={currentStock}
                    onChange={(e) => setCurrentStock(Number(e.target.value))}
                    className="w-full bg-zinc-900 border border-zinc-700/80 rounded-lg p-2 text-white font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1 font-semibold">Reorder Threshold</label>
                  <input
                    type="number"
                    value={reorderLevel}
                    onChange={(e) => setReorderLevel(Number(e.target.value))}
                    className="w-full bg-zinc-900 border border-zinc-700/80 rounded-lg p-2 text-white font-mono"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-semibold rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-lg shadow-xs cursor-pointer"
                >
                  Save Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
