'use client';

import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2, Check, Search, Hash } from 'lucide-react';

interface SerialNumberModalProps {
  isOpen: boolean;
  mode: 'entry' | 'select';
  itemName: string;
  itemSku?: string;
  expectedQty?: number;
  existingStockSerials?: string[];
  initialSerials: string[];
  onClose: () => void;
  onSave: (serials: string[]) => void;
}

export default function SerialNumberModal({
  isOpen,
  mode,
  itemName,
  itemSku,
  expectedQty,
  existingStockSerials = [],
  initialSerials,
  onClose,
  onSave,
}: SerialNumberModalProps) {
  const [inputVal, setInputVal] = useState('');
  const [error, setError] = useState('');
  const [serials, setSerials] = useState<string[]>(initialSerials);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (isOpen) {
      setSerials(initialSerials);
      setInputVal('');
      setError('');
      setSearch('');
    }
  }, [isOpen, initialSerials]);

  if (!isOpen) return null;

  const handleAddSerials = () => {
    const rawTokens = inputVal
      .split(/[\n,;]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    if (rawTokens.length === 0) return;

    const next = [...serials];
    const duplicates: string[] = [];

    for (const token of rawTokens) {
      if (next.includes(token) || existingStockSerials.includes(token)) {
        duplicates.push(token);
      } else {
        next.push(token);
      }
    }

    setSerials(next);
    setInputVal('');
    if (duplicates.length > 0) {
      setError(`Duplicate serial(s) skipped: ${duplicates.join(', ')}`);
    } else {
      setError('');
    }
  };

  const handleRemoveSerial = (sn: string) => {
    setSerials((prev) => prev.filter((s) => s !== sn));
  };

  const toggleSelectSerial = (sn: string) => {
    setSerials((prev) =>
      prev.includes(sn) ? prev.filter((s) => s !== sn) : [...prev, sn]
    );
  };

  const filteredStockSerials = existingStockSerials.filter((sn) =>
    sn.toLowerCase().includes(search.toLowerCase())
  );

  const handleSave = () => {
    if (mode === 'entry' && inputVal.trim()) {
      handleAddSerials();
    }
    onSave(serials);
    onClose();
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white dark:bg-[#0f1423] border border-slate-200 dark:border-zinc-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
      >
        {/* Header */}
        <div className="px-5 py-3.5 bg-slate-50 dark:bg-zinc-900/90 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200 dark:border-indigo-500/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
              <Hash className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-slate-900 dark:text-zinc-100 truncate">
                {mode === 'entry' ? 'Insert Serial Numbers' : 'Select Serial Numbers'}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-zinc-400 truncate">
                {itemName} {itemSku ? `(${itemSku})` : ''}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 overflow-y-auto flex-1 text-xs">
          {mode === 'entry' ? (
            <>
              <div className="space-y-2">
                <label className="block font-semibold text-slate-700 dark:text-zinc-300">
                  Add Serial Number(s)
                  {expectedQty ? (
                    <span className="ml-1.5 text-[10px] font-mono text-indigo-600 dark:text-indigo-400">
                      (Target Qty: {expectedQty})
                    </span>
                  ) : null}
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={inputVal}
                    onChange={(e) => setInputVal(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddSerials();
                      }
                    }}
                    placeholder="Type or scan S/N (comma separated ok)"
                    className="flex-1 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-white font-mono focus:outline-none focus:border-indigo-500"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={handleAddSerials}
                    className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-lg flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add</span>
                  </button>
                </div>
                {error && (
                  <p className="text-[11px] text-rose-600 dark:text-rose-400 font-medium">{error}</p>
                )}
              </div>

              {/* Added list */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-zinc-400 font-semibold">
                  <span>Entered Serial Numbers ({serials.length})</span>
                  {serials.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSerials([])}
                      className="text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                    >
                      Clear all
                    </button>
                  )}
                </div>

                {serials.length === 0 ? (
                  <div className="py-6 text-center rounded-xl border border-dashed border-slate-200 dark:border-zinc-700 text-slate-400 dark:text-zinc-500">
                    No serial numbers added yet. Press Enter or click Add.
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto p-2 rounded-xl bg-slate-50 dark:bg-zinc-900/50 border border-slate-200 dark:border-zinc-800">
                    {serials.map((sn) => (
                      <span
                        key={sn}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 font-mono text-[11px] text-slate-800 dark:text-zinc-200"
                      >
                        {sn}
                        <button
                          type="button"
                          onClick={() => handleRemoveSerial(sn)}
                          className="text-slate-400 hover:text-rose-500 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search available serial numbers..."
                  className="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 text-xs text-slate-900 dark:text-white font-mono focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-zinc-400 font-semibold">
                <span>
                  Available: {existingStockSerials.length} • Selected: {serials.length}
                </span>
                <div className="flex items-center gap-2.5">
                  {existingStockSerials.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSerials([...existingStockSerials])}
                      className="text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                    >
                      Select all
                    </button>
                  )}
                  {serials.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSerials([])}
                      className="text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {existingStockSerials.length === 0 ? (
                <div className="py-8 text-center rounded-xl border border-dashed border-amber-300 dark:border-amber-500/40 bg-amber-50/50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-300">
                  No serial numbers available in stock. Please inward stock via Purchase first.
                </div>
              ) : filteredStockSerials.length === 0 ? (
                <div className="py-6 text-center text-slate-400 dark:text-zinc-500">
                  No serial numbers match "{search}".
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2 max-h-56 overflow-y-auto p-1">
                  {filteredStockSerials.map((sn) => {
                    const isChecked = serials.includes(sn);
                    return (
                      <button
                        key={sn}
                        type="button"
                        onClick={() => toggleSelectSerial(sn)}
                        className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-left font-mono text-[11px] transition-all cursor-pointer ${
                          isChecked
                            ? 'bg-indigo-50 dark:bg-indigo-500/20 border-indigo-500 text-indigo-700 dark:text-indigo-300 font-bold'
                            : 'bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-700 text-slate-700 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800'
                        }`}
                      >
                        <span
                          className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border ${
                            isChecked
                              ? 'bg-indigo-600 border-indigo-600 text-white'
                              : 'border-slate-300 dark:border-zinc-600'
                          }`}
                        >
                          {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                        </span>
                        <span className="truncate">{sn}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 bg-slate-50 dark:bg-zinc-900/90 border-t border-slate-200 dark:border-zinc-800 flex items-center justify-between shrink-0">
          <span className="text-[11px] font-mono text-slate-500 dark:text-zinc-400">
            Qty synced: <strong className="text-slate-900 dark:text-white">{serials.length}</strong>
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-lg bg-slate-200/70 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-300 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-xs cursor-pointer"
            >
              {mode === 'entry' ? `Save (${serials.length})` : `Confirm (${serials.length})`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
