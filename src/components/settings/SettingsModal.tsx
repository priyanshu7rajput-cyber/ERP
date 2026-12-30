'use client';

import React, { useState, useEffect } from 'react';
import {
  X,
  Settings as SettingsIcon,
  ChevronDown,
  ChevronUp,
  User,
  CreditCard,
  Shield,
  Bell,
  HelpCircle,
  Building2,
  Check,
  CheckCircle2,
} from 'lucide-react';
import { useERP } from '@/context/ERPContext';
import CustomSelect from '../ui/CustomSelect';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const { companies, activeCompany, branches, activeBranch, setActiveCompanyId, setActiveBranchId } = useERP();

  // Navigation states
  const [activeSection, setActiveSection] = useState<'appearance' | 'language' | 'datetime' | 'shortcuts' | 'account' | 'plans' | 'privacy' | 'notification' | 'accessibility' | 'company'>('appearance');
  const [generalExpanded, setGeneralExpanded] = useState(true);

  // Appearance states matching screenshot
  const [themeMode, setThemeMode] = useState<'light' | 'dark' | 'system'>('light');
  const [selectedAccent, setSelectedAccent] = useState<string>('#4146F8');
  const [customHex, setCustomHex] = useState<string>('#4146F8');
  const [showAnimations, setShowAnimations] = useState<boolean>(true);
  const [tableView, setTableView] = useState<'standard' | 'compact'>('compact');
  const [displayLang, setDisplayLang] = useState('en-IN');
  const [currencyFormat, setCurrencyFormat] = useState('INR');
  const [dateFormat, setDateFormat] = useState('DD/MM/YYYY');

  useEffect(() => {
    const saved = localStorage.getItem('erp_theme');
    if (saved === 'dark' || saved === 'light' || saved === 'system') {
      setThemeMode(saved);
    } else if (document.documentElement.classList.contains('dark')) {
      setThemeMode('dark');
    }
  }, [isOpen]);

  const applyTheme = (mode: 'light' | 'dark' | 'system') => {
    setThemeMode(mode);
    localStorage.setItem('erp_theme', mode);
    const shouldBeDark =
      mode === 'dark' ||
      (mode === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.toggle('dark', shouldBeDark);
  };

  const presetAccents = [
    { name: 'Navy', hex: '#1e293b' },
    { name: 'Red', hex: '#ef4444' },
    { name: 'Green', hex: '#10b981' },
    { name: 'Blue', hex: '#3b82f6' },
    { name: 'Purple', hex: '#8b5cf6' },
  ];

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200">
      {/* Settings Modal Container (Exact match to screenshot) */}
      <div
        className="w-full max-w-[960px] h-[92vh] max-h-[660px] bg-white rounded-[28px] sm:rounded-[32px] shadow-2xl border border-slate-200/80 flex overflow-hidden select-none animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ================================================================= */}
        {/* LEFT SIDEBAR NAVIGATION (~250px)                                  */}
        {/* ================================================================= */}
        <aside className="w-56 sm:w-64 border-r border-slate-100 p-5 sm:p-6 flex flex-col justify-between overflow-y-auto shrink-0 bg-[#fafbfc]">
          <div className="space-y-4">
            {/* Title */}
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">Settings</h2>

            {/* Menu Items */}
            <div className="space-y-1 text-xs">
              {/* General Group */}
              <div>
                <button
                  onClick={() => setGeneralExpanded(!generalExpanded)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-semibold transition-colors cursor-pointer ${
                    ['appearance', 'language', 'datetime', 'shortcuts'].includes(activeSection)
                      ? 'bg-[#f0edff] text-[#4f46e5]'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <SettingsIcon className="w-4 h-4 text-[#4f46e5]" />
                    <span>General</span>
                  </div>
                  {generalExpanded ? (
                    <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                  )}
                </button>

                {/* General Sub-items */}
                {generalExpanded && (
                  <div className="pl-9 pr-2 py-1.5 space-y-1 text-slate-500 font-medium">
                    <button
                      onClick={() => setActiveSection('language')}
                      className={`block w-full text-left py-1 text-xs transition-colors hover:text-slate-900 cursor-pointer ${
                        activeSection === 'language' ? 'font-bold text-slate-900' : ''
                      }`}
                    >
                      Language & Region
                    </button>
                    <button
                      onClick={() => setActiveSection('appearance')}
                      className={`block w-full text-left py-1 text-xs transition-colors hover:text-slate-900 cursor-pointer ${
                        activeSection === 'appearance' ? 'font-bold text-slate-900' : ''
                      }`}
                    >
                      Appearance
                    </button>
                    <button
                      onClick={() => setActiveSection('datetime')}
                      className={`block w-full text-left py-1 text-xs transition-colors hover:text-slate-900 cursor-pointer ${
                        activeSection === 'datetime' ? 'font-bold text-slate-900' : ''
                      }`}
                    >
                      Date & Time
                    </button>
                    <button
                      onClick={() => setActiveSection('shortcuts')}
                      className={`block w-full text-left py-1 text-xs transition-colors hover:text-slate-900 cursor-pointer ${
                        activeSection === 'shortcuts' ? 'font-bold text-slate-900' : ''
                      }`}
                    >
                      Keyboard Shortcuts
                    </button>
                  </div>
                )}
              </div>

              {/* Account */}
              <button
                onClick={() => setActiveSection('account')}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-medium transition-colors cursor-pointer ${
                  activeSection === 'account'
                    ? 'bg-[#f0edff] text-[#4f46e5] font-semibold'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <User className="w-4 h-4 text-slate-500" />
                  <span>Account</span>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {/* Plans & upgrades */}
              <button
                onClick={() => setActiveSection('plans')}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-medium transition-colors cursor-pointer ${
                  activeSection === 'plans'
                    ? 'bg-[#f0edff] text-[#4f46e5] font-semibold'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <CreditCard className="w-4 h-4 text-slate-500" />
                  <span>Plans & upgrades</span>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {/* Privacy */}
              <button
                onClick={() => setActiveSection('privacy')}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-medium transition-colors cursor-pointer ${
                  activeSection === 'privacy'
                    ? 'bg-[#f0edff] text-[#4f46e5] font-semibold'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Shield className="w-4 h-4 text-slate-500" />
                  <span>Privacy</span>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {/* Notification */}
              <button
                onClick={() => setActiveSection('notification')}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-medium transition-colors cursor-pointer ${
                  activeSection === 'notification'
                    ? 'bg-[#f0edff] text-[#4f46e5] font-semibold'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Bell className="w-4 h-4 text-slate-500" />
                  <span>Notification</span>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {/* Accessibility */}
              <button
                onClick={() => setActiveSection('accessibility')}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-medium transition-colors cursor-pointer ${
                  activeSection === 'accessibility'
                    ? 'bg-[#f0edff] text-[#4f46e5] font-semibold'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <HelpCircle className="w-4 h-4 text-slate-500" />
                  <span>Accessibility</span>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {/* Company & Branches ERP Section */}
              <button
                onClick={() => setActiveSection('company')}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-medium transition-colors cursor-pointer ${
                  activeSection === 'company'
                    ? 'bg-[#f0edff] text-[#4f46e5] font-semibold'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Building2 className="w-4 h-4 text-slate-500" />
                  <span>Company & Branches</span>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>
            </div>
          </div>

          {/* Footer note */}
          <div className="pt-3 border-t border-slate-200/60 text-[10px] text-slate-400">
            PR ERP v2.4 • Build 8820
          </div>
        </aside>

        {/* ================================================================= */}
        {/* RIGHT CONTENT AREA                                                */}
        {/* ================================================================= */}
        <main className="flex-1 p-6 sm:p-8 overflow-y-auto relative no-scrollbar">
          {/* Close Button top-right */}
          <button
            onClick={onClose}
            className="absolute top-6 right-6 w-8 h-8 rounded-full bg-slate-50 hover:bg-slate-100 flex items-center justify-center text-slate-500 hover:text-slate-800 transition-colors cursor-pointer z-10"
            title="Close Settings"
          >
            <X className="w-4 h-4 stroke-[2.2]" />
          </button>

          {/* ------------------------------------------------------------- */}
          {/* APPEARANCE (EXACT MATCH TO USER SCREENSHOT)                   */}
          {/* ------------------------------------------------------------- */}
          {activeSection === 'appearance' && (
            <div className="space-y-7 animate-in fade-in duration-150 pr-2">
              {/* SECTION 1: THEMES */}
              <div>
                <h3 className="text-sm font-bold text-slate-900">Themes</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Choose your style or customize your theme
                </p>

                {/* 3 Theme Visual Mockup Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-3.5">
                  {/* Card 1: Light Mode */}
                  <div
                    onClick={() => applyTheme('light')}
                    className={`rounded-2xl border p-2.5 transition-all cursor-pointer ${
                      themeMode === 'light'
                        ? 'border-[#7c69ee] bg-[#f7f5ff] ring-2 ring-[#7c69ee]/20'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    {/* Window Mockup */}
                    <div className="h-24 sm:h-28 rounded-xl bg-slate-50 border border-slate-100 p-2 overflow-hidden flex flex-col justify-between">
                      <div className="flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#ef4444]" />
                        <span className="w-1.5 h-1.5 rounded-full bg-[#f59e0b]" />
                        <span className="w-1.5 h-1.5 rounded-full bg-[#10b981]" />
                      </div>
                      <div className="flex gap-2 flex-1 mt-2">
                        <div className="w-1/3 bg-white rounded-md border border-slate-100/80" />
                        <div className="flex-1 space-y-1.5">
                          <div className="h-4 bg-white rounded-md border border-slate-100/80" />
                          <div className="h-8 bg-white rounded-md border border-slate-100/80" />
                        </div>
                      </div>
                    </div>
                    {/* Radio Button & Label */}
                    <div className="flex items-center gap-2 mt-2.5 px-1">
                      <div
                        className={`w-4 h-4 rounded-full flex items-center justify-center transition-all ${
                          themeMode === 'light'
                            ? 'bg-[#4f46e5] text-white'
                            : 'border border-slate-300'
                        }`}
                      >
                        {themeMode === 'light' && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                      </div>
                      <span className="text-xs font-semibold text-slate-800">Light Mode</span>
                    </div>
                  </div>

                  {/* Card 2: Dark Mode */}
                  <div
                    onClick={() => applyTheme('dark')}
                    className={`rounded-2xl border p-2.5 transition-all cursor-pointer ${
                      themeMode === 'dark'
                        ? 'border-[#7c69ee] bg-[#f7f5ff] ring-2 ring-[#7c69ee]/20'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    {/* Window Mockup Dark */}
                    <div className="h-24 sm:h-28 rounded-xl bg-[#1e293b] border border-slate-800 p-2 overflow-hidden flex flex-col justify-between">
                      <div className="flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#ef4444]" />
                        <span className="w-1.5 h-1.5 rounded-full bg-[#f59e0b]" />
                        <span className="w-1.5 h-1.5 rounded-full bg-[#10b981]" />
                      </div>
                      <div className="flex gap-2 flex-1 mt-2">
                        <div className="w-1/3 bg-[#334155] rounded-md" />
                        <div className="flex-1 space-y-1.5">
                          <div className="h-4 bg-[#334155] rounded-md" />
                          <div className="h-8 bg-[#334155] rounded-md" />
                        </div>
                      </div>
                    </div>
                    {/* Radio Button & Label */}
                    <div className="flex items-center gap-2 mt-2.5 px-1">
                      <div
                        className={`w-4 h-4 rounded-full flex items-center justify-center transition-all ${
                          themeMode === 'dark'
                            ? 'bg-[#4f46e5] text-white'
                            : 'border border-slate-300'
                        }`}
                      >
                        {themeMode === 'dark' && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                      </div>
                      <span className="text-xs font-semibold text-slate-800">Dark Mode</span>
                    </div>
                  </div>

                  {/* Card 3: System Preferences */}
                  <div
                    onClick={() => applyTheme('system')}
                    className={`rounded-2xl border p-2.5 transition-all cursor-pointer ${
                      themeMode === 'system'
                        ? 'border-[#7c69ee] bg-[#f7f5ff] ring-2 ring-[#7c69ee]/20'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    {/* Window Mockup Split */}
                    <div className="h-24 sm:h-28 rounded-xl border border-slate-200 overflow-hidden flex">
                      <div className="w-1/2 bg-slate-50 p-2 border-r border-slate-200 flex flex-col justify-between">
                        <div className="flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#ef4444]" />
                          <span className="w-1.5 h-1.5 rounded-full bg-[#f59e0b]" />
                          <span className="w-1.5 h-1.5 rounded-full bg-[#10b981]" />
                        </div>
                        <div className="h-10 bg-white rounded-md border border-slate-100 mt-2" />
                      </div>
                      <div className="w-1/2 bg-[#1e293b] p-2 flex flex-col justify-between">
                        <div className="h-3 bg-[#334155] rounded-md" />
                        <div className="h-10 bg-[#334155] rounded-md mt-2" />
                      </div>
                    </div>
                    {/* Radio Button & Label */}
                    <div className="flex items-center gap-2 mt-2.5 px-1">
                      <div
                        className={`w-4 h-4 rounded-full flex items-center justify-center transition-all ${
                          themeMode === 'system'
                            ? 'bg-[#4f46e5] text-white'
                            : 'border border-slate-300'
                        }`}
                      >
                        {themeMode === 'system' && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                      </div>
                      <span className="text-xs font-semibold text-slate-800 truncate">
                        System Preferences
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* SECTION 2: ACCENT COLORS */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Accent Colors</h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Use system or custom accent colors
                  </p>
                </div>

                {/* Color dots & Custom Hex Input */}
                <div className="flex items-center gap-2 flex-wrap">
                  {presetAccents.map((accent) => (
                    <button
                      key={accent.hex}
                      onClick={() => {
                        setSelectedAccent(accent.hex);
                        setCustomHex(accent.hex);
                      }}
                      className={`w-5 h-5 rounded-full transition-all cursor-pointer ${
                        selectedAccent === accent.hex ? 'ring-2 ring-offset-2 ring-slate-800 scale-110' : ''
                      }`}
                      style={{ backgroundColor: accent.hex }}
                      title={accent.name}
                    />
                  ))}

                  {/* Custom Hex Badge */}
                  <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200 text-xs font-mono ml-1">
                    <span className="text-[10px] text-slate-400 font-sans font-medium">Custom Color</span>
                    <input
                      type="text"
                      value={customHex}
                      onChange={(e) => {
                        setCustomHex(e.target.value);
                        setSelectedAccent(e.target.value);
                      }}
                      className="w-16 bg-transparent text-slate-800 font-semibold focus:outline-none text-[11px]"
                    />
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-black/10 shrink-0"
                      style={{ backgroundColor: selectedAccent }}
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 3: SHOW ANIMATIONS */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Show Animations</h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Enable or disable UI animations
                  </p>
                </div>

                {/* Toggle Switch */}
                <button
                  type="button"
                  onClick={() => setShowAnimations(!showAnimations)}
                  className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                    showAnimations ? 'bg-[#4f46e5]' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`block w-4 h-4 rounded-full bg-white shadow-xs transition-transform transform ${
                      showAnimations ? 'translate-x-6' : 'translate-x-1'
                    } top-1`}
                  />
                </button>
              </div>

              {/* SECTION 4: TABLES VIEW */}
              <div className="pt-2 border-t border-slate-100">
                <h3 className="text-sm font-bold text-slate-900">Tables View</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Customize how tables are displayed in your app
                </p>

                {/* 2 Table View Mockups */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-3.5">
                  <div
                    onClick={() => setTableView('standard')}
                    className={`rounded-2xl border p-3.5 transition-all cursor-pointer ${
                      tableView === 'standard'
                        ? 'border-[#7c69ee] bg-[#f7f5ff] ring-2 ring-[#7c69ee]/20'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="text-[11px] font-bold text-slate-700 mb-2">Standard Spacing</div>
                    <div className="space-y-1.5 p-2 bg-slate-50 rounded-xl border border-slate-100">
                      <div className="h-4 bg-white rounded border border-slate-200/60" />
                      <div className="h-4 bg-white rounded border border-slate-200/60" />
                      <div className="h-4 bg-white rounded border border-slate-200/60" />
                    </div>
                  </div>

                  <div
                    onClick={() => setTableView('compact')}
                    className={`rounded-2xl border p-3.5 transition-all cursor-pointer ${
                      tableView === 'compact'
                        ? 'border-[#7c69ee] bg-[#f7f5ff] ring-2 ring-[#7c69ee]/20'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="text-[11px] font-bold text-slate-700 mb-2">Compact ERP Density</div>
                    <div className="space-y-1 p-2 bg-slate-50 rounded-xl border border-slate-100">
                      <div className="h-3 bg-white rounded border border-slate-200/60" />
                      <div className="h-3 bg-white rounded border border-slate-200/60" />
                      <div className="h-3 bg-white rounded border border-slate-200/60" />
                      <div className="h-3 bg-white rounded border border-slate-200/60" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ------------------------------------------------------------- */}
          {/* LANGUAGE & REGION                                             */}
          {/* ------------------------------------------------------------- */}
          {activeSection === 'language' && (
            <div className="space-y-5 animate-in fade-in duration-150">
              <h3 className="text-sm font-bold text-slate-900">Language & Region</h3>
              <p className="text-xs text-slate-400">Select language and regional formatting.</p>
              <div className="space-y-3 max-w-md text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Display Language</label>
                  <CustomSelect
                    value={displayLang}
                    onChange={setDisplayLang}
                    options={[
                      { value: 'en-IN', label: 'English (India) - en-IN' },
                      { value: 'hi-IN', label: 'Hindi (हिन्दी) - hi-IN' },
                      { value: 'en-US', label: 'English (US) - en-US' },
                    ]}
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Currency Format</label>
                  <CustomSelect
                    value={currencyFormat}
                    onChange={setCurrencyFormat}
                    options={[
                      { value: 'INR', label: 'Indian Rupee (₹ Lakhs & Crores)' },
                      { value: 'USD', label: 'US Dollar ($ Millions)' },
                    ]}
                  />
                </div>
              </div>
            </div>
          )}

          {/* ------------------------------------------------------------- */}
          {/* DATE & TIME                                                   */}
          {/* ------------------------------------------------------------- */}
          {activeSection === 'datetime' && (
            <div className="space-y-5 animate-in fade-in duration-150">
              <h3 className="text-sm font-bold text-slate-900">Date & Time</h3>
              <p className="text-xs text-slate-400">Configure fiscal year and invoice timestamps.</p>
              <div className="space-y-3 max-w-md text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Time Zone</label>
                  <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 font-mono text-slate-700">
                    Asia/Kolkata (IST +05:30)
                  </div>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Date Format</label>
                  <CustomSelect
                    value={dateFormat}
                    onChange={setDateFormat}
                    options={[
                      { value: 'DD/MM/YYYY', label: 'DD/MM/YYYY (e.g. 22/11/2026)' },
                      { value: 'YYYY-MM-DD', label: 'YYYY-MM-DD (e.g. 2026-11-22)' },
                    ]}
                  />
                </div>
              </div>
            </div>
          )}

          {/* ------------------------------------------------------------- */}
          {/* KEYBOARD SHORTCUTS                                            */}
          {/* ------------------------------------------------------------- */}
          {activeSection === 'shortcuts' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <h3 className="text-sm font-bold text-slate-900">Keyboard Shortcuts</h3>
              <div className="space-y-2 max-w-md text-xs">
                {[
                  { action: 'Quick Command & Search', key: '⌘K / Ctrl+K' },
                  { action: 'Close Modal or Dialog', key: 'ESC' },
                  { action: 'Switch to Dashboard', key: 'Alt+D' },
                  { action: 'New Invoice Voucher', key: 'Alt+N' },
                ].map((s, i) => (
                  <div key={i} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="text-slate-700 font-medium">{s.action}</span>
                    <kbd className="px-2 py-0.5 rounded bg-white border border-slate-200 font-mono text-[10px] shadow-2xs font-bold text-slate-600">
                      {s.key}
                    </kbd>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ------------------------------------------------------------- */}
          {/* COMPANY & BRANCHES                                            */}
          {/* ------------------------------------------------------------- */}
          {activeSection === 'company' && (
            <div className="space-y-5 animate-in fade-in duration-150">
              <h3 className="text-sm font-bold text-slate-900">Active Companies & Branches</h3>
              <div className="space-y-2">
                {companies.map((c) => (
                  <div
                    key={c.id}
                    onClick={() => setActiveCompanyId(c.id)}
                    className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                      c.id === activeCompany.id
                        ? 'border-blue-500 bg-blue-50/50'
                        : 'border-slate-100 hover:bg-slate-50'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-bold text-slate-900">{c.name}</div>
                      <div className="text-[10px] text-slate-400 font-mono">GSTIN: {c.gstin} • {c.state}</div>
                    </div>
                    {c.id === activeCompany.id && (
                      <CheckCircle2 className="w-4 h-4 text-blue-600" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ------------------------------------------------------------- */}
          {/* ACCOUNT, PLANS, PRIVACY, NOTIFICATIONS, ACCESSIBILITY         */}
          {/* ------------------------------------------------------------- */}
          {['account', 'plans', 'privacy', 'notification', 'accessibility'].includes(activeSection) && (
            <div className="py-12 text-center text-slate-400 space-y-2">
              <p className="text-sm font-bold text-slate-800 capitalize">{activeSection} Settings</p>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                All parameters for {activeSection} are synced with the active cloud workspace profile.
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
