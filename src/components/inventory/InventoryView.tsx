'use client';

import React, { useState } from 'react';
import { useERP } from '@/context/ERPContext';
import { Item, DaybookType } from '@/types/erp';
import { Boxes, Plus, Search, AlertTriangle, X, Edit2, CheckCircle2, Trash2, Tag, Layers, Bookmark, BookOpen } from 'lucide-react';
import CustomSelect from '../ui/CustomSelect';

type InventorySection = 'products' | 'categories' | 'brands' | 'series' | 'daybooks';

const DAYBOOK_TYPE_OPTIONS: { value: DaybookType; label: string }[] = [
  { value: 'SALES', label: 'Sales' },
  { value: 'PURCHASE', label: 'Purchase' },
  { value: 'SALES_RETURN', label: 'Sales Return' },
  { value: 'PURCHASE_RETURN', label: 'Purchase Return' },
  { value: 'CASH', label: 'Cash' },
  { value: 'BANK', label: 'Bank' },
];

const DAYBOOK_BADGE_CLASSES: Record<DaybookType, string> = {
  SALES: 'bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-500/30',
  PURCHASE: 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-500/30',
  SALES_RETURN: 'bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-500/30',
  PURCHASE_RETURN: 'bg-orange-50 dark:bg-orange-500/15 text-orange-700 dark:text-orange-300 border-orange-200 dark:border-orange-500/30',
  CASH: 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30',
  BANK: 'bg-cyan-50 dark:bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-200 dark:border-cyan-500/30',
};

export default function InventoryView() {
  const { items, activeCompany, addItem, updateItem, daybooks, addDaybook, deleteDaybook } = useERP();
  const [daybookModalOpen, setDaybookModalOpen] = useState(false);
  const [newDaybookName, setNewDaybookName] = useState('');
  const [newDaybookType, setNewDaybookType] = useState<DaybookType>('SALES');
  const [newDaybookCode, setNewDaybookCode] = useState('');
  const [daybookFilterType, setDaybookFilterType] = useState<'ALL' | DaybookType>('ALL');
  const [activeSection, setActiveSection] = useState<InventorySection>('products');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedBrand, setSelectedBrand] = useState('ALL');
  const [selectedSeries, setSelectedSeries] = useState('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Item | null>(null);

  // Saved Master Lists (persisted in localStorage)
  const [customCategories, setCustomCategories] = useState<string[]>([]);
  const [customBrands, setCustomBrands] = useState<string[]>([]);
  const [customSeries, setCustomSeries] = useState<string[]>([]);

  // Master Add Modal
  const [masterModalType, setMasterModalType] = useState<'categories' | 'brands' | 'series' | null>(null);
  const [masterInputName, setMasterInputName] = useState('');

  React.useEffect(() => {
    try {
      const c = localStorage.getItem('erp_categories');
      const b = localStorage.getItem('erp_brands');
      const s = localStorage.getItem('erp_series');
      if (c) setCustomCategories(JSON.parse(c));
      if (b) setCustomBrands(JSON.parse(b));
      if (s) setCustomSeries(JSON.parse(s));
    } catch {
      // ignore storage errors
    }
  }, []);

  const saveMasterList = (type: 'categories' | 'brands' | 'series', list: string[]) => {
    if (type === 'categories') {
      setCustomCategories(list);
      localStorage.setItem('erp_categories', JSON.stringify(list));
    } else if (type === 'brands') {
      setCustomBrands(list);
      localStorage.setItem('erp_brands', JSON.stringify(list));
    } else {
      setCustomSeries(list);
      localStorage.setItem('erp_series', JSON.stringify(list));
    }
  };

  const handleAddMaster = (e: React.FormEvent) => {
    e.preventDefault();
    const val = masterInputName.trim();
    if (!val || !masterModalType) return;
    if (masterModalType === 'categories') {
      const merged = Array.from(new Set([...uniqueCategories, val]));
      saveMasterList('categories', merged);
    } else if (masterModalType === 'brands') {
      const merged = Array.from(new Set([...uniqueBrands, val]));
      saveMasterList('brands', merged);
    } else {
      const merged = Array.from(new Set([...uniqueSeries, val]));
      saveMasterList('series', merged);
    }
    setMasterInputName('');
    setMasterModalType(null);
  };

  const handleDeleteMaster = (type: 'categories' | 'brands' | 'series', name: string) => {
    if (type === 'categories') {
      saveMasterList('categories', uniqueCategories.filter((x) => x !== name));
      if (selectedCategory === name) setSelectedCategory('ALL');
    } else if (type === 'brands') {
      saveMasterList('brands', uniqueBrands.filter((x) => x !== name));
      if (selectedBrand === name) setSelectedBrand('ALL');
    } else {
      saveMasterList('series', uniqueSeries.filter((x) => x !== name));
      if (selectedSeries === name) setSelectedSeries('ALL');
    }
  };

  // Form states
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [hsnCode, setHsnCode] = useState('8471');
  const [category, setCategory] = useState('General');
  const [brand, setBrand] = useState('');
  const [series, setSeries] = useState('');
  const [itemType, setItemType] = useState<'NORMAL' | 'SERIAL'>('NORMAL');
  const [unit, setUnit] = useState('PCS');
  const [purchasePrice, setPurchasePrice] = useState(100);
  const [sellingPrice, setSellingPrice] = useState(150);
  const [gstRate, setGstRate] = useState(18);
  const [currentStock, setCurrentStock] = useState(10);
  const [reorderLevel, setReorderLevel] = useState(5);
  const [description, setDescription] = useState('');

  const companyItems = items.filter((i) => i.company_id === activeCompany.id);

  const uniqueCategories = Array.from(
    new Set([...companyItems.map((i) => i.category).filter(Boolean), ...customCategories])
  );
  const uniqueBrands = Array.from(
    new Set([...companyItems.map((i) => i.brand || '').filter(Boolean), ...customBrands])
  );
  const uniqueSeries = Array.from(
    new Set([...companyItems.map((i) => i.series || '').filter(Boolean), ...customSeries])
  );

  const hasActiveFilters =
    selectedCategory !== 'ALL' || selectedBrand !== 'ALL' || selectedSeries !== 'ALL' || searchTerm.trim() !== '';

  const filteredItems = companyItems.filter((i) => {
    const matchesSearch =
      i.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      i.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      i.hsn_code.includes(searchTerm) ||
      i.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (i.brand && i.brand.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (i.series && i.series.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = selectedCategory === 'ALL' || i.category === selectedCategory;
    const matchesBrand = selectedBrand === 'ALL' || (i.brand || '') === selectedBrand;
    const matchesSeries = selectedSeries === 'ALL' || (i.series || '') === selectedSeries;
    return matchesSearch && matchesCategory && matchesBrand && matchesSeries;
  });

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
    setBrand('');
    setSeries('');
    setItemType('NORMAL');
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
    setBrand(item.brand || '');
    setSeries(item.series || '');
    setItemType(item.item_type || 'NORMAL');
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
        brand: brand.trim() || undefined,
        series: series.trim() || undefined,
        item_type: itemType,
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
        brand: brand.trim() || undefined,
        series: series.trim() || undefined,
        item_type: itemType,
        serial_numbers: itemType === 'SERIAL' ? [] : undefined,
        unit,
        purchase_price: Number(purchasePrice),
        selling_price: Number(sellingPrice),
        gst_rate: Number(gstRate),
        current_stock: itemType === 'SERIAL' ? 0 : Number(currentStock),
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
          onClick={() => {
            if (activeSection === 'products') {
              handleOpenAdd();
            } else if (activeSection === 'daybooks') {
              setNewDaybookName('');
              setNewDaybookCode('');
              setNewDaybookType('SALES');
              setDaybookModalOpen(true);
            } else {
              setMasterInputName('');
              setMasterModalType(activeSection);
            }
          }}
          className="flex items-center gap-1.5 px-4 py-2 bg-[#0a2046] hover:bg-blue-900 text-white rounded-full text-xs font-bold shadow-md shadow-blue-950/20 transition-all cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>
            {activeSection === 'products'
              ? 'Add New Product'
              : activeSection === 'categories'
              ? 'Add New Category'
              : activeSection === 'brands'
              ? 'Add New Brand'
              : activeSection === 'series'
              ? 'Add New Series'
              : 'Add New Daybook'}
          </span>
        </button>
      </div>

      {/* Dedicated Section Tabs: Products | Categories | Brands | Series | Daybooks */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-white dark:bg-[#0d121f] border border-[#d6e0ed] dark:border-zinc-800 rounded-full shadow-2xs w-fit">
          {[
            { id: 'products' as const, label: 'Products', count: companyItems.length, Icon: Boxes },
            { id: 'categories' as const, label: 'Categories', count: uniqueCategories.length, Icon: Tag },
            { id: 'brands' as const, label: 'Brands', count: uniqueBrands.length, Icon: Bookmark },
            { id: 'series' as const, label: 'Series', count: uniqueSeries.length, Icon: Layers },
            { id: 'daybooks' as const, label: 'Daybooks', count: daybooks.filter((d) => d.company_id === activeCompany.id).length, Icon: BookOpen },
          ].map(({ id, label, count, Icon }) => {
            const isActive = activeSection === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveSection(id)}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#0a2046] text-white shadow-xs'
                    : 'text-slate-600 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800 hover:text-[#06204c] dark:hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
                <span
                  className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Premium Compact Search Box (only in Products view) */}
        {activeSection === 'products' && (
          <div className="flex flex-wrap items-center gap-2">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('ALL');
                  setSelectedBrand('ALL');
                  setSelectedSeries('ALL');
                  setSearchTerm('');
                }}
                className="text-[11px] font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 px-2.5 py-1 rounded-full transition-colors cursor-pointer"
              >
                Clear Filter ({[selectedCategory, selectedBrand, selectedSeries].filter((v) => v !== 'ALL').length || 'Search'})
              </button>
            )}
            <div className="relative w-full sm:w-72 shrink-0">
              <Search className="w-3.5 h-3.5 text-slate-400 dark:text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Search name, SKU, HSN..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full h-9 pl-9 pr-8 rounded-full bg-white dark:bg-[#0d121f] border border-[#d6e0ed] dark:border-zinc-800 text-xs font-medium text-[#06204c] dark:text-zinc-200 placeholder-slate-400 dark:placeholder-zinc-500 shadow-[0_2px_10px_rgba(6,39,87,0.04)] focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 transition-all"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-zinc-800 cursor-pointer"
                  title="Clear search"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Dedicated Daybooks Section */}
      {activeSection === 'daybooks' && (() => {
        const companyDaybooks = daybooks.filter((d) => d.company_id === activeCompany.id);
        const visibleDaybooks =
          daybookFilterType === 'ALL'
            ? companyDaybooks
            : companyDaybooks.filter((d) => d.type === daybookFilterType);
        return (
          <div className="rounded-2xl bg-white dark:bg-[#0d121f] border border-[#d6e0ed] dark:border-zinc-800/90 p-5 shadow-[0_4px_25px_rgba(6,39,87,0.05)] space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-zinc-800">
              <div>
                <h2 className="text-sm font-bold text-[#06204c] dark:text-zinc-100">
                  All Daybooks ({visibleDaybooks.length})
                </h2>
                <p className="text-[11px] text-slate-400 dark:text-zinc-500">
                  Each daybook appears only in its matching module (Sales, Purchase, Returns, Cash, Bank).
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setNewDaybookName('');
                  setNewDaybookCode('');
                  setNewDaybookType('SALES');
                  setDaybookModalOpen(true);
                }}
                className="flex items-center gap-1.5 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full text-xs font-semibold cursor-pointer shadow-xs self-start sm:self-auto"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add New Daybook</span>
              </button>
            </div>

            {/* Type Filter Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              {[{ value: 'ALL' as const, label: 'All Types' }, ...DAYBOOK_TYPE_OPTIONS].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setDaybookFilterType(opt.value)}
                  className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer border ${
                    daybookFilterType === opt.value
                      ? 'bg-[#0a2046] text-white border-[#0a2046]'
                      : 'bg-slate-50 dark:bg-zinc-900 text-slate-600 dark:text-zinc-400 border-slate-200 dark:border-zinc-700 hover:bg-slate-100 dark:hover:bg-zinc-800'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {visibleDaybooks.length === 0 ? (
              <div className="py-12 text-center rounded-xl border border-dashed border-slate-200 dark:border-zinc-700 text-slate-400 dark:text-zinc-500 text-xs">
                No daybooks found. Click <strong>+ Add New Daybook</strong> to create one.
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-[#d6e0ed] dark:border-zinc-800/90">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#f8fafc] dark:bg-zinc-900/60 text-slate-500 dark:text-zinc-400 text-[10px] font-mono uppercase tracking-wider border-b border-[#d6e0ed] dark:border-zinc-800/80">
                    <tr>
                      <th className="py-3 px-4 font-semibold w-12">#</th>
                      <th className="py-3 px-4 font-semibold">Daybook Name</th>
                      <th className="py-3 px-4 font-semibold">Type / Module</th>
                      <th className="py-3 px-4 font-semibold">Code</th>
                      <th className="py-3 px-4 font-semibold text-right w-24">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/60 text-slate-700 dark:text-zinc-300">
                    {visibleDaybooks.map((db, idx) => (
                      <tr key={db.id} className="hover:bg-[#f2f6fc] dark:hover:bg-zinc-800/30 transition-colors">
                        <td className="py-3 px-4 font-mono text-slate-400 dark:text-zinc-500">{idx + 1}</td>
                        <td className="py-3 px-4 font-semibold text-[#06204c] dark:text-zinc-100">{db.name}</td>
                        <td className="py-3 px-4">
                          <span className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full border ${DAYBOOK_BADGE_CLASSES[db.type]}`}>
                            {db.type.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-mono text-slate-500 dark:text-zinc-400">{db.code || '—'}</td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => deleteDaybook(db.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/15 transition-colors cursor-pointer"
                            title="Delete Daybook"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        );
      })()}

      {/* Dedicated Master List View: Categories / Brands / Series */}
      {activeSection !== 'products' && activeSection !== 'daybooks' && (() => {
        const list =
          activeSection === 'categories'
            ? uniqueCategories
            : activeSection === 'brands'
            ? uniqueBrands
            : uniqueSeries;
        const singular =
          activeSection === 'categories' ? 'Category' : activeSection === 'brands' ? 'Brand' : 'Series';
        const getCount = (val: string) =>
          companyItems.filter((item) =>
            activeSection === 'categories'
              ? item.category === val
              : activeSection === 'brands'
              ? item.brand === val
              : item.series === val
          ).length;

        return (
          <div className="rounded-2xl bg-white dark:bg-[#0d121f] border border-[#d6e0ed] dark:border-zinc-800/90 p-5 shadow-[0_4px_25px_rgba(6,39,87,0.05)] space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-zinc-800">
              <div>
                <h2 className="text-sm font-bold text-[#06204c] dark:text-zinc-100">
                  All {activeSection.charAt(0).toUpperCase() + activeSection.slice(1)} ({list.length})
                </h2>
                <p className="text-[11px] text-slate-400 dark:text-zinc-500">
                  Click any {singular.toLowerCase()} to filter products, or add a new one.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMasterInputName('');
                  setMasterModalType(activeSection);
                }}
                className="flex items-center gap-1.5 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full text-xs font-semibold cursor-pointer shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add New {singular}</span>
              </button>
            </div>

            {list.length === 0 ? (
              <div className="py-12 text-center rounded-xl border border-dashed border-slate-200 dark:border-zinc-700 text-slate-400 dark:text-zinc-500 text-xs">
                No {activeSection} created yet. Click <strong>+ Add New {singular}</strong> to create one.
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-[#d6e0ed] dark:border-zinc-800/90">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#f8fafc] dark:bg-zinc-900/60 text-slate-500 dark:text-zinc-400 text-[10px] font-mono uppercase tracking-wider border-b border-[#d6e0ed] dark:border-zinc-800/80">
                    <tr>
                      <th className="py-3 px-4 font-semibold w-12">#</th>
                      <th className="py-3 px-4 font-semibold">{singular} Name</th>
                      <th className="py-3 px-4 font-semibold text-center w-36">Products</th>
                      <th className="py-3 px-4 font-semibold text-right w-24">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/60 text-slate-700 dark:text-zinc-300">
                    {list.map((entry, idx) => {
                      const count = getCount(entry);
                      return (
                        <tr
                          key={entry}
                          onClick={() => {
                            if (activeSection === 'categories') setSelectedCategory(entry);
                            else if (activeSection === 'brands') setSelectedBrand(entry);
                            else setSelectedSeries(entry);
                            setActiveSection('products');
                          }}
                          className="hover:bg-[#f2f6fc] dark:hover:bg-zinc-800/30 transition-colors cursor-pointer"
                        >
                          <td className="py-3 px-4 font-mono text-slate-400 dark:text-zinc-500">
                            {idx + 1}
                          </td>
                          <td className="py-3 px-4 font-semibold text-[#06204c] dark:text-zinc-100">
                            {entry}
                          </td>
                          <td className="py-3 px-4 text-center">
                            <span className="font-mono text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/30">
                              {count} Product{count === 1 ? '' : 's'}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteMaster(activeSection, entry);
                              }}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/15 transition-colors cursor-pointer"
                              title={`Delete ${singular}`}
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
            )}
          </div>
        );
      })()}

      {/* Data Table (Products Section) */}
      {activeSection === 'products' && (
      <div className="rounded-2xl bg-white dark:bg-[#0d121f] border border-[#d6e0ed] dark:border-zinc-800/90 overflow-hidden shadow-[0_4px_25px_rgba(6,39,87,0.05)] dark:shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#f8fafc] dark:bg-zinc-900/60 text-slate-500 dark:text-zinc-400 text-[10px] font-mono uppercase tracking-wider border-b border-[#d6e0ed] dark:border-zinc-800/80">
              <tr>
                <th className="py-3 px-4 font-semibold">Product Description</th>
                <th className="py-3 px-4 font-semibold">Category / Brand / Series</th>
                <th className="py-3 px-4 font-semibold text-center">Type</th>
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
                    <td className="py-3 px-4">
                      <div className="text-slate-700 dark:text-zinc-200 font-medium">{item.category}</div>
                      {(item.brand || item.series) && (
                        <div className="text-[10px] text-slate-400 dark:text-zinc-500 font-mono">
                          {[item.brand, item.series].filter(Boolean).join(' • ')}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 text-center">
                      {item.item_type === 'SERIAL' ? (
                        <span className="inline-flex flex-col items-center font-mono text-[10px] font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-500/15 px-2 py-0.5 rounded border border-indigo-200 dark:border-indigo-500/30">
                          <span>SERIAL</span>
                          <span className="text-[9px] font-normal text-indigo-500 dark:text-indigo-400">
                            {(item.serial_numbers || []).length} S/N
                          </span>
                        </span>
                      ) : (
                        <span className="font-mono text-[10px] font-semibold text-slate-500 dark:text-zinc-400 bg-slate-100 dark:bg-zinc-800 px-2 py-0.5 rounded border border-slate-200 dark:border-zinc-700">
                          NORMAL
                        </span>
                      )}
                    </td>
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
      )}

      {/* Add New Daybook Modal */}
      {daybookModalOpen && (
        <div
          onClick={() => setDaybookModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm bg-white dark:bg-[#0f1423] border border-slate-200 dark:border-zinc-800 rounded-2xl shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-3.5 bg-slate-50 dark:bg-zinc-900/90 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-zinc-100">
                Add New Daybook
              </h3>
              <button
                type="button"
                onClick={() => setDaybookModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-zinc-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newDaybookName.trim()) return;
                addDaybook({
                  company_id: activeCompany.id,
                  name: newDaybookName.trim(),
                  type: newDaybookType,
                  code: newDaybookCode.trim().toUpperCase() || undefined,
                });
                setDaybookModalOpen(false);
              }}
              className="p-5 space-y-4 text-xs"
            >
              <div>
                <label className="block text-slate-600 dark:text-zinc-400 font-semibold mb-1.5">
                  Daybook Type *
                </label>
                <CustomSelect
                  value={newDaybookType}
                  onChange={(val) => setNewDaybookType(val as DaybookType)}
                  compact
                  options={DAYBOOK_TYPE_OPTIONS}
                />
              </div>
              <div>
                <label className="block text-slate-600 dark:text-zinc-400 font-semibold mb-1.5">
                  Daybook Name *
                </label>
                <input
                  type="text"
                  value={newDaybookName}
                  onChange={(e) => setNewDaybookName(e.target.value)}
                  placeholder="e.g. GST Sales Book, HDFC Bank Book"
                  className="w-full bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                  autoFocus
                  required
                />
              </div>
              <div>
                <label className="block text-slate-600 dark:text-zinc-400 font-semibold mb-1.5">
                  Prefix / Code (Optional)
                </label>
                <input
                  type="text"
                  value={newDaybookCode}
                  onChange={(e) => setNewDaybookCode(e.target.value)}
                  placeholder="e.g. SAL-GST, BNK-01"
                  className="w-full bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white font-mono focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setDaybookModalOpen(false)}
                  className="px-4 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-300 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold cursor-pointer"
                >
                  Save Daybook
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add New Category / Brand / Series Modal */}
      {masterModalType && (
        <div
          onClick={() => setMasterModalType(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm bg-white dark:bg-[#0f1423] border border-slate-200 dark:border-zinc-800 rounded-2xl shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-3.5 bg-slate-50 dark:bg-zinc-900/90 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-zinc-100">
                Add New{' '}
                {masterModalType === 'categories'
                  ? 'Category'
                  : masterModalType === 'brands'
                  ? 'Brand'
                  : 'Series'}
              </h3>
              <button
                type="button"
                onClick={() => setMasterModalType(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-zinc-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAddMaster} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block text-slate-600 dark:text-zinc-400 font-semibold mb-1.5">
                  {masterModalType === 'categories'
                    ? 'Category Name'
                    : masterModalType === 'brands'
                    ? 'Brand Name'
                    : 'Series Name'}
                </label>
                <input
                  type="text"
                  value={masterInputName}
                  onChange={(e) => setMasterInputName(e.target.value)}
                  placeholder={
                    masterModalType === 'categories'
                      ? 'e.g. Laptops, Printers'
                      : masterModalType === 'brands'
                      ? 'e.g. Dell, HP, Lenovo'
                      : 'e.g. XPS, ThinkPad, Pavilion'
                  }
                  className="w-full bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 rounded-lg px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                  autoFocus
                  required
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setMasterModalType(null)}
                  className="px-4 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-300 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold cursor-pointer"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Product Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#0f1423] border border-slate-200 dark:border-zinc-800 rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden">
            <div className="bg-slate-50 dark:bg-zinc-900/90 px-6 py-3.5 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
                {editingItem ? 'Edit Product Particulars' : 'Add New Inventory Master Item'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-500 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-white p-1 rounded-lg hover:bg-slate-200/70 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
              {/* Item Type Selector: Normal vs Serial */}
              <div>
                <label className="block text-slate-600 dark:text-zinc-400 mb-1.5 font-semibold">
                  Item Type
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setItemType('NORMAL')}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      itemType === 'NORMAL'
                        ? 'bg-indigo-50 dark:bg-indigo-500/15 border-indigo-500 text-indigo-700 dark:text-indigo-300 ring-1 ring-indigo-500/30'
                        : 'bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-800'
                    }`}
                  >
                    <div className="font-bold text-xs">Normal Item</div>
                    <div className="text-[10px] opacity-75 mt-0.5">Standard quantity-based stock</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setItemType('SERIAL')}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      itemType === 'SERIAL'
                        ? 'bg-indigo-50 dark:bg-indigo-500/15 border-indigo-500 text-indigo-700 dark:text-indigo-300 ring-1 ring-indigo-500/30'
                        : 'bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-800'
                    }`}
                  >
                    <div className="font-bold text-xs">Serial Number Item</div>
                    <div className="text-[10px] opacity-75 mt-0.5">Track S/N on Purchase &amp; Sales</div>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-slate-600 dark:text-zinc-400 mb-1 font-semibold">Product Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700/80 rounded-lg p-2 text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-600 dark:text-zinc-400 mb-1 font-semibold">SKU Identifier</label>
                  <input
                    type="text"
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    className="w-full bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700/80 rounded-lg p-2 text-slate-900 dark:text-white font-mono focus:outline-none focus:border-indigo-500"
                    required
                  />
                </div>
              </div>

              {/* Category, Brand & Series Section */}
              <div className="grid grid-cols-3 gap-3 p-3 rounded-xl bg-slate-50 dark:bg-zinc-900/50 border border-slate-200/80 dark:border-zinc-800">
                <div>
                  <label className="block text-slate-600 dark:text-zinc-400 mb-1 font-semibold">Category</label>
                  <input
                    type="text"
                    list="inv-category-list"
                    placeholder="e.g. Laptops"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700/80 rounded-lg p-2 text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                    required
                  />
                  <datalist id="inv-category-list">
                    {uniqueCategories.map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label className="block text-slate-600 dark:text-zinc-400 mb-1 font-semibold">Brand</label>
                  <input
                    type="text"
                    list="inv-brand-list"
                    placeholder="e.g. Dell, HP, Apple"
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    className="w-full bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700/80 rounded-lg p-2 text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                  />
                  <datalist id="inv-brand-list">
                    {uniqueBrands.map((b) => (
                      <option key={b} value={b} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label className="block text-slate-600 dark:text-zinc-400 mb-1 font-semibold">Series</label>
                  <input
                    type="text"
                    list="inv-series-list"
                    placeholder="e.g. XPS, Pavilion"
                    value={series}
                    onChange={(e) => setSeries(e.target.value)}
                    className="w-full bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700/80 rounded-lg p-2 text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                  />
                  <datalist id="inv-series-list">
                    {uniqueSeries.map((s) => (
                      <option key={s} value={s} />
                    ))}
                  </datalist>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-600 dark:text-zinc-400 mb-1 font-semibold">HSN Code</label>
                  <input
                    type="text"
                    value={hsnCode}
                    onChange={(e) => setHsnCode(e.target.value)}
                    className="w-full bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700/80 rounded-lg p-2 text-slate-900 dark:text-white font-mono focus:outline-none focus:border-indigo-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-600 dark:text-zinc-400 mb-1 font-semibold">Base Unit</label>
                  <CustomSelect
                    value={unit}
                    onChange={setUnit}
                    compact
                    options={[
                      { value: 'PCS', label: 'PCS' },
                      { value: 'BOX', label: 'BOX' },
                      { value: 'KG', label: 'KG' },
                      { value: 'LTR', label: 'LTR' },
                      { value: 'MTR', label: 'MTR' },
                    ]}
                  />
                </div>
                <div>
                  <label className="block text-slate-600 dark:text-zinc-400 mb-1 font-semibold">GST Rate (%)</label>
                  <CustomSelect
                    value={String(gstRate)}
                    onChange={(val) => setGstRate(Number(val))}
                    compact
                    options={[
                      { value: '0', label: '0% (Exempt)' },
                      { value: '5', label: '5%' },
                      { value: '12', label: '12%' },
                      { value: '18', label: '18%' },
                      { value: '28', label: '28%' },
                    ]}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-slate-600 dark:text-zinc-400 mb-1 font-semibold">Purchase Cost (₹)</label>
                  <input
                    type="number"
                    value={purchasePrice}
                    onChange={(e) => setPurchasePrice(Number(e.target.value))}
                    className="w-full bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700/80 rounded-lg p-2 text-slate-900 dark:text-white font-mono focus:outline-none focus:border-indigo-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-600 dark:text-zinc-400 mb-1 font-semibold">Selling Price (₹)</label>
                  <input
                    type="number"
                    value={sellingPrice}
                    onChange={(e) => setSellingPrice(Number(e.target.value))}
                    className="w-full bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700/80 rounded-lg p-2 text-slate-900 dark:text-white font-mono focus:outline-none focus:border-indigo-500"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-slate-600 dark:text-zinc-400 mb-1 font-semibold">
                    {itemType === 'SERIAL' ? 'Stock (Added via Purchase S/N)' : 'Physical Stock'}
                  </label>
                  <input
                    type="number"
                    value={itemType === 'SERIAL' && !editingItem ? 0 : currentStock}
                    onChange={(e) => setCurrentStock(Number(e.target.value))}
                    disabled={itemType === 'SERIAL' && !editingItem}
                    className="w-full bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700/80 rounded-lg p-2 text-slate-900 dark:text-white font-mono focus:outline-none focus:border-indigo-500 disabled:opacity-50"
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-600 dark:text-zinc-400 mb-1 font-semibold">Reorder Threshold</label>
                  <input
                    type="number"
                    value={reorderLevel}
                    onChange={(e) => setReorderLevel(Number(e.target.value))}
                    className="w-full bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700/80 rounded-lg p-2 text-slate-900 dark:text-white font-mono focus:outline-none focus:border-indigo-500"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-200 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-zinc-800 dark:hover:bg-zinc-700 dark:text-zinc-300 font-semibold rounded-lg cursor-pointer"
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
