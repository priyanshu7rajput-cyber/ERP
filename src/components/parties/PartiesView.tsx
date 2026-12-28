'use client';

import React, { useState } from 'react';
import { useERP } from '@/context/ERPContext';
import { Party, PartyType } from '@/types/erp';
import {
  Plus,
  Search,
  Phone,
  Mail,
  MoreHorizontal,
  ChevronLeft,
  FileText,
  Calendar,
  CreditCard,
  CheckCircle2,
  AlertCircle,
  Building2,
  Globe,
  UploadCloud,
  Check,
} from 'lucide-react';

export default function PartiesView() {
  const { parties, activeCompany, addParty } = useERP();
  const [viewMode, setViewMode] = useState<'list' | 'add'>('list');
  const [activeFilterTab, setActiveFilterTab] = useState<'ALL' | 'CUSTOMER' | 'VENDOR'>('CUSTOMER');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedContactIds, setSelectedContactIds] = useState<string[]>([]);

  // Form State for "Add new contact"
  const [formData, setFormData] = useState({
    type: 'CUSTOMER' as PartyType,
    companyName: 'Innovations Ltd',
    contactPerson: 'John Doe',
    email: 'innovationsltd@mail.com',
    phone: '+1 (555) 789-0123',
    website: 'www.innovationsltd.com',
    taxId: '6435-91874',
    address: '123 Oak Street',
    country: 'United States',
    state: 'California',
    city: 'Sunnyvale',
    postalCode: '94085',
    vatGstNumber: 'US1234567890CALI',
    openingBalance: '0',
  });

  // Built-in Sample Customers matching reference mockup
  const sampleMockupContacts: Party[] = [
    {
      id: 'mock-1',
      company_id: activeCompany.id,
      type: 'CUSTOMER',
      name: 'Global Ventures Ltd',
      contact_person: 'Alex Johnson',
      email: 'ventures@mail.com',
      phone: '+1 (555) 345-6789',
      address: '742 Evergreen Terrace, Springfield',
      state: 'California',
      state_code: 'CA',
      opening_balance: 12400,
      current_balance: 12400,
    },
    {
      id: 'mock-2',
      company_id: activeCompany.id,
      type: 'CUSTOMER',
      name: 'Tech Solutions',
      contact_person: 'Mark Anderson',
      email: 'globaltech@mail.com',
      phone: '+1 (555) 456-7890',
      address: '100 Silicon Blvd, San Jose',
      state: 'California',
      state_code: 'CA',
      opening_balance: 18200,
      current_balance: 18200,
    },
    {
      id: 'mock-3',
      company_id: activeCompany.id,
      type: 'CUSTOMER',
      name: 'Elite Services LLC',
      contact_person: 'Sarah Johnson',
      email: 'eliteservices@mail.com',
      phone: '+1 (555) 987-6543',
      address: '220 Park Avenue, New York',
      state: 'New York',
      state_code: 'NY',
      opening_balance: 15500,
      current_balance: 15500,
    },
    {
      id: 'mock-4',
      company_id: activeCompany.id,
      type: 'CUSTOMER',
      name: 'Swift Enterprises',
      contact_person: 'Alex Turner',
      email: 'swiftenterprises@mail.com',
      phone: '+1 (555) 678-9012',
      address: '500 Tech Hub Way, Austin',
      state: 'Texas',
      state_code: 'TX',
      opening_balance: 9400,
      current_balance: 9400,
    },
    {
      id: 'mock-5',
      company_id: activeCompany.id,
      type: 'CUSTOMER',
      name: 'Prime Solutions',
      contact_person: 'Michael Lee',
      email: 'primesolutions@mail.com',
      phone: '+1 (555) 234-5678',
      address: '12 Harbor Drive, Seattle',
      state: 'Washington',
      state_code: 'WA',
      opening_balance: 22100,
      current_balance: 22100,
    },
  ];

  // Merge ERP parties with mockup sample parties
  const allContactsList: Party[] = [
    ...sampleMockupContacts,
    ...parties.filter((p) => p.company_id === activeCompany.id),
  ];

  // Filtered contacts
  const filteredContacts = allContactsList.filter((c) => {
    const matchesTab =
      activeFilterTab === 'ALL'
        ? true
        : activeFilterTab === 'CUSTOMER'
        ? c.type === 'CUSTOMER' || c.type === 'BOTH'
        : c.type === 'VENDOR' || c.type === 'BOTH';

    const matchesSearch =
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.contact_person && c.contact_person.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (c.email && c.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
      c.phone.includes(searchTerm);

    return matchesTab && matchesSearch;
  });

  const toggleSelectContact = (id: string) => {
    setSelectedContactIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedContactIds.length === filteredContacts.length) {
      setSelectedContactIds([]);
    } else {
      setSelectedContactIds(filteredContacts.map((c) => c.id));
    }
  };

  const handleCreateContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.companyName) return;

    addParty({
      company_id: activeCompany.id,
      type: formData.type,
      name: formData.companyName,
      contact_person: formData.contactPerson,
      email: formData.email,
      phone: formData.phone,
      address: formData.address,
      state: formData.state,
      state_code: '07',
      gstin: formData.vatGstNumber || formData.taxId,
      opening_balance: Number(formData.openingBalance) || 0,
      current_balance: Number(formData.openingBalance) || 0,
    });

    setViewMode('list');
  };

  // =========================================================================
  // VIEW 2: "ADD NEW CONTACT" FORM (Exact match to Right Tablet Mockup)
  // =========================================================================
  if (viewMode === 'add') {
    return (
      <div className="bg-white rounded-[28px] p-6 sm:p-8 md:p-10 shadow-2xl border border-slate-100 max-w-[1200px] mx-auto select-none font-sans text-slate-800 transition-all">
        {/* Top Header Row: Back button & Create Contact Button */}
        <div className="flex items-center justify-between pb-6 border-b border-slate-100">
          <button
            onClick={() => setViewMode('list')}
            className="flex items-center gap-1.5 text-xl font-bold text-slate-900 hover:text-black transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
            <span>Add new contact</span>
          </button>

          <button
            onClick={handleCreateContact}
            className="px-6 py-2.5 bg-black hover:bg-slate-900 text-white rounded-full font-bold text-xs shadow-md transition-all cursor-pointer active:scale-95"
          >
            Create contact
          </button>
        </div>

        <form onSubmit={handleCreateContact} className="mt-6 space-y-8">
          {/* Profile Picture Box */}
          <div className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50/70 border border-slate-100 max-w-sm">
            <div className="w-14 h-14 rounded-2xl bg-[#0284c7] flex items-center justify-center font-black text-2xl text-white shadow-md">
              A
            </div>
            <div>
              <div className="text-xs font-bold text-slate-900">Profile picture</div>
              <div className="text-[11px] text-slate-400 mt-0.5">PNG, JPG up to 5MB</div>
              <button
                type="button"
                className="text-[11px] font-bold text-blue-600 hover:text-blue-700 mt-1 cursor-pointer"
              >
                Edit
              </button>
            </div>
          </div>

          {/* Section 1: Contact details */}
          <div>
            <h3 className="text-sm font-extrabold text-slate-900 tracking-tight mb-3">
              Contact details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1.5">
                  Company name
                </label>
                <input
                  type="text"
                  value={formData.companyName}
                  onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                  placeholder="Innovations Ltd"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1.5">
                  Contact Person
                </label>
                <input
                  type="text"
                  value={formData.contactPerson}
                  onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                  placeholder="John Doe"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1.5">
                  Email
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="innovationsltd@mail.com"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1.5">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+1 (555) 789-0123"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1.5">
                  Website
                </label>
                <input
                  type="text"
                  value={formData.website}
                  onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                  placeholder="www.innovationsltd.com"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1.5">
                  TAX
                </label>
                <input
                  type="text"
                  value={formData.taxId}
                  onChange={(e) => setFormData({ ...formData, taxId: e.target.value })}
                  placeholder="6435-91874"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Address details */}
          <div>
            <h3 className="text-sm font-extrabold text-slate-900 tracking-tight mb-3">
              Address details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1.5">
                  Address
                </label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="123 Oak Street"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1.5">
                  Country
                </label>
                <input
                  type="text"
                  value={formData.country}
                  onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                  placeholder="United States"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1.5">
                  State
                </label>
                <input
                  type="text"
                  value={formData.state}
                  onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                  placeholder="California"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1.5">
                  City
                </label>
                <input
                  type="text"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  placeholder="Sunnyvale"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1.5">
                  Postal Code
                </label>
                <input
                  type="text"
                  value={formData.postalCode}
                  onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
                  placeholder="94085"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Financial details */}
          <div>
            <h3 className="text-sm font-extrabold text-slate-900 tracking-tight mb-3">
              Financial details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1.5">
                  VAT Registration Number / GSTIN
                </label>
                <input
                  type="text"
                  value={formData.vatGstNumber}
                  onChange={(e) => setFormData({ ...formData, vatGstNumber: e.target.value })}
                  placeholder="US1234567890CALI"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all uppercase"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1.5">
                  Opening Balance
                </label>
                <input
                  type="number"
                  value={formData.openingBalance}
                  onChange={(e) => setFormData({ ...formData, openingBalance: e.target.value })}
                  placeholder="0"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-mono"
                />
              </div>
            </div>
          </div>
        </form>
      </div>
    );
  }

  // =========================================================================
  // VIEW 1: CONTACTS DASHBOARD (Exact match to Left Tablet Mockup)
  // =========================================================================
  return (
    <div className="space-y-3 w-full max-w-[1400px] mx-auto pb-4 select-none font-sans text-slate-800">
      {/* 1. Header Row */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-[900] text-slate-900 tracking-tight">Contacts</h1>
          <p className="text-[11px] text-slate-400 font-medium">
            Keep your connections organized
          </p>
        </div>

        <button
          onClick={() => setViewMode('add')}
          className="flex items-center gap-1.5 px-4 py-2 bg-black hover:bg-slate-900 text-white rounded-full font-bold text-xs shadow-md transition-all cursor-pointer active:scale-95"
        >
          <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
          <span>Add new contact</span>
        </button>
      </div>

      {/* 2. Four Metric Summary Cards (Compact Horizontal Row) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {/* Metric 1: Total Invoiced */}
        <div className="bg-white rounded-2xl px-3.5 py-2.5 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-slate-100 flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#ede9fe] flex items-center justify-center text-[#7c3aed] shrink-0">
            <FileText className="w-4 h-4 stroke-[2]" />
          </div>
          <div>
            <div className="text-[10px] font-semibold text-slate-400">Total Invoiced</div>
            <div className="text-base font-[800] text-slate-900 tracking-tight font-mono">$50,000</div>
          </div>
        </div>

        {/* Metric 2: Overdue */}
        <div className="bg-white rounded-2xl px-3.5 py-2.5 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-slate-100 flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#f3e8ff] flex items-center justify-center text-[#9333ea] shrink-0">
            <Calendar className="w-4 h-4 stroke-[2]" />
          </div>
          <div>
            <div className="text-[10px] font-semibold text-slate-400">Overdue</div>
            <div className="text-base font-[800] text-slate-900 tracking-tight font-mono">$7,200</div>
          </div>
        </div>

        {/* Metric 3: Paid */}
        <div className="bg-white rounded-2xl px-3.5 py-2.5 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-slate-100 flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#e0f2fe] flex items-center justify-center text-[#0284c7] shrink-0">
            <CreditCard className="w-4 h-4 stroke-[2]" />
          </div>
          <div>
            <div className="text-[10px] font-semibold text-slate-400">Paid</div>
            <div className="text-base font-[800] text-slate-900 tracking-tight font-mono">$14,400</div>
          </div>
        </div>

        {/* Metric 4: Unpaid */}
        <div className="bg-white rounded-2xl px-3.5 py-2.5 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-slate-100 flex items-center gap-2.5 relative overflow-hidden">
          <div className="w-9 h-9 rounded-xl bg-[#ede9fe] flex items-center justify-center text-[#7c3aed] shrink-0">
            <div className="relative">
              <CreditCard className="w-4 h-4 stroke-[2]" />
              <span className="absolute -bottom-1 -right-1 w-3 h-3 rounded-full bg-[#7c3aed] text-white text-[8px] flex items-center justify-center font-bold">
                ×
              </span>
            </div>
          </div>
          <div>
            <div className="text-[10px] font-semibold text-slate-400">Unpaid</div>
            <div className="text-base font-[800] text-slate-900 tracking-tight font-mono">$42,800</div>
          </div>
        </div>
      </div>

      {/* 3. Filter Navigation Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none">
        <button
          onClick={() => setActiveFilterTab('ALL')}
          className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
            activeFilterTab === 'ALL'
              ? 'bg-[#6366f1] text-white shadow-xs'
              : 'text-slate-500 hover:text-slate-900 bg-white/70 hover:bg-white border border-slate-200/60'
          }`}
        >
          All contacts (212)
        </button>

        <button
          onClick={() => setActiveFilterTab('CUSTOMER')}
          className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
            activeFilterTab === 'CUSTOMER'
              ? 'bg-[#6366f1] text-white shadow-xs'
              : 'text-slate-500 hover:text-slate-900 bg-white/70 hover:bg-white border border-slate-200/60'
          }`}
        >
          Customers (131)
        </button>

        <button
          onClick={() => setActiveFilterTab('VENDOR')}
          className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
            activeFilterTab === 'VENDOR'
              ? 'bg-[#6366f1] text-white shadow-xs'
              : 'text-slate-500 hover:text-slate-900 bg-white/70 hover:bg-white border border-slate-200/60'
          }`}
        >
          Suppliers (121)
        </button>
      </div>

      {/* 4. Favorites Section */}
      <div>
        <div className="flex items-center justify-between mb-1.5 px-1">
          <h3 className="text-[11px] font-extrabold text-slate-900 tracking-tight">Favorites</h3>
          <button className="text-[10px] font-bold text-slate-400 hover:text-slate-600 cursor-pointer">
            See all
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {/* Favorite Card 1: Elite Services LLC */}
          <div className="bg-white rounded-2xl p-3 shadow-[0_4px_20px_rgba(0,0,0,0.02)] border border-slate-100 flex flex-col justify-between hover:border-slate-200 transition-all cursor-pointer">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                {/* Colorful Bird/Swirl Logo */}
                <div className="w-8 h-8 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center overflow-hidden shadow-2xs">
                  <span className="text-sm">🕊️</span>
                </div>
                <div>
                  <h4 className="font-bold text-xs text-slate-900">Elite Services LLC</h4>
                  <div className="text-[10px] text-slate-400">Sarah Johnson</div>
                </div>
              </div>
              <button className="text-slate-400 hover:text-slate-600 p-0.5">
                <MoreHorizontal className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2 text-slate-600 font-mono text-[11px] font-semibold">
              <Phone className="w-3.5 h-3.5 text-slate-400" />
              <span>+1 (555) 987-6543</span>
            </div>
          </div>

          {/* Favorite Card 2: Prime Solutions */}
          <div className="bg-white rounded-[22px] p-4.5 shadow-[0_4px_24px_rgba(0,0,0,0.02)] border border-slate-100 flex flex-col justify-between hover:border-slate-200 transition-all cursor-pointer">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                {/* Blue Starburst / Gear Logo */}
                <div className="w-10 h-10 rounded-full bg-[#0a2046] flex items-center justify-center overflow-hidden shadow-2xs">
                  <span className="text-xs font-black text-white">PS</span>
                </div>
                <div>
                  <h4 className="font-bold text-xs text-slate-900">Prime Solutions</h4>
                  <div className="text-[11px] text-slate-400">Michael Lee</div>
                </div>
              </div>
              <button className="text-slate-400 hover:text-slate-600 p-1">
                <MoreHorizontal className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2 text-slate-600 font-mono text-[11px] font-semibold">
              <Phone className="w-3.5 h-3.5 text-slate-400" />
              <span>+1 (555) 234-5678</span>
            </div>
          </div>
        </div>
      </div>

      {/* 5. All Customers Table List */}
      <div className="bg-white rounded-[26px] p-6 shadow-[0_4px_24px_rgba(0,0,0,0.02)] border border-slate-100">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <h3 className="text-sm font-extrabold text-slate-900">
            {activeFilterTab === 'ALL'
              ? 'All contacts'
              : activeFilterTab === 'CUSTOMER'
              ? 'All customers (131)'
              : 'All suppliers (121)'}
          </h3>

          {/* Search Input Box */}
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by account, date, company..."
              className="w-full pl-9 pr-4 py-1.5 rounded-full bg-slate-50 border border-slate-200/80 text-xs font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
            />
          </div>
        </div>

        {/* Table Header */}
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-100 text-[10px] font-bold text-slate-400 tracking-wider uppercase">
                <th className="py-3 px-3 w-8">
                  <input
                    type="checkbox"
                    checked={
                      selectedContactIds.length > 0 &&
                      selectedContactIds.length === filteredContacts.length
                    }
                    onChange={toggleSelectAll}
                    className="rounded-md border-slate-300 text-blue-600 focus:ring-0 cursor-pointer"
                  />
                </th>
                <th className="py-3 px-3">Name & Contact Person ▾</th>
                <th className="py-3 px-3">Email ▾</th>
                <th className="py-3 px-3">Phone Number</th>
                <th className="py-3 px-3 text-right">Total Invoiced</th>
                <th className="py-3 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredContacts.map((contact) => {
                const isSelected = selectedContactIds.includes(contact.id);

                return (
                  <tr
                    key={contact.id}
                    className="hover:bg-slate-50/80 transition-colors group cursor-pointer"
                  >
                    {/* Checkbox */}
                    <td className="py-3.5 px-3">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelectContact(contact.id)}
                        className="rounded-md border-slate-300 text-blue-600 focus:ring-0 cursor-pointer"
                      />
                    </td>

                    {/* Name & Contact Person */}
                    <td className="py-3.5 px-3">
                      <div className="flex items-center gap-3">
                        {/* Company Logo Monogram */}
                        <div className="w-8 h-8 rounded-full bg-[#0a2046] text-white flex items-center justify-center font-bold text-[10px] shrink-0">
                          {contact.name.substring(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-bold text-xs text-slate-900 group-hover:text-blue-600 transition-colors">
                            {contact.name}
                          </div>
                          <div className="text-[11px] text-slate-400 font-sans">
                            {contact.contact_person || 'Primary Contact'}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Email */}
                    <td className="py-3.5 px-3 text-slate-500 font-sans text-xs">
                      {contact.email || '—'}
                    </td>

                    {/* Phone Number */}
                    <td className="py-3.5 px-3 font-mono text-slate-600 text-xs">
                      {contact.phone}
                    </td>

                    {/* Total Invoiced Amount */}
                    <td className="py-3.5 px-3 text-right font-mono font-bold text-slate-900 text-xs">
                      ${Math.abs(contact.current_balance || 12400).toLocaleString('en-US')}
                    </td>

                    {/* More Menu */}
                    <td className="py-3.5 px-3 text-right">
                      <button className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer">
                        <MoreHorizontal className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
