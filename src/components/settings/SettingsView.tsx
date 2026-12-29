'use client';

import React, { useState } from 'react';
import { useERP } from '@/context/ERPContext';
import { Database, Building2, Store, Plus, CheckCircle2, Settings as SettingsIcon } from 'lucide-react';
import { isSupabaseConfigured } from '@/lib/supabase';
import SettingsModal from './SettingsModal';

export default function SettingsView() {
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const {
    companies,
    activeCompany,
    branches,
    activeBranch,
    addCompany,
    addBranch,
  } = useERP();

  // New Company form
  const [newCompName, setNewCompName] = useState('');
  const [newGstin, setNewGstin] = useState('');
  const [newCompState, setNewCompState] = useState('Delhi');
  const [newCompStateCode, setNewCompStateCode] = useState('07');

  // New Branch form
  const [newBranchName, setNewBranchName] = useState('');
  const [newBranchCode, setNewBranchCode] = useState('');
  const [newBranchState, setNewBranchState] = useState('Delhi');

  const handleAddCompany = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCompName || !newGstin) return;

    addCompany({
      name: newCompName,
      legal_name: newCompName,
      gstin: newGstin.toUpperCase(),
      state: newCompState,
      state_code: newCompStateCode,
      email: 'admin@company.com',
      phone: '+91 99999 99999',
      address: `${newCompState}, India`,
      currency: 'INR',
    });

    setNewCompName('');
    setNewGstin('');
  };

  const handleAddBranch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBranchName || !newBranchCode) return;

    addBranch({
      company_id: activeCompany.id,
      name: newBranchName,
      code: newBranchCode.toUpperCase(),
      state: newBranchState,
      state_code: newBranchState === 'Delhi' ? '07' : '06',
      address: `${newBranchName}, ${newBranchState}`,
      phone: activeCompany.phone,
      is_main: false,
    });

    setNewBranchName('');
    setNewBranchCode('');
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="pb-2 border-b border-slate-200 dark:border-zinc-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-semibold text-slate-900 dark:text-zinc-100 tracking-tight">
              Organization Master, Branches & Database Engine
            </h1>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/20">
              Multi-Tenant
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
            Manage corporate entities, warehouse branches, and Supabase PostgreSQL credentials.
          </p>
        </div>

        <button
          onClick={() => setIsSettingsModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#4f46e5] hover:bg-[#4338ca] text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer self-start sm:self-auto shrink-0"
        >
          <SettingsIcon className="w-3.5 h-3.5" />
          <span>Customize Appearance & Themes</span>
        </button>
      </div>

      <SettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
      />

      {/* Supabase Connection Status Card */}
      <div className="rounded-xl bg-white dark:bg-[#0d121f] border border-slate-200 dark:border-zinc-800/90 p-5 space-y-4 shadow-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Database className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-zinc-100 flex items-center gap-2">
                <span>Relational Core: Supabase (PostgreSQL 16)</span>
                <span
                  className={`text-[10px] font-mono px-2 py-0.2 rounded font-semibold ${
                    isSupabaseConfigured
                      ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30'
                      : 'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 border border-slate-200 dark:border-zinc-700/60'
                  }`}
                >
                  {isSupabaseConfigured ? 'Connected to Cloud DB' : 'Offline / Local Persistence Active'}
                </span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                Strict ACID integrity, foreign key cascades, and GST tax ledger triggers.
              </p>
            </div>
          </div>
        </div>

        <div className="p-4 bg-slate-50 dark:bg-zinc-900/60 rounded-lg border border-slate-200 dark:border-zinc-800 text-xs text-slate-700 dark:text-zinc-300 space-y-2 font-mono">
          <p className="font-semibold text-slate-900 dark:text-zinc-200">Supabase Connection Guide:</p>
          <ol className="list-decimal list-inside space-y-1 text-slate-500 dark:text-zinc-400 text-[11px]">
            <li>Open your project at supabase.com and navigate to SQL Editor.</li>
            <li>Run the script at: <code className="text-indigo-600 dark:text-indigo-400">supabase/schema.sql</code></li>
            <li>Add project credentials to your <code className="text-indigo-600 dark:text-indigo-400">.env.local</code>:</li>
          </ol>

          <div className="p-3 bg-slate-100 dark:bg-black/40 rounded border border-slate-200 dark:border-zinc-800/80 text-[11px] text-slate-700 dark:text-zinc-300 space-y-1">
            <div>NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co</div>
            <div>NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here</div>
          </div>
        </div>
      </div>

      {/* Companies & Branches */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Companies List */}
        <div className="rounded-xl bg-white dark:bg-[#0d121f] border border-slate-200 dark:border-zinc-800/90 p-4 space-y-3 shadow-xs">
          <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-zinc-800/80">
            <h3 className="text-xs font-semibold text-slate-700 dark:text-zinc-200 uppercase tracking-wider font-mono">
              Corporate Legal Entities ({companies.length})
            </h3>
          </div>

          <div className="space-y-2">
            {companies.map((comp) => (
              <div
                key={comp.id}
                className={`p-3 rounded-lg border text-xs transition-all ${
                  comp.id === activeCompany.id
                    ? 'bg-indigo-50 dark:bg-indigo-950/20 border-indigo-200 dark:border-indigo-500/40'
                    : 'bg-slate-50 dark:bg-zinc-900/40 border-slate-200 dark:border-zinc-800'
                }`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-semibold text-slate-900 dark:text-zinc-100">{comp.name}</h4>
                    <p className="text-[10px] text-slate-500 dark:text-zinc-400">{comp.legal_name}</p>
                    <p className="text-[10px] font-mono text-indigo-600 dark:text-indigo-400 mt-1">
                      GSTIN: {comp.gstin} • State: {comp.state} ({comp.state_code})
                    </p>
                  </div>
                  {comp.id === activeCompany.id && (
                    <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-indigo-600 text-white font-semibold">
                      Active
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handleAddCompany} className="pt-3 border-t border-slate-200 dark:border-zinc-800/80 space-y-2 text-xs">
            <span className="text-[11px] font-mono font-semibold text-slate-500 dark:text-zinc-400 uppercase">
              Register New Company
            </span>
            <input
              type="text"
              placeholder="Company Name"
              value={newCompName}
              onChange={(e) => setNewCompName(e.target.value)}
              className="w-full bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700/80 rounded-lg p-2 text-slate-900 dark:text-white"
              required
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="GSTIN (15 Digits)"
                value={newGstin}
                onChange={(e) => setNewGstin(e.target.value)}
                className="w-full bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700/80 rounded-lg p-2 text-slate-900 dark:text-white font-mono"
                required
              />
              <select
                value={newCompState}
                onChange={(e) => {
                  setNewCompState(e.target.value);
                  setNewCompStateCode(
                    e.target.value === 'Delhi' ? '07' : e.target.value === 'Haryana' ? '06' : '27'
                  );
                }}
                className="w-full bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700/80 rounded-lg p-2 text-slate-900 dark:text-white"
              >
                <option value="Delhi">Delhi (07)</option>
                <option value="Haryana">Haryana (06)</option>
                <option value="Maharashtra">Maharashtra (27)</option>
              </select>
            </div>
            <button
              type="submit"
              className="w-full py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-lg cursor-pointer"
            >
              + Create Company
            </button>
          </form>
        </div>

        {/* Branches */}
        <div className="rounded-xl bg-white dark:bg-[#0d121f] border border-slate-200 dark:border-zinc-800/90 p-4 space-y-3 shadow-xs">
          <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-zinc-800/80">
            <h3 className="text-xs font-semibold text-slate-700 dark:text-zinc-200 uppercase tracking-wider font-mono">
              Branch Locations for {activeCompany.name}
            </h3>
          </div>

          <div className="space-y-2">
            {branches
              .filter((b) => b.company_id === activeCompany.id)
              .map((branch) => (
                <div
                  key={branch.id}
                  className={`p-3 rounded-lg border text-xs transition-all ${
                    branch.id === activeBranch.id
                      ? 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-500/40'
                      : 'bg-slate-50 dark:bg-zinc-900/40 border-slate-200 dark:border-zinc-800'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-semibold text-slate-900 dark:text-zinc-100">{branch.name}</h4>
                      <p className="text-[10px] text-slate-500 dark:text-zinc-400 font-mono">Code: {branch.code}</p>
                      <p className="text-[10px] text-emerald-600 dark:text-emerald-400 mt-1 font-mono">
                        {branch.state} ({branch.state_code}) • {branch.is_main ? 'Main HQ' : 'Branch Hub'}
                      </p>
                    </div>
                    {branch.id === activeBranch.id && (
                      <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-emerald-600 text-white font-semibold">
                        Selected
                      </span>
                    )}
                  </div>
                </div>
              ))}
          </div>

          <form onSubmit={handleAddBranch} className="pt-3 border-t border-slate-200 dark:border-zinc-800/80 space-y-2 text-xs">
            <span className="text-[11px] font-mono font-semibold text-slate-500 dark:text-zinc-400 uppercase">
              Add Branch
            </span>
            <input
              type="text"
              placeholder="Branch Name (e.g. Bangalore Hub)"
              value={newBranchName}
              onChange={(e) => setNewBranchName(e.target.value)}
              className="w-full bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700/80 rounded-lg p-2 text-slate-900 dark:text-white"
              required
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="Code (e.g. BLR-01)"
                value={newBranchCode}
                onChange={(e) => setNewBranchCode(e.target.value)}
                className="w-full bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700/80 rounded-lg p-2 text-slate-900 dark:text-white font-mono"
                required
              />
              <select
                value={newBranchState}
                onChange={(e) => setNewBranchState(e.target.value)}
                className="w-full bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700/80 rounded-lg p-2 text-slate-900 dark:text-white"
              >
                <option value="Delhi">Delhi</option>
                <option value="Haryana">Haryana</option>
                <option value="Maharashtra">Maharashtra</option>
              </select>
            </div>
            <button
              type="submit"
              className="w-full py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg cursor-pointer"
            >
              + Create Branch
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
