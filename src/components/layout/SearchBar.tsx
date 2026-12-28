'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  Mic,
  MicOff,
  X,
  ArrowRight,
  Package,
  Users,
  FileText,
  LayoutDashboard,
  Layers,
  Settings,
  Sparkles,
  CreditCard,
  Building,
  BarChart3,
} from 'lucide-react';
import { useERP } from '@/context/ERPContext';
import { ActiveTab } from '@/types/erp';

export default function SearchBar() {
  const { setActiveTab, items, parties, sales, purchases } = useERP();
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Global Ctrl+K / Cmd+K shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        setIsOpen(true);
      }
      if (e.key === 'Escape') {
        setIsOpen(false);
        inputRef.current?.blur();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Close dropdown when clicked outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Speech Recognition (Voice Search)
  const toggleSpeechRecognition = () => {
    // Check browser compatibility for SpeechRecognition
    const windowObj = window as unknown as {
      SpeechRecognition?: any;
      webkitSpeechRecognition?: any;
    };
    const SpeechRecognition = windowObj.SpeechRecognition || windowObj.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert('Voice recognition is not supported in this browser. Please use Chrome or Edge.');
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'en-US';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsListening(true);
        setIsOpen(true);
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setQuery(transcript);
        setIsListening(false);
      };

      recognition.onerror = () => {
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
    } catch {
      setIsListening(false);
    }
  };

  // Filtered Results
  const trimmed = query.trim().toLowerCase();

  const allNavItems: { title: string; tab: ActiveTab; icon: React.ComponentType<{ className?: string }>; category: string }[] = [
    { title: 'Dashboard & Overview', tab: 'dashboard', icon: LayoutDashboard, category: 'Navigation' },
    { title: 'Reports & Analytics Hub', tab: 'reports', icon: BarChart3, category: 'Navigation' },
    { title: 'Sales Invoices & Billing', tab: 'sales', icon: FileText, category: 'Navigation' },
    { title: 'Purchases & Vendors', tab: 'purchase', icon: Layers, category: 'Navigation' },
    { title: 'Inventory & Stock Management', tab: 'inventory', icon: Package, category: 'Navigation' },
    { title: 'Parties & Customers Directory', tab: 'parties', icon: Users, category: 'Navigation' },
    { title: 'Banking, Accounts & Cash', tab: 'banking', icon: CreditCard, category: 'Navigation' },
    { title: 'Settings & Company Config', tab: 'settings', icon: Settings, category: 'Navigation' },
  ];

  const navigationMatches = allNavItems.filter((item) => !trimmed || item.title.toLowerCase().includes(trimmed));

  const itemMatches = (items || [])
    .filter(
      (item) =>
        trimmed &&
        (item.name.toLowerCase().includes(trimmed) ||
          item.sku.toLowerCase().includes(trimmed) ||
          item.category.toLowerCase().includes(trimmed))
    )
    .slice(0, 4);

  const partyMatches = (parties || [])
    .filter(
      (party) =>
        trimmed &&
        (party.name.toLowerCase().includes(trimmed) ||
          party.phone?.toLowerCase().includes(trimmed) ||
          party.email?.toLowerCase().includes(trimmed))
    )
    .slice(0, 4);

  const saleMatches = (sales || [])
    .filter(
      (sale) =>
        trimmed &&
        (sale.invoice_number.toLowerCase().includes(trimmed) ||
          sale.customer_name.toLowerCase().includes(trimmed))
    )
    .slice(0, 3);

  const hasAnyResults =
    navigationMatches.length > 0 ||
    itemMatches.length > 0 ||
    partyMatches.length > 0 ||
    saleMatches.length > 0;

  const handleSelectNav = (tab: ActiveTab) => {
    setActiveTab(tab);
    setIsOpen(false);
    setQuery('');
  };

  return (
    <div ref={containerRef} className="relative flex-1 max-w-[340px] sm:max-w-[420px] lg:max-w-[490px] mx-2">
      {/* Search Capsule Input matching user screenshot */}
      <div
        className={`w-full h-10 bg-white rounded-full border transition-all duration-200 flex items-center px-3.5 shadow-[0_1px_4px_rgba(0,0,0,0.04)] ${
          isOpen
            ? 'border-blue-400 ring-2 ring-blue-500/10 shadow-md'
            : 'border-[#d8e2ee] hover:border-slate-300 hover:shadow-sm'
        }`}
      >
        {/* Search Magnifying Glass Icon */}
        <Search className="w-4 h-4 text-slate-400 shrink-0 mr-2.5 stroke-[2]" />

        {/* Text Input */}
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (!isOpen) setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder="Ask Solara or search guests, villas, bookings..."
          className="w-full bg-transparent text-xs sm:text-[13px] text-slate-700 placeholder:text-slate-400 focus:outline-none truncate font-normal"
        />

        {/* Clear query button if typed */}
        {query && (
          <button
            onClick={() => {
              setQuery('');
              inputRef.current?.focus();
            }}
            className="p-1 text-slate-400 hover:text-slate-600 transition-colors mr-1"
            title="Clear search"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}

        {/* Shortcut Badge (⌘K / Ctrl+K) */}
        <div className="hidden sm:flex items-center shrink-0 mr-1.5 select-none pointer-events-none">
          <kbd className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-sans font-medium bg-slate-100 text-slate-400 border border-slate-200/80">
            ⌘K
          </kbd>
        </div>

        {/* Voice Search / Microphone Pill Button */}
        <button
          type="button"
          onClick={toggleSpeechRecognition}
          title={isListening ? 'Listening... click to stop' : 'Voice Search'}
          className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-all cursor-pointer ${
            isListening
              ? 'bg-rose-500 text-white animate-pulse shadow-sm'
              : 'bg-slate-100/90 hover:bg-slate-200/90 text-slate-600'
          }`}
        >
          {isListening ? (
            <MicOff className="w-3.5 h-3.5" />
          ) : (
            <Mic className="w-3.5 h-3.5" />
          )}
        </button>
      </div>

      {/* Dropdown Results / Command Palette */}
      {isOpen && (
        <div className="absolute top-12 left-0 right-0 bg-white rounded-2xl border border-slate-200/90 shadow-2xl p-2.5 z-50 animate-in fade-in zoom-in-95 max-h-[460px] overflow-y-auto">
          {/* Solara AI Prompt Suggestion banner */}
          {query.trim().length > 0 && (
            <div
              onClick={() => {
                // If query is Solara/AI related
                alert(`Solara AI Assistant: Searching for "${query}" across villas, bookings, and records...`);
                setIsOpen(false);
              }}
              className="flex items-center gap-2.5 p-2.5 rounded-xl bg-gradient-to-r from-blue-50/80 to-indigo-50/80 hover:from-blue-100 hover:to-indigo-100 border border-blue-100 cursor-pointer transition-all mb-2"
            >
              <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center text-white shrink-0">
                <Sparkles className="w-3.5 h-3.5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-semibold text-blue-900 flex items-center gap-1.5">
                  Ask Solara AI <span className="text-[10px] font-normal text-blue-600">• Natural Query</span>
                </div>
                <div className="text-[11px] text-blue-700 truncate">&ldquo;{query}&rdquo;</div>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-blue-500 shrink-0" />
            </div>
          )}

          {/* Quick Modules / Navigation */}
          {navigationMatches.length > 0 && (
            <div className="mb-2">
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2 py-1">
                Navigation & Modules
              </div>
              <div className="space-y-0.5">
                {navigationMatches.slice(0, query ? 3 : 5).map((nav) => {
                  const Icon = nav.icon;
                  return (
                    <button
                      key={nav.tab}
                      onClick={() => handleSelectNav(nav.tab)}
                      className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-left hover:bg-slate-50 transition-colors group cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-6 h-6 rounded-lg bg-slate-100 group-hover:bg-blue-50 group-hover:text-blue-600 flex items-center justify-center text-slate-500 transition-colors">
                          <Icon className="w-3.5 h-3.5" />
                        </div>
                        <span className="text-xs font-medium text-slate-700 group-hover:text-slate-900">
                          {nav.title}
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-400 group-hover:text-slate-600 flex items-center gap-1 font-mono">
                        Go <ArrowRight className="w-3 h-3" />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Inventory Items matches */}
          {itemMatches.length > 0 && (
            <div className="mb-2 border-t border-slate-100 pt-1.5">
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2 py-1 flex items-center justify-between">
                <span>Inventory / Products</span>
                <span className="font-mono text-[9px]">{itemMatches.length} found</span>
              </div>
              <div className="space-y-0.5">
                {itemMatches.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => handleSelectNav('inventory')}
                    className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-left hover:bg-slate-50 transition-colors group cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-6 h-6 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                        <Package className="w-3.5 h-3.5" />
                      </div>
                      <div className="truncate">
                        <div className="text-xs font-medium text-slate-800 truncate">{item.name}</div>
                        <div className="text-[10px] text-slate-400 font-mono">SKU: {item.sku} • Stock: {item.current_stock}</div>
                      </div>
                    </div>
                    <div className="text-xs font-semibold text-slate-700 shrink-0 font-mono ml-2">
                      ₹{item.selling_price.toLocaleString()}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Parties / Guests / Customers matches */}
          {partyMatches.length > 0 && (
            <div className="mb-2 border-t border-slate-100 pt-1.5">
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2 py-1 flex items-center justify-between">
                <span>Parties & Guests</span>
                <span className="font-mono text-[9px]">{partyMatches.length} found</span>
              </div>
              <div className="space-y-0.5">
                {partyMatches.map((party) => (
                  <button
                    key={party.id}
                    onClick={() => handleSelectNav('parties')}
                    className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-left hover:bg-slate-50 transition-colors group cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-6 h-6 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                        <Users className="w-3.5 h-3.5" />
                      </div>
                      <div className="truncate">
                        <div className="text-xs font-medium text-slate-800 truncate">{party.name}</div>
                        <div className="text-[10px] text-slate-400 font-mono">{party.phone || party.type}</div>
                      </div>
                    </div>
                    <span className="text-[10px] text-indigo-600 bg-indigo-50 font-semibold px-2 py-0.5 rounded-full shrink-0 ml-2">
                      {party.type}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Sales Invoices / Bookings matches */}
          {saleMatches.length > 0 && (
            <div className="mb-2 border-t border-slate-100 pt-1.5">
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2 py-1 flex items-center justify-between">
                <span>Invoices & Bookings</span>
                <span className="font-mono text-[9px]">{saleMatches.length} found</span>
              </div>
              <div className="space-y-0.5">
                {saleMatches.map((sale) => (
                  <button
                    key={sale.id}
                    onClick={() => handleSelectNav('sales')}
                    className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-left hover:bg-slate-50 transition-colors group cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-6 h-6 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                        <FileText className="w-3.5 h-3.5" />
                      </div>
                      <div className="truncate">
                        <div className="text-xs font-medium text-slate-800 truncate">{sale.invoice_number}</div>
                        <div className="text-[10px] text-slate-400 truncate">{sale.customer_name}</div>
                      </div>
                    </div>
                    <div className="text-xs font-semibold text-slate-800 font-mono ml-2">
                      ₹{sale.grand_total.toLocaleString()}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* No results */}
          {!hasAnyResults && (
            <div className="py-6 text-center text-slate-400">
              <p className="text-xs font-medium">No results found for &ldquo;{query}&rdquo;</p>
              <p className="text-[11px] text-slate-400 mt-1">Try searching for products, guests, villas, or modules.</p>
            </div>
          )}

          {/* Footer keyboard guide */}
          <div className="border-t border-slate-100 mt-2 pt-2 px-2 flex items-center justify-between text-[10px] text-slate-400">
            <span>Press <kbd className="font-mono bg-slate-100 px-1 py-0.5 rounded text-[9px]">ESC</kbd> to exit</span>
            <span>Use <kbd className="font-mono bg-slate-100 px-1 py-0.5 rounded text-[9px]">⌘K</kbd> to open anytime</span>
          </div>
        </div>
      )}
    </div>
  );
}
