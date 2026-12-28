'use client';

import React, { useState } from 'react';
import { useERP } from '@/context/ERPContext';
import { ActiveTab } from '@/types/erp';
import SearchBar from './SearchBar';
import NotificationPanel from './NotificationPanel';
import SettingsModal from '../settings/SettingsModal';
import {
  Bell,
  Menu,
  Building2,
  ChevronDown,
  CheckCircle2,
  RefreshCw,
  BarChart3,
  Settings as SettingsIcon,
  Sun,
  Moon,
} from 'lucide-react';

export default function Navbar() {
  const {
    activeTab,
    setActiveTab,
    companies,
    activeCompany,
    setActiveCompanyId,
    branches,
    activeBranch,
    setActiveBranchId,
    resetToSampleData,
  } = useERP();

  const [companyDropdownOpen, setCompanyDropdownOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);

  React.useEffect(() => {
    const saved = localStorage.getItem('erp_theme');
    const shouldBeDark = saved === 'dark';
    setIsDark(shouldBeDark);
    document.documentElement.classList.toggle('dark', shouldBeDark);
  }, []);

  const toggleTheme = () => {
    setIsDark((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle('dark', next);
      localStorage.setItem('erp_theme', next ? 'dark' : 'light');
      return next;
    });
  };

  return (
    <header className="bg-[#e8ecf1] border-b border-[#d8e2ee] px-3 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-2 sm:gap-3 fixed top-0 left-0 right-0 z-40 w-full max-w-full min-w-0 print:hidden">
      {/* Left: Brand Monogram Logo & Company/Branch Switcher */}
      <div className="flex items-center gap-2 sm:gap-4 min-w-0 flex-wrap">
        <div
          className="flex items-center gap-2 cursor-pointer select-none"
          onClick={() => setActiveTab('dashboard')}
        >
          <div className="flex items-center gap-1 font-black text-xl tracking-tight text-[#06204c]">
            <span className="w-1.5 h-5 bg-[#0a2046] rounded-full inline-block"></span>
            <span className="w-1.5 h-5 bg-[#2563eb] rounded-full inline-block"></span>
            <span className="font-extrabold tracking-wider ml-1.5 text-base text-[#06204c]">
              PR <span className="text-xs font-bold text-blue-600 font-mono">ERP</span>
            </span>
          </div>
        </div>

        {/* Company & Branch Pill */}
        <div className="relative">
          <button
            onClick={() => setCompanyDropdownOpen(!companyDropdownOpen)}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 hover:bg-white border border-[#d8e2ee] text-xs text-slate-700 transition-colors cursor-pointer shadow-2xs"
          >
            <Building2 className="w-3.5 h-3.5 text-blue-600" />
            <span className="font-semibold max-w-[140px] truncate">{activeCompany.name}</span>
            <span className="text-[10px] text-slate-400 font-mono hidden sm:inline">• {activeBranch.code}</span>
            <ChevronDown className="w-3 h-3 text-slate-400" />
          </button>

          {companyDropdownOpen && (
            <div
              className="absolute left-0 mt-2 w-72 rounded-2xl bg-white border border-slate-200 shadow-xl p-3 z-50 animate-in fade-in zoom-in-95"
              onMouseLeave={() => setCompanyDropdownOpen(false)}
            >
              <div className="text-[10px] font-bold text-slate-400 tracking-wider uppercase mb-1 px-1">
                Select Company
              </div>
              <div className="space-y-1">
                {companies.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => {
                      setActiveCompanyId(c.id);
                      setCompanyDropdownOpen(false);
                    }}
                    className={`w-full flex items-center justify-between p-2 rounded-xl text-xs text-left transition-colors ${c.id === activeCompany.id
                      ? 'bg-blue-50 text-blue-700 font-semibold'
                      : 'text-slate-700 hover:bg-slate-50'
                      }`}
                  >
                    <div>
                      <div>{c.name}</div>
                      <div className="text-[10px] font-mono text-slate-400">{c.gstin}</div>
                    </div>
                    {c.id === activeCompany.id && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />
                    )}
                  </button>
                ))}
              </div>

              <div className="border-t border-slate-100 my-2" />

              <div className="text-[10px] font-bold text-slate-400 tracking-wider uppercase mb-1 px-1">
                Select Branch Location
              </div>
              <div className="space-y-1">
                {branches
                  .filter((b) => b.company_id === activeCompany.id)
                  .map((b) => (
                    <button
                      key={b.id}
                      onClick={() => {
                        setActiveBranchId(b.id);
                        setCompanyDropdownOpen(false);
                      }}
                      className={`w-full flex items-center justify-between p-2 rounded-xl text-xs text-left transition-colors ${b.id === activeBranch.id
                        ? 'bg-emerald-50 text-emerald-700 font-semibold'
                        : 'text-slate-700 hover:bg-slate-50'
                        }`}
                    >
                      <div>
                        <span>{b.name}</span>
                        <span className="text-[10px] text-slate-400 ml-1 font-mono">({b.code})</span>
                      </div>
                      {b.id === activeBranch.id && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      )}
                    </button>
                  ))}
              </div>
            </div>
          )}
        </div>

        {/* Reports Navigation Button */}
        <button
          onClick={() => setActiveTab('reports')}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer shadow-2xs ${
            activeTab === 'reports'
              ? 'bg-[#0a2046] text-white shadow-xs'
              : 'bg-white/90 hover:bg-white border border-[#d8e2ee] text-slate-700 hover:text-slate-900'
          }`}
        >
          <BarChart3 className={`w-3.5 h-3.5 ${activeTab === 'reports' ? 'text-white' : 'text-blue-600'}`} />
          <span>Reports</span>
        </button>
      </div>

      {/* Center: Search Button / Capsule Bar (Matching Screenshot) */}
      <SearchBar />

      {/* Right: User Profile, Notifications, Action Buttons */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* User Card: Robert Smith / Therapist style */}
        <div className="flex items-center gap-2.5 pl-1 sm:pl-2">
          <div className="w-8 h-8 rounded-full bg-white border border-[#d8e2ee] overflow-hidden flex items-center justify-center font-bold text-xs text-[#06204c] shadow-2xs">
            RS
          </div>
          <div className="hidden sm:block text-left leading-tight">
            <div className="text-xs font-bold text-[#06204c]">Priyanshu Rajput</div>
            <div className="text-[10px] font-semibold text-slate-400 tracking-wider uppercase">
              ADMIN
            </div>
          </div>
        </div>

        {/* Notification Bell with Dropdown Panel */}
        <div className="relative">
          <button
            onClick={() => setNotificationOpen(!notificationOpen)}
            title="Notifications"
            className={`relative w-9 h-9 rounded-full border flex items-center justify-center transition-all cursor-pointer shadow-2xs ${
              notificationOpen
                ? 'bg-[#0a2046] text-white border-[#0a2046]'
                : 'bg-white hover:bg-slate-50 border-[#d8e2ee] text-slate-600'
            }`}
          >
            <Bell className="w-3.5 h-3.5" />
            <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#ff5722] ring-2 ring-white animate-pulse" />
          </button>

          <NotificationPanel
            isOpen={notificationOpen}
            onClose={() => setNotificationOpen(false)}
          />
        </div>

        {/* Reset / Refresh Button */}
        <button
          onClick={resetToSampleData}
          title="Reset Sample Data"
          className="w-9 h-9 rounded-full bg-white hover:bg-slate-50 border border-[#d8e2ee] flex items-center justify-center text-slate-600 transition-colors cursor-pointer shadow-2xs"
        >
          <RefreshCw className="w-3.5 h-3.5" />
        </button>

        {/* Crescent Moon Pill Toggle Switch */}
        <button
          type="button"
          role="switch"
          aria-checked={!isDark}
          onClick={toggleTheme}
          title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          aria-label="Toggle dark and light mode"
          className="pill-switch shrink-0 w-[68px] h-9 rounded-full inline-flex items-center justify-center border border-slate-300 dark:border-zinc-700"
        >
          <span className="pill-bezel" aria-hidden="true" />
          <span className="rim-highlight" aria-hidden="true" />
          <span className="glass-sheen" aria-hidden="true" />
          <span className="moon-wrap" aria-hidden="true">
            <svg className="moon-svg" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79Z" />
            </svg>
          </span>
        </button>

        {/* Settings button */}
        <button
          onClick={() => setSettingsOpen(true)}
          title="Settings & Appearance"
          className="w-9 h-9 rounded-full bg-white hover:bg-slate-50 border border-[#d8e2ee] flex items-center justify-center text-[#06204c] transition-colors cursor-pointer shadow-2xs"
        >
          <SettingsIcon className="w-4 h-4" />
        </button>
      </div>

      {/* Settings Modal (Matching Exact Screenshot) */}
      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />
    </header>
  );
}
